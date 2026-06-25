/**
 * useExerciseAnalysis — Advanced exercise rep-counting hook.
 *
 * Architecture (runs every MediaPipe frame, ~30-60 fps):
 *
 *   MediaPipe Landmarks
 *       │
 *       ▼
 *   EMA Smoothing  ──────────────────────────────────┐
 *       │                                             │
 *       ▼                                             │
 *   Side Resolver (unilateral only)                  │
 *   Picks the more-active side by:                   │
 *     • visibility score                             │
 *     • angle variance over last N frames            │
 *   Uses hysteresis so side doesn't flicker          │
 *       │                                             │
 *       ▼                                             │
 *   Bilateral Guard (bilateral only)                 │
 *   • Both sides must be visible                     │
 *   • Uses worst-side representative angle           │
 *   • Emits ASYMMETRIC if difference > threshold     │
 *       │                                             │
 *       ▼                                             │
 *   5-State Machine                                  │
 *   IDLE → GOING_DOWN → AT_BOTTOM → GOING_UP → rep  │
 *   • Tempo check: emits TOO_FAST if phase < minMs   │
 *   • Half-rep check: emits HALF_REP if ROM < ratio  │
 *       │                                             │
 *       └───────────► UI State (repCount, feedback)  │
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Landmark,
  ExerciseConfig,
  RepPhase,
  RepWarning,
  FormFeedback,
  ExerciseAnalysisState,
  JointTriplet,
} from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// Pure math helpers (no React)
// ─────────────────────────────────────────────────────────────────────────────

function calculateAngle(
  a: Landmark,
  b: Landmark,
  c: Landmark,
): number {
  if (!a || !b || !c) return 0;
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) -
    Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

function applyEMA(current: number, prev: number | null, alpha = 0.5): number {
  if (prev === null) return current;
  return alpha * current + (1 - alpha) * prev;
}

function getJoints(
  landmarks: Landmark[],
  triplet: JointTriplet,
): [Landmark, Landmark, Landmark] | null {
  const a = landmarks[triplet.a];
  const b = landmarks[triplet.b];
  const c = landmarks[triplet.c];
  if (!a || !b || !c) return null;
  return [a, b, c];
}

function meetsVisibility(
  joints: [Landmark, Landmark, Landmark],
  threshold: number,
): boolean {
  return joints.every((j) => j.visibility >= threshold);
}

/** Sample variance of a numeric array */
function variance(arr: number[]): number {
  if (arr.length < 2) return 0;
  const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
  return arr.reduce((s, v) => s + (v - mean) ** 2, 0) / arr.length;
}

/** Clamp variance to 0–1 range (empirical max ≈ 2000 deg²) */
function normaliseVariance(v: number, max = 2000): number {
  return Math.min(v / max, 1);
}

// ─────────────────────────────────────────────────────────────────────────────
// Lateral Raise direction normalisation
// When flexionAngle > extensionAngle the movement is INVERTED (angle goes UP
// during the "flexion" phase).  We flip the angle so the state machine always
// sees a consistently decreasing value during flexion.
// ─────────────────────────────────────────────────────────────────────────────
function normaliseAngleDirection(angle: number, config: ExerciseConfig): number {
  if (config.flexionAngle > config.extensionAngle) {
    return 180 - angle;
  }
  return angle;
}

