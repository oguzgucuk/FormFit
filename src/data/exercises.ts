/**
 * Exercise catalog.
 *
 * Each exercise is fully self-contained with bilateral flag, per-side joint
 * triplets, tempo limits, and asymmetry tolerances.  Adding a new exercise
 * is just adding one entry here.
 *
 * MediaPipe landmark indices (quick reference):
 *   11 LEFT_SHOULDER   12 RIGHT_SHOULDER
 *   13 LEFT_ELBOW      14 RIGHT_ELBOW
 *   15 LEFT_WRIST      16 RIGHT_WRIST
 *   23 LEFT_HIP        24 RIGHT_HIP
 *   25 LEFT_KNEE       26 RIGHT_KNEE
 *   27 LEFT_ANKLE      28 RIGHT_ANKLE
 */

import { ExerciseConfig, PoseLandmark, CustomValidator, Landmark } from '@/types';

// ── Custom Validators ────────────────────────────────────────────────────────
const checkElbowFlare: CustomValidator = (landmarks, side) => {
  // Hip - Shoulder - Elbow angle to detect if arm is raised / elbow is flared out
  const hipIdx = side === 'LEFT' ? PoseLandmark.LEFT_HIP : PoseLandmark.RIGHT_HIP;
  const shoulderIdx = side === 'LEFT' ? PoseLandmark.LEFT_SHOULDER : PoseLandmark.RIGHT_SHOULDER;
  const elbowIdx = side === 'LEFT' ? PoseLandmark.LEFT_ELBOW : PoseLandmark.RIGHT_ELBOW;

  const hip = landmarks[hipIdx];
  const shoulder = landmarks[shoulderIdx];
  const elbow = landmarks[elbowIdx];

  if (!hip || !shoulder || !elbow) return { passed: true };

  // calculateAngle math: A=Hip, B=Shoulder, C=Elbow
  const radians =
    Math.atan2(elbow.y - shoulder.y, elbow.x - shoulder.x) -
    Math.atan2(hip.y - shoulder.y, hip.x - shoulder.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180) angle = 360 - angle;

  // For Biceps Curl, the upper arm should be relatively parallel to the torso (angle close to 0-30 deg)
  // If user raises their whole arm (angle > 75), they are cheating.
  if (angle > 75) {
    return {
      passed: false,
      warning: 'FORM_BREAK',
      messageTr: 'Kolunu gövdene yakınlaştır!',
    };
  }
  return { passed: true };
};

