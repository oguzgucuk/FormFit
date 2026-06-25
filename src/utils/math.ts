/**
 * Mathematical utilities for exercise analysis.
 * Contains functions for calculating joint angles, smoothing data via EMA,
 * and checking landmark visibility.
 */

import { Landmark, AngleJoints, PoseLandmark } from '@/types';

/**
 * Calculates the internal angle between three points (A, B, C) where B is the vertex.
 * Uses Math.atan2 for stable 360-degree calculations, normalized to 0-180 degrees.
 *
 * @param a First point (e.g., Shoulder)
 * @param b Vertex point (e.g., Elbow)
 * @param c Third point (e.g., Wrist)
 * @returns Angle in degrees [0, 180]
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  if (!a || !b || !c) return 0;

  // Calculate radians using atan2
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);

  // Convert to degrees
  let angle = Math.abs((radians * 180.0) / Math.PI);

  // Normalize to 0-180
  if (angle > 180.0) {
    angle = 360 - angle;
  }

  return Math.round(angle);
}

/**
 * Applies an Exponential Moving Average (EMA) filter to smooth out sudden jumps in angles.
 * Helps prevent UI flickering and false rep counts due to camera jitter.
 *
 * @param currentAngle The raw angle measured in the current frame
 * @param previousAngle The smoothed angle from the previous frame
 * @param alpha Smoothing factor [0-1]. Lower is smoother but slower to react (lag). Default 0.4
 * @returns Smoothed angle
 */
export function applyEMAFilter(
  currentAngle: number,
  previousAngle: number | null,
  alpha: number = 0.4
): number {
  if (previousAngle === null) {
    return currentAngle;
  }
  return currentAngle * alpha + previousAngle * (1 - alpha);
}

/**
 * Checks if the required joints for an exercise are visible enough to perform analysis.
 *
 * @param landmarks Full array of 33 landmarks from MediaPipe
 * @param angleJoints The 3 joints needed for the current exercise
 * @param minVisibility Minimum confidence threshold (e.g., 0.5)
 * @returns true if all required joints are visible
 */
export function checkVisibility(
  landmarks: Landmark[],
  angleJoints: AngleJoints,
  minVisibility: number = 0.5
): boolean {
  if (!landmarks || landmarks.length === 0) return false;

  const a = landmarks[angleJoints.a];
  const b = landmarks[angleJoints.b];
  const c = landmarks[angleJoints.c];

  if (!a || !b || !c) return false;

  return (
    a.visibility >= minVisibility &&
    b.visibility >= minVisibility &&
    c.visibility >= minVisibility
  );
}

/**
 * Helper to safely get landmarks for calculation
 */
export function getJointLandmarks(
  landmarks: Landmark[],
  angleJoints: AngleJoints
): { a: Landmark; b: Landmark; c: Landmark } | null {
  if (!landmarks || landmarks.length === 0) return null;

  const a = landmarks[angleJoints.a];
  const b = landmarks[angleJoints.b];
  const c = landmarks[angleJoints.c];

  if (!a || !b || !c) return null;

  return { a, b, c };
}
