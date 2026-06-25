/**
 * ExerciseScreen — Camera and analysis page.
 *
 * Integrated with RNMediapipe for live pose detection.
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useRouter as useExpoRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { FormFeedbackBar } from '@/components/ui/FormFeedbackBar';
import { getExerciseById } from '@/data/exercises';
import { useCameraPermission } from 'react-native-vision-camera';
import { RNMediapipe } from '@raznak/react-native-mediapipe';
import { PoseOverlay } from '@/components/PoseOverlay';
import { useExerciseAnalysis } from '@/hooks/useExerciseAnalysis';
import { useStatsContext } from '@/context/StatsContext';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useExpoRouter();
  const insets = useSafeAreaInsets();
  const exercise = getExerciseById(id ?? '');

  // Camera permissions
  const { hasPermission, requestPermission } = useCameraPermission();

  // ── Analysis Hook ──
  const {
    currentAngle,
    leftAngle,
    rightAngle,
    isFormVisible,
    repCount,
    phase,
    feedback,
    processLandmarks,
  } = useExerciseAnalysis(exercise);

  // ── Stats Hook (Global State) ──
  const { addReps } = useStatsContext();

  // ── Mock set state ──
  const [currentSet] = useState(1);
  const [totalSets] = useState(4);
  const [landmarks, setLandmarks] = useState<any[]>([]);

  // Frame processor for MediaPipe pose detection
  const handlePoseDetected = useCallback((data: any) => {
    let parsedData = data;
    if (typeof data === 'string') {
      try {
        parsedData = JSON.parse(data);
      } catch (e) {
        return;
      }
    }
    const poseLandmarks = parsedData?.landmarks || [];
    setLandmarks(poseLandmarks);
    processLandmarks(poseLandmarks);
  }, [processLandmarks]);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const handleGoBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleFinish = useCallback(() => {
    if (exercise && repCount > 0) {
      addReps(exercise.id, repCount);
    }
    router.back();
  }, [router, exercise, repCount, addReps]);

  if (!exercise) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Egzersiz bulunamadı</Text>
      </View>
    );
  }

  // Determine which message to show in the feedback bar
  let feedbackType: 'success' | 'warning' | 'error' | null = null;
  let feedbackMessage = '';

  if (!isFormVisible) {
    feedbackType = 'warning';
    feedbackMessage = 'Vücudunuz tam görünmüyor!';
  } else if (feedback) {
    feedbackType = feedback.type;
    feedbackMessage = feedback.messageTr;
  } else {
    // Use exercise-specific phase messages
    const msgs = exercise.phaseMessages;
    if (phase === 'IDLE' || phase === 'GOING_UP') {
      feedbackType = 'success';
      feedbackMessage = msgs.idle;
    } else if (phase === 'GOING_DOWN') {
      feedbackType = 'warning';
      feedbackMessage = msgs.goingDown;
    } else if (phase === 'AT_BOTTOM') {
      feedbackType = 'success';
      feedbackMessage = msgs.atBottom;
    } else {
      feedbackType = null;
      feedbackMessage = '';
    }
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* ── Camera Viewport ── */}
      <View style={styles.cameraContainer}>
        {!hasPermission ? (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraPlaceholderText}>Kamera izni bekleniyor...</Text>
          </View>
        ) : (
          <>
            <RNMediapipe
              style={StyleSheet.absoluteFill}
              width={Dimensions.get('window').width}
              height={Dimensions.get('window').height}
              onLandmark={(data) => {
                handlePoseDetected(data);
              }}
            />
          </>
        )}

        {/* Top Bar Overlay */}
        <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
          <Pressable
            onPress={handleGoBack}
            style={styles.backButton}
            hitSlop={12}
          >
            <Text style={styles.backIcon}>←</Text>
          </Pressable>

          <Text style={styles.exerciseName}>{exercise.nameTr}</Text>

          <Pressable style={styles.settingsButton} hitSlop={12}>
            <Text style={styles.settingsIcon}>⚙</Text>
          </Pressable>
        </View>

        {/* Live Badge */}
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>CANLI</Text>
        </View>
      </View>

      {/* ── Metrics Panel ── */}
      <View style={styles.metricsPanel}>
        {/* Rep Counter (center, large) */}
        <View style={styles.repCounterContainer}>
          <Text style={styles.repCount}>{repCount}</Text>
          <Text style={styles.repLabel}>TEKRAR</Text>
        </View>



        {/* Form Feedback */}
        <FormFeedbackBar
          type={feedbackType}
          message={feedbackMessage}
        />

        {/* Finish Button */}
        <Pressable
          style={({ pressed }) => [
            styles.finishButton,
            pressed && styles.finishButtonPressed,
          ]}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Bitir</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorText: {
    ...Typography.bodyLg,
    color: Colors.error,
    textAlign: 'center',
    marginTop: 100,
  },

  // ── Camera Section ──
  cameraContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  cameraPlaceholder: {
    flex: 1,
    backgroundColor: Colors.surfaceContainerLowest,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cameraPlaceholderText: {
    ...Typography.headlineSm,
    color: Colors.textTertiary,
    opacity: 0.6,
  },

  // ── Top Bar Overlay ──
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: 'rgba(10, 10, 10, 0.4)',
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  exerciseName: {
    ...Typography.headlineSm,
    color: Colors.textPrimary,
    fontSize: 18,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    color: Colors.textPrimary,
    fontSize: 18,
  },

  // ── Live Badge ──
  liveBadge: {
    position: 'absolute',
    top: 80,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.liveBadgeBg,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    gap: 4,
    zIndex: 10,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  liveText: {
    ...Typography.labelSm,
    color: Colors.primary,
    fontSize: 10,
  },

  // ── Metrics Panel ──
  metricsPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: Spacing.containerPadding,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl + 20, // Extra padding for SafeArea/Bottom edge
    gap: Spacing.md,
  },
  repCounterContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    gap: 2,
    marginBottom: Spacing.sm,
  },
  repCount: {
    ...Typography.counterLg,
    color: Colors.primary,
  },
  repLabel: {
    ...Typography.labelMd,
    color: Colors.textTertiary,
  },

  // ── Finish Button ──
  finishButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishButtonPressed: {
    backgroundColor: Colors.primaryDim,
    opacity: 0.9,
  },
  finishButtonText: {
    fontFamily: 'Sora_700Bold',
    fontSize: 16,
    color: Colors.onPrimary,
    letterSpacing: 0.5,
  },
});