export const EXERCISES: ExerciseConfig[] = [
  // ── 1. Biceps Curl ─────────────────────────────────────────────────────────
  {
    id: 'biceps-curl',
    name: 'Biceps Curl',
    nameTr: 'Biceps Curl',
    description: 'Isolate your biceps with proper curl form',
    descriptionTr: 'Doğru form ile biceps izolasyonu',
    icon: '💪',
    category: 'arms',

    bilateral: false,
    bilateralRepresentative: 'MAX', // unused for unilateral

    jointsLeft: {
      a: PoseLandmark.LEFT_SHOULDER,
      b: PoseLandmark.LEFT_ELBOW,
      c: PoseLandmark.LEFT_WRIST,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_SHOULDER,
      b: PoseLandmark.RIGHT_ELBOW,
      c: PoseLandmark.RIGHT_WRIST,
    },

    extensionAngle: 140, // arm hanging straight
    flexionAngle: 50,    // peak contraction

    minCompletionRatio: 0.75,
    maxAsymmetryDeg: 999, // unilateral — irrelevant
    minVisibility: 0.65,

    tempo: {
      minPhaseDuration: 800,  // increased from 600ms to properly catch fast reps
      maxPhaseDuration: 5000,
    },

    customValidators: [checkElbowFlare],

    phaseMessages: {
      idle: 'Kol aşağıda — hazır!',
      goingDown: 'Kaldır! 💪',
      atBottom: 'Geri indir!',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_SHOULDER, b: PoseLandmark.RIGHT_ELBOW, c: PoseLandmark.RIGHT_WRIST },
    alternateAngleJoints: { a: PoseLandmark.LEFT_SHOULDER, b: PoseLandmark.LEFT_ELBOW, c: PoseLandmark.LEFT_WRIST },
    thresholds: { extensionAngle: 140, flexionAngle: 50 },
    side: 'right',
  },

  // ── 2. Squat ───────────────────────────────────────────────────────────────
  {
    id: 'squat',
    name: 'Squat',
    nameTr: 'Squat',
    description: 'Full depth squats with knee tracking',
    descriptionTr: 'Diz takibi ile tam derinlikte squat',
    icon: '🦵',
    category: 'legs',

    bilateral: true,
    // Both knees must descend → take the WORSE (larger / less bent) angle
    bilateralRepresentative: 'MAX',

    jointsLeft: {
      a: PoseLandmark.LEFT_HIP,
      b: PoseLandmark.LEFT_KNEE,
      c: PoseLandmark.LEFT_ANKLE,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_HIP,
      b: PoseLandmark.RIGHT_KNEE,
      c: PoseLandmark.RIGHT_ANKLE,
    },

    extensionAngle: 160, // standing
    flexionAngle: 90,    // parallel / below parallel

    minCompletionRatio: 0.80,
    maxAsymmetryDeg: 15, // knees should track symmetrically
    minVisibility: 0.60,

    tempo: {
      minPhaseDuration: 1000,  // strictly catch fast bouncing
      maxPhaseDuration: 6000,
    },

    phaseMessages: {
      idle: 'Dik dur — hazır!',
      goingDown: 'Aşağı in!',
      atBottom: 'Kalk! 🔥',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_HIP, b: PoseLandmark.RIGHT_KNEE, c: PoseLandmark.RIGHT_ANKLE },
    alternateAngleJoints: { a: PoseLandmark.LEFT_HIP, b: PoseLandmark.LEFT_KNEE, c: PoseLandmark.LEFT_ANKLE },
    thresholds: { extensionAngle: 160, flexionAngle: 90 },
    side: 'both',
  },

  // ── 3. Shoulder Press ──────────────────────────────────────────────────────
  {
    id: 'shoulder-press',
    name: 'Shoulder Press',
    nameTr: 'Omuz Press',
    description: 'Overhead press with form analysis',
    descriptionTr: 'Form analizi ile omuz press',
    icon: '🙆',
    category: 'shoulders',

    bilateral: false,
    bilateralRepresentative: 'MAX', // unused

    // Hip–Shoulder–Elbow: measures arm-to-torso angle
    jointsLeft: {
      a: PoseLandmark.LEFT_HIP,
      b: PoseLandmark.LEFT_SHOULDER,
      c: PoseLandmark.LEFT_ELBOW,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_HIP,
      b: PoseLandmark.RIGHT_SHOULDER,
      c: PoseLandmark.RIGHT_ELBOW,
    },

    extensionAngle: 160, // arm fully overhead (lockout)
    flexionAngle: 80,    // arm at shoulder level (start)

    minCompletionRatio: 0.80,
    maxAsymmetryDeg: 999,
    minVisibility: 0.65,

    tempo: {
      minPhaseDuration: 500,
      maxPhaseDuration: 5000,
    },

    phaseMessages: {
      idle: 'Kollar omuzda — hazır!',
      goingDown: 'Yukarı it!',
      atBottom: 'İndir!',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_HIP, b: PoseLandmark.RIGHT_SHOULDER, c: PoseLandmark.RIGHT_ELBOW },
    alternateAngleJoints: { a: PoseLandmark.LEFT_HIP, b: PoseLandmark.LEFT_SHOULDER, c: PoseLandmark.LEFT_ELBOW },
    thresholds: { extensionAngle: 160, flexionAngle: 80 },
    side: 'right',
  },

  // ── 4. Lateral Raise ───────────────────────────────────────────────────────
  {
    id: 'lateral-raise',
    name: 'Lateral Raise',
    nameTr: 'Lateral Raise',
    description: 'Side raises for deltoid development',
    descriptionTr: 'Deltoid gelişimi için yan kaldırma',
    icon: '🙌',
    category: 'shoulders',

    bilateral: true,
    // Both arms must RISE → flexionAngle > extensionAngle in this exercise.
    // The state machine normalises the direction automatically (see useExerciseAnalysis).
    // Representative: take the LOWER arm (worst/min) — both arms must reach top.
    bilateralRepresentative: 'MIN',

    // Hip–Shoulder–Elbow angle: small when arm is down, large when arm is up
    jointsLeft: {
      a: PoseLandmark.LEFT_HIP,
      b: PoseLandmark.LEFT_SHOULDER,
      c: PoseLandmark.LEFT_ELBOW,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_HIP,
      b: PoseLandmark.RIGHT_SHOULDER,
      c: PoseLandmark.RIGHT_ELBOW,
    },

    extensionAngle: 30,  // arms at sides (start / low angle)
    flexionAngle: 80,    // arms at shoulder height (top / high angle)
    // NOTE: flexionAngle > extensionAngle here — direction is INVERTED.

    minCompletionRatio: 0.75,
    maxAsymmetryDeg: 12, // arms should rise symmetrically
    minVisibility: 0.65,

    tempo: {
      minPhaseDuration: 700,  // no momentum swinging
      maxPhaseDuration: 5000,
    },

    phaseMessages: {
      idle: 'Kollar yanda — hazır!',
      goingDown: 'Kaldır!',
      atBottom: 'Geri indir!',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_HIP, b: PoseLandmark.RIGHT_SHOULDER, c: PoseLandmark.RIGHT_ELBOW },
    alternateAngleJoints: { a: PoseLandmark.LEFT_HIP, b: PoseLandmark.LEFT_SHOULDER, c: PoseLandmark.LEFT_ELBOW },
    thresholds: { extensionAngle: 30, flexionAngle: 80 },
    side: 'both',
  },

  // ── 5. Deadlift ────────────────────────────────────────────────────────────
  {
    id: 'deadlift',
    name: 'Deadlift',
    nameTr: 'Deadlift',
    description: 'Hip hinge tracking for deadlifts',
    descriptionTr: 'Deadlift için kalça menteşe takibi',
    icon: '🏗️',
    category: 'back',

    bilateral: true,
    bilateralRepresentative: 'MAX', // both hips must hinge

    // Shoulder–Hip–Knee: measures the hip hinge angle
    jointsLeft: {
      a: PoseLandmark.LEFT_SHOULDER,
      b: PoseLandmark.LEFT_HIP,
      c: PoseLandmark.LEFT_KNEE,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_SHOULDER,
      b: PoseLandmark.RIGHT_HIP,
      c: PoseLandmark.RIGHT_KNEE,
    },

    extensionAngle: 160, // standing upright (lockout)
    flexionAngle: 90,    // hinge position (bar at shins)

    minCompletionRatio: 0.85, // full ROM is critical for safety
    maxAsymmetryDeg: 15,
    minVisibility: 0.55, // body is leaning; some landmarks harder to see

    tempo: {
      minPhaseDuration: 1000, // deadlift is the slowest — no jerking
      maxPhaseDuration: 8000,
    },

    phaseMessages: {
      idle: 'Dik dur — hazır!',
      goingDown: 'Öne eğil!',
      atBottom: 'Doğrul! 💪',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_SHOULDER, b: PoseLandmark.RIGHT_HIP, c: PoseLandmark.RIGHT_KNEE },
    alternateAngleJoints: { a: PoseLandmark.LEFT_SHOULDER, b: PoseLandmark.LEFT_HIP, c: PoseLandmark.LEFT_KNEE },
    thresholds: { extensionAngle: 160, flexionAngle: 90 },
    side: 'both',
  },

  // ── 6. Push-up (Şınav) ────────────────────────────────────────────────────
  {
    id: 'push-up',
    name: 'Push-up',
    nameTr: 'Şınav',
    description: 'Push-up form with elbow angle tracking',
    descriptionTr: 'Dirsek açısı takibi ile şınav formu',
    icon: '⬇️',
    category: 'chest',

    bilateral: true,
    bilateralRepresentative: 'MAX', // both elbows must descend

    jointsLeft: {
      a: PoseLandmark.LEFT_SHOULDER,
      b: PoseLandmark.LEFT_ELBOW,
      c: PoseLandmark.LEFT_WRIST,
    },
    jointsRight: {
      a: PoseLandmark.RIGHT_SHOULDER,
      b: PoseLandmark.RIGHT_ELBOW,
      c: PoseLandmark.RIGHT_WRIST,
    },

    extensionAngle: 150, // arms straight (top)
    flexionAngle: 80,    // chest near floor (bottom)

    minCompletionRatio: 0.80,
    maxAsymmetryDeg: 18, // slight asymmetry tolerated
    minVisibility: 0.50, // lying down — most landmarks visible

    tempo: {
      minPhaseDuration: 600,
      maxPhaseDuration: 6000,
    },

    phaseMessages: {
      idle: 'Yukarıda hazır!',
      goingDown: 'Aşağı in!',
      atBottom: 'Yukarı it! 🔥',
    },

    // Legacy compat
    angleJoints: { a: PoseLandmark.RIGHT_SHOULDER, b: PoseLandmark.RIGHT_ELBOW, c: PoseLandmark.RIGHT_WRIST },
    alternateAngleJoints: { a: PoseLandmark.LEFT_SHOULDER, b: PoseLandmark.LEFT_ELBOW, c: PoseLandmark.LEFT_WRIST },
    thresholds: { extensionAngle: 150, flexionAngle: 80 },
    side: 'both',
  },
];

/** Find exercise by ID */
export function getExerciseById(id: string): ExerciseConfig | undefined {
  return EXERCISES.find((e) => e.id === id);
}