/** Normalised thresholds (after direction flip if needed) */
function normalisedThresholds(config: ExerciseConfig): {
  ext: number;
  flex: number;
} {
  if (config.flexionAngle > config.extensionAngle) {
    return { ext: 180 - config.extensionAngle, flex: 180 - config.flexionAngle };
  }
  return { ext: config.extensionAngle, flex: config.flexionAngle };
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const SIDE_HISTORY = 10;           // frames kept for variance calculation
const SIDE_SWITCH_THRESHOLD = 0.15; // hysteresis: other side must beat current by this much
const FEEDBACK_LINGER_MS = 2000;   // how long a feedback message stays visible
const MIN_REP_DURATION_MS = 1000;  // full rep (down + up) must take at least this long
const REVERSAL_THRESHOLD = 8;      // degrees: if angle rises this much from min during GOING_DOWN, user reversed

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────
export function useExerciseAnalysis(
  exercise: ExerciseConfig | undefined,
): ExerciseAnalysisState & { processLandmarks: (lm: Landmark[]) => void } {
  // ── UI state ──
  const [repCount, setRepCount] = useState(0);
  const [phase, setPhase] = useState<RepPhase>('IDLE');
  const [currentAngle, setCurrentAngle] = useState(0);
  const [leftAngle, setLeftAngle] = useState(-1);
  const [rightAngle, setRightAngle] = useState(-1);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [feedback, setFeedback] = useState<FormFeedback | null>(null);

  // ── Persistent refs (mutated every frame, never cause re-renders) ──
  const phaseRef = useRef<RepPhase>('IDLE');
  const repCountRef = useRef(0);
  const extremumRef = useRef<number>(Infinity);
  const phaseStartTimeRef = useRef<number>(Date.now());
  /** Timestamp when the current rep's downward movement began (GOING_DOWN entry) */
  const repStartTimeRef = useRef<number>(Date.now());
  /** Minimum angle reached so far in GOING_DOWN phase (for reversal detection) */
  const minAngleDuringDescentRef = useRef<number>(Infinity);

  // Side resolver refs (unilateral)
  const activeSideRef = useRef<'LEFT' | 'RIGHT'>('RIGHT');
  const leftAngleHistoryRef = useRef<number[]>([]);
  const rightAngleHistoryRef = useRef<number[]>([]);

  // EMA refs (one per side)
  const emaLeftRef = useRef<number | null>(null);
  const emaRightRef = useRef<number | null>(null);

  // Feedback debounce
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Cleanup ──
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  // ── Reset all state when exercise changes ──
  useEffect(() => {
    setRepCount(0);
    setPhase('IDLE');
    setCurrentAngle(0);
    setLeftAngle(-1);
    setRightAngle(-1);
    setIsFormVisible(false);
    setFeedback(null);

    phaseRef.current = 'IDLE';
    repCountRef.current = 0;
    extremumRef.current = Infinity;
    phaseStartTimeRef.current = Date.now();
    repStartTimeRef.current = Date.now();
    minAngleDuringDescentRef.current = Infinity;
    activeSideRef.current = 'RIGHT';
    leftAngleHistoryRef.current = [];
    rightAngleHistoryRef.current = [];
    emaLeftRef.current = null;
    emaRightRef.current = null;
  }, [exercise?.id]);

  // ── Feedback helper ──
  const emitFeedback = useCallback(
    (type: 'success' | 'warning' | 'error', msg: string, msgTr: string) => {
      setFeedback({ type, message: msg, messageTr: msgTr, timestamp: Date.now() });
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => setFeedback(null), FEEDBACK_LINGER_MS);
    },
    [],
  );

  // ── Warning → feedback mapper ──
  const handleWarning = useCallback(
    (w: RepWarning, customMsg?: string) => {
      switch (w) {
        case 'HALF_REP':
          emitFeedback('warning', 'Half rep! Go deeper.', 'Yarım tekrar! Daha derine in.');
          break;
        case 'TOO_FAST':
          emitFeedback('warning', 'Too fast! Slow down.', 'Daha yavaş yap! ⚠️');
          break;
        case 'ASYMMETRIC':
          emitFeedback('warning', 'Keep both sides even!', 'İki tarafı eşit tut!');
          break;
        case 'LOW_VISIBILITY':
          emitFeedback('warning', 'Full body not visible!', 'Tüm vücudu göster!');
          break;
        case 'FORM_BREAK':
          emitFeedback('error', customMsg || 'Fix your form!', customMsg || 'Formunu düzelт!');
          break;
      }
    },
    [emitFeedback],
  );

  // ─────────────────────────────────────────────────────────────────────────
  // CORE — called every MediaPipe frame
  // ─────────────────────────────────────────────────────────────────────────
  const processLandmarks = useCallback(
    (landmarks: Landmark[]) => {
      if (!exercise || !landmarks || landmarks.length === 0) return;

      const { ext: EXT, flex: FLEX } = normalisedThresholds(exercise);
      const now = Date.now();

      // ── 1. Compute raw angles for both sides ──────────────────────────────
      const lJoints = getJoints(landmarks, exercise.jointsLeft);
      const rJoints = getJoints(landmarks, exercise.jointsRight);

      const lVisible = lJoints ? meetsVisibility(lJoints, exercise.minVisibility) : false;
      const rVisible = rJoints ? meetsVisibility(rJoints, exercise.minVisibility) : false;

      const rawLeft = lJoints ? calculateAngle(...lJoints) : -1;
      const rawRight = rJoints ? calculateAngle(...rJoints) : -1;

      // Smooth each side independently
      if (rawLeft >= 0) {
        emaLeftRef.current = applyEMA(rawLeft, emaLeftRef.current);
      }
      if (rawRight >= 0) {
        emaRightRef.current = applyEMA(rawRight, emaRightRef.current);
      }

      const smoothLeft = emaLeftRef.current ?? rawLeft;
      const smoothRight = emaRightRef.current ?? rawRight;

      // Update angle histories for variance (side resolver)
      if (rawLeft >= 0) {
        leftAngleHistoryRef.current.push(rawLeft);
        if (leftAngleHistoryRef.current.length > SIDE_HISTORY)
          leftAngleHistoryRef.current.shift();
      }
      if (rawRight >= 0) {
        rightAngleHistoryRef.current.push(rawRight);
        if (rightAngleHistoryRef.current.length > SIDE_HISTORY)
          rightAngleHistoryRef.current.shift();
      }

      // ── 2. Pick the representative angle ─────────────────────────────────
      let repAngle: number;    // smoothed — used for display & reversal detection
      let rawRepAngle: number; // raw — used for FLEX/EXT threshold crossing
      let visible = false;

      if (exercise.bilateral) {
        // ── BILATERAL PATH ───────────────────────────────────────────────
        if (!lVisible || !rVisible) {
          setIsFormVisible(false);
          handleWarning('LOW_VISIBILITY');
          return;
        }
        visible = true;

        const asymmetry = Math.abs(smoothLeft - smoothRight);
        setLeftAngle(Math.round(smoothLeft));
        setRightAngle(Math.round(smoothRight));

        if (asymmetry > exercise.maxAsymmetryDeg) {
          handleWarning('ASYMMETRIC');
          // Still update UI angles but block state transitions
          setIsFormVisible(true);
          const normL = normaliseAngleDirection(smoothLeft, exercise);
          const normR = normaliseAngleDirection(smoothRight, exercise);
          const rep = exercise.bilateralRepresentative === 'MAX'
            ? Math.max(normL, normR)
            : Math.min(normL, normR);
          setCurrentAngle(Math.round(
            exercise.flexionAngle > exercise.extensionAngle ? 180 - rep : rep,
          ));
          return;
        }

        const normL = normaliseAngleDirection(smoothLeft, exercise);
        const normR = normaliseAngleDirection(smoothRight, exercise);
        repAngle = exercise.bilateralRepresentative === 'MAX'
          ? Math.max(normL, normR)
          : Math.min(normL, normR);

        // Raw version for threshold crossing
        const rawNormL = normaliseAngleDirection(rawLeft >= 0 ? rawLeft : smoothLeft, exercise);
        const rawNormR = normaliseAngleDirection(rawRight >= 0 ? rawRight : smoothRight, exercise);
        rawRepAngle = exercise.bilateralRepresentative === 'MAX'
          ? Math.max(rawNormL, rawNormR)
          : Math.min(rawNormL, rawNormR);
      } else {
        // ── UNILATERAL PATH (Side Resolver) ──────────────────────────────
        // Score each side: (visibility * 0.5) + (normalised angle variance * 0.5)
        const leftVis = lJoints
          ? lJoints.reduce((s, j) => s + j.visibility, 0) / 3
          : 0;
        const rightVis = rJoints
          ? rJoints.reduce((s, j) => s + j.visibility, 0) / 3
          : 0;

        const leftVar = variance(leftAngleHistoryRef.current);
        const rightVar = variance(rightAngleHistoryRef.current);

        const leftScore =
          leftVis < exercise.minVisibility
            ? 0
            : leftVis * 0.5 + normaliseVariance(leftVar) * 0.5;
        const rightScore =
          rightVis < exercise.minVisibility
            ? 0
            : rightVis * 0.5 + normaliseVariance(rightVar) * 0.5;

        // Hysteresis: only switch sides if the other side beats current by threshold
        const current = activeSideRef.current;
        const currentScore = current === 'LEFT' ? leftScore : rightScore;
        const otherScore = current === 'LEFT' ? rightScore : leftScore;
        if (otherScore - currentScore > SIDE_SWITCH_THRESHOLD) {
          activeSideRef.current = current === 'LEFT' ? 'RIGHT' : 'LEFT';
        }

        const useSide = activeSideRef.current;
        if (useSide === 'LEFT') {
          if (!lVisible) { setIsFormVisible(false); return; }
          visible = true;
          repAngle = normaliseAngleDirection(smoothLeft, exercise);
          rawRepAngle = normaliseAngleDirection(rawLeft >= 0 ? rawLeft : smoothLeft, exercise);
        } else {
          if (!rVisible) { setIsFormVisible(false); return; }
          visible = true;
          repAngle = normaliseAngleDirection(smoothRight, exercise);
          rawRepAngle = normaliseAngleDirection(rawRight >= 0 ? rawRight : smoothRight, exercise);
        }
      }

      // ── Custom Validators check ──
      if (exercise.customValidators && exercise.customValidators.length > 0) {
        for (const validator of exercise.customValidators) {
          const res = validator(landmarks, exercise.bilateral ? 'BOTH' : activeSideRef.current, exercise);
          if (!res.passed) {
            handleWarning(res.warning || 'FORM_BREAK');
            if (res.messageTr) {
              emitFeedback('error', res.warning || 'FORM_BREAK', res.messageTr);
            }
            setIsFormVisible(true);
            return; // Block state transitions if form is broken
          }
        }
      }

      setIsFormVisible(visible);
      // Show the de-normalised angle in the UI
      const displayAngle = Math.round(
        exercise.flexionAngle > exercise.extensionAngle ? 180 - repAngle : repAngle,
      );
      setCurrentAngle(displayAngle);

      // ── 3. Five-state machine ─────────────────────────────────────────────
      let p = phaseRef.current;
      const elapsed = now - phaseStartTimeRef.current;
      const totalRange = EXT - FLEX; // always positive after normalisation

      switch (p) {
        // ── IDLE / GOING_UP → wait for full extension to begin ────────────
        case 'IDLE':
        case 'GOING_UP': {
          // Use raw angle for threshold crossing — catches fast movements
          if (rawRepAngle >= EXT) {
            extremumRef.current = repAngle;
            repStartTimeRef.current = now;
            p = 'GOING_DOWN';
            phaseStartTimeRef.current = now;
          }
          break;
        }

        // ── GOING_DOWN → track descent toward flexion ─────────────────────
        case 'GOING_DOWN': {
          // Track the lowest SMOOTH angle (noise-resistant reversal detection)
          if (repAngle < minAngleDuringDescentRef.current) {
            minAngleDuringDescentRef.current = repAngle;
          }
          extremumRef.current = minAngleDuringDescentRef.current;

          // ── Reversal detection (use smooth angle to avoid noise triggering) ──
          const reversedBy = repAngle - minAngleDuringDescentRef.current;
          // Use raw angle to check if bottom was truly reached
          const reachedBottom = rawRepAngle <= FLEX;

          if (!reachedBottom && reversedBy > REVERSAL_THRESHOLD) {
            const descent = EXT - minAngleDuringDescentRef.current;
            const completionRatio = descent / totalRange;
            if (completionRatio < exercise.minCompletionRatio) {
              handleWarning('HALF_REP');
            }
            minAngleDuringDescentRef.current = Infinity;
            p = 'IDLE';
            break;
          }

          // Use raw angle for bottom threshold crossing
          if (rawRepAngle <= FLEX) {
            const descent = EXT - minAngleDuringDescentRef.current;
            if (descent < totalRange * exercise.minCompletionRatio) {
              handleWarning('HALF_REP');
              minAngleDuringDescentRef.current = Infinity;
              p = 'IDLE';
              break;
            }
            emitFeedback('success', 'Good depth!', 'Harika derinlik!');
            extremumRef.current = repAngle;
            minAngleDuringDescentRef.current = Infinity;
            p = 'AT_BOTTOM';
            phaseStartTimeRef.current = now;
          }
          break;
        }

        // ── AT_BOTTOM → wait for user to start rising ─────────────────────
        case 'AT_BOTTOM': {
          extremumRef.current = Math.max(extremumRef.current, repAngle);

          // Use raw angle for top threshold crossing
          if (rawRepAngle >= EXT) {
            const ascent = extremumRef.current - FLEX;
            if (ascent < totalRange * exercise.minCompletionRatio) {
              handleWarning('HALF_REP');
              p = 'AT_BOTTOM';
              break;
            }

            // ── TOTAL REP SPEED CHECK ──
            const repDuration = now - repStartTimeRef.current;
            if (repDuration < MIN_REP_DURATION_MS) {
              handleWarning('TOO_FAST');
              p = 'IDLE';
              break;
            }

            // ── Valid rep! ──
            repCountRef.current += 1;
            setRepCount(repCountRef.current);
            emitFeedback('success', `Rep ${repCountRef.current} done! 👏`, `${repCountRef.current}. tekrar tamamlandı! 👏`);
            extremumRef.current = repAngle;
            p = 'GOING_DOWN';
            phaseStartTimeRef.current = now;
          }
          break;
        }
      }

      if (p !== phaseRef.current) {
        phaseRef.current = p;
        setPhase(p);
      }
    },
    [exercise, emitFeedback, handleWarning],
  );

  return {
    repCount,
    phase,
    currentAngle,
    leftAngle,
    rightAngle,
    isFormVisible,
    feedback,
    processLandmarks,
  };
}
