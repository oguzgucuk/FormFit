import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Line, Circle, vec } from '@shopify/react-native-skia';
import { Colors } from '@/constants/theme';
import { Landmark } from '@/types';

interface PoseOverlayProps {
  landmarks: Landmark[];
  width: number;
  height: number;
}

// MediaPipe connections for a full body pose
const POSE_CONNECTIONS = [
  // Torso
  [11, 12],
  [11, 23],
  [12, 24],
  [23, 24],
  // Right Arm
  [12, 14],
  [14, 16],
  [16, 18],
  [16, 20],
  [16, 22],
  [18, 20],
  // Left Arm
  [11, 13],
  [13, 15],
  [15, 17],
  [15, 19],
  [15, 21],
  [17, 19],
  // Right Leg
  [24, 26],
  [26, 28],
  [28, 30],
  [28, 32],
  [32, 30],
  // Left Leg
  [23, 25],
  [25, 27],
  [27, 29],
  [27, 31],
  [31, 29],
];

export function PoseOverlay({ landmarks, width, height }: PoseOverlayProps) {
  if (!landmarks || landmarks.length === 0) {
    return null;
  }

  // Draw lines connecting landmarks
  const renderConnections = () => {
    return POSE_CONNECTIONS.map(([startIdx, endIdx], index) => {
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];

      // Minimum visibility threshold to draw the connection
      if (start.visibility > 0.5 && end.visibility > 0.5) {
        return (
          <Line
            key={`connection-${index}`}
            p1={vec(start.x * width, start.y * height)}
            p2={vec(end.x * width, end.y * height)}
            color={Colors.skeletonCorrect}
            strokeWidth={3}
          />
        );
      }
      return null;
    });
  };

  // Draw circles for each landmark
  const renderLandmarks = () => {
    return landmarks.map((landmark, index) => {
      // Only draw major joints, skip face landmarks for clarity
      if (index > 10 && landmark.visibility > 0.5) {
        return (
          <Circle
            key={`landmark-${index}`}
            cx={landmark.x * width}
            cy={landmark.y * height}
            r={5}
            color={Colors.jointNode}
          />
        );
      }
      return null;
    });
  };

  return (
    <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'none' }]}>
      <Canvas style={{ flex: 1 }}>
        {renderConnections()}
        {renderLandmarks()}
      </Canvas>
    </View>
  );
}
