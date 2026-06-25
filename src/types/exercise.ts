/**
 * Exercise type definitions and data models.
 * Supports unilateral (single-side) and bilateral (both-sides) exercises,
 * per-exercise tempo controls, and the new 5-state rep machine.
 */

// ── MediaPipe Landmark Indices ────────────────────────────────────────────────
export enum PoseLandmark {
  NOSE = 0,
  LEFT_EYE_INNER = 1,
  LEFT_EYE = 2,
  LEFT_EYE_OUTER = 3,
  RIGHT_EYE_INNER = 4,
  RIGHT_EYE = 5,
  RIGHT_EYE_OUTER = 6,
  LEFT_EAR = 7,
  RIGHT_EAR = 8,
  MOUTH_LEFT = 9,
  MOUTH_RIGHT = 10,
  LEFT_SHOULDER = 11,
  RIGHT_SHOULDER = 12,
  LEFT_ELBOW = 13,
  RIGHT_ELBOW = 14,
  LEFT_WRIST = 15,
  RIGHT_WRIST = 16,
  LEFT_PINKY = 17,
  RIGHT_PINKY = 18,
  LEFT_INDEX = 19,
  RIGHT_INDEX = 20,
  LEFT_THUMB = 21,
  RIGHT_THUMB = 22,
  LEFT_HIP = 23,
  RIGHT_HIP = 24,
  LEFT_KNEE = 25,
  RIGHT_KNEE = 26,
  LEFT_ANKLE = 27,
  RIGHT_ANKLE = 28,
  LEFT_HEEL = 29,
  RIGHT_HEEL = 30,
  LEFT_FOOT_INDEX = 31,
  RIGHT_FOOT_INDEX = 32,
}

// ── Raw landmark from MediaPipe ───────────────────────────────────────────────
export interface Landmark {
  x: number;          // Normalized 0–1 (horizontal)
  y: number;          // Normalized 0–1 (vertical, top=0)
  z: number;          // Depth (relative)
  visibility: number; // Confidence 0–1
}

// ── Three landmarks that form a measured angle ────────────────────────────────
export interface JointTriplet {
  /** First arm of the angle (e.g. shoulder) */
  a: PoseLandmark;
  /** Pivot / vertex of the angle (e.g. elbow) */
  b: PoseLandmark;
  /** Second arm of the angle (e.g. wrist) */
  c: PoseLandmark;
}

/** @deprecated Use JointTriplet instead. Kept for backward compat. */
export type AngleJoints = JointTriplet;

// ── State machine phases (5-state) ───────────────────────────────────────────
/**
 * IDLE        — waiting for user to reach starting position
 * GOING_DOWN  — user is moving toward flexion
 * AT_BOTTOM   — user has reached flexion threshold
 * GOING_UP    — user is moving back toward extension
 * COMPLETE    — one full rep finished (transitions back to GOING_DOWN)
 */
export type RepPhase =
  | 'IDLE'
  | 'GOING_DOWN'
  | 'AT_BOTTOM'
  | 'GOING_UP'
  | 'COMPLETE';

/** @deprecated Use RepPhase. Kept for backward compat. */
export type ExercisePhase = 'EXTENSION' | 'FLEXION' | 'IDLE';

// ── Warning types emitted by the state machine ────────────────────────────────
export type RepWarning =
  | 'HALF_REP'        // Didn't complete enough range of motion
  | 'TOO_FAST'        // Movement was too fast (momentum cheat)
  | 'TOO_SLOW'        // Movement took too long (optional)
  | 'ASYMMETRIC'      // Bilateral asymmetry too large
  | 'LOW_VISIBILITY'  // One or more joints not visible enough
  | 'FORM_BREAK';     // Custom validator fired (e.g. elbow flare)

// ── Tempo constraints ─────────────────────────────────────────────────────────
export interface TempoConfig {
  /** Min ms for a single phase (down OR up). Below this → TOO_FAST warning */
  minPhaseDuration: number;
  /** Max ms before a "keep going" nudge is shown (optional feature). */
  maxPhaseDuration: number;
}

// ── Custom Validators ─────────────────────────────────────────────────────────
export type CustomValidator = (
  landmarks: Landmark[],
  side: 'LEFT' | 'RIGHT' | 'BOTH',
  config: ExerciseConfig
) => { passed: boolean; warning?: RepWarning; messageTr?: string };

// ── Exercise-specific phase messages ───────────────────────────────────────────────────
export interface PhaseMessages {
  /** Shown when user is at the start/extended position, ready to begin */
  idle: string;
  /** Shown while the joint is moving toward flexion */
  goingDown: string;
  /** Shown when the joint has reached the peak of flexion */
  atBottom: string;
}

// ── Exercise configuration ────────────────────────────────────────────────────
export interface ExerciseConfig {
  // ── Identity ──
  id: string;
  name: string;
  nameTr: string;
  description: string;
  descriptionTr: string;
  icon: string;
  category: 'arms' | 'legs' | 'shoulders' | 'back' | 'chest' | 'core';

  // ── Bilateral flag ──
  /**
   * true  → Squat, Deadlift, Push-up, Lateral Raise
   *         Both LEFT and RIGHT joints must reach threshold.
   * false → Biceps Curl, Shoulder Press
   *         Only the active (more visible / moving) side is tracked.
   */
  bilateral: boolean;

  /**
   * For BILATERAL exercises: which angle to use as the "representative" angle
   * fed into the state machine.
   * 'MAX' → flexion-driven (e.g. Squat: both knees must go DOWN → take worst/max angle)
   * 'MIN' → extension-driven (e.g. Lateral Raise: both arms must go UP → take worst/min angle)
   */
  bilateralRepresentative: 'MAX' | 'MIN';

  // ── Joint triplets ──
  /** Joints for the LEFT side */
  jointsLeft: JointTriplet;
  /** Joints for the RIGHT side */
  jointsRight: JointTriplet;

  // ── Angle thresholds ──
  /** Angle (°) at which the joint is considered fully extended / at start */
  extensionAngle: number;
  /** Angle (°) at which the joint is considered fully flexed / at bottom */
  flexionAngle: number;

  // ── Quality controls ──
  /** Minimum range-of-motion completion to count as a valid rep (0–1) */
  minCompletionRatio: number;
  /** Maximum angle difference (°) between left and right in bilateral exercises */
  maxAsymmetryDeg: number;
  /** Minimum landmark visibility confidence to trust a reading */
  minVisibility: number;

  // ── Tempo ──
  tempo: TempoConfig;

  // ── Custom Validators ──
  customValidators?: CustomValidator[];

  // ── Phase messages ──
  phaseMessages: PhaseMessages;

  // ── Legacy compat (used by old screens / components still referencing them) ──
  /** @deprecated Use jointsRight */
  angleJoints?: JointTriplet;
  /** @deprecated Use jointsLeft */
  alternateAngleJoints?: JointTriplet;
  /** @deprecated */
  thresholds?: { extensionAngle: number; flexionAngle: number };
  /** @deprecated */
  side?: 'left' | 'right' | 'both';
}

// ── Form feedback (UI layer) ──────────────────────────────────────────────────
export interface FormFeedback {
  type: 'success' | 'warning' | 'error';
  message: string;
  messageTr: string;
  timestamp: number;
}

// ── Full state exposed by useExerciseAnalysis ─────────────────────────────────
export interface ExerciseAnalysisState {
  repCount: number;
  phase: RepPhase;
  /** Smoothed angle of the active side (or bilateral representative) */
  currentAngle: number;
  /** Left angle (bilateral only, -1 if not available) */
  leftAngle: number;
  /** Right angle (bilateral only, -1 if not available) */
  rightAngle: number;
  /** Is at least one full set of required joints visible? */
  isFormVisible: boolean;
  /** Latest prioritised feedback message for the UI */
  feedback: FormFeedback | null;
}

/** @deprecated Use ExerciseAnalysisState */
export interface ExerciseState {
  phase: ExercisePhase;
  repCount: number;
  currentAngle: number;
  extremumAngle: number;
  feedback: FormFeedback | null;
  isAnalyzing: boolean;
}
