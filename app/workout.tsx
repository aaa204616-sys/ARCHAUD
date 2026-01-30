import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { commonStyles, colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withSpring, withRepeat } from 'react-native-reanimated';
import { WorkoutStorage, CustomWorkout } from '../services/workoutStorage';

interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  duration?: string;
  completed: boolean;
  restTime: number; // in seconds
}

interface Workout {
  id: string;
  name: string;
  description: string;
  estimatedTime: string;
  exercises: WorkoutExercise[];
}

const sampleWorkout: Workout = {
  id: '1',
  name: 'Upper Body Strength',
  description: 'Build strength in your chest, shoulders, and arms',
  estimatedTime: '45 minutes',
  exercises: [
    { id: '1', name: 'Push-ups', sets: 3, reps: 12, completed: false, restTime: 60 },
    { id: '2', name: 'Pike Push-ups', sets: 3, reps: 8, completed: false, restTime: 60 },
    { id: '3', name: 'Tricep Dips', sets: 3, reps: 10, completed: false, restTime: 60 },
    { id: '4', name: 'Plank', sets: 3, reps: 0, duration: '30 sec', completed: false, restTime: 45 },
    { id: '5', name: 'Mountain Climbers', sets: 3, reps: 20, completed: false, restTime: 60 },
  ]
};

export default function WorkoutScreen() {
  const { customWorkoutId } = useLocalSearchParams();
  const [workout, setWorkout] = useState<Workout>(sampleWorkout);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isWorkoutStarted, setIsWorkoutStarted] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [loading, setLoading] = useState(false);

  // Animation values
  const pulseScale = useSharedValue(1);
  const progressWidth = useSharedValue(0);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
    };
  });

  const progressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressWidth.value}%`,
    };
  });

  useEffect(() => {
    if (customWorkoutId && typeof customWorkoutId === 'string') {
      loadCustomWorkout(customWorkoutId);
    }
  }, [customWorkoutId]);

  const loadCustomWorkout = async (workoutId: string) => {
    try {
      console.log('Loading custom workout:', workoutId);
      setLoading(true);
      const customWorkout = await WorkoutStorage.getWorkoutById(workoutId);
      
      if (customWorkout) {
        // Convert custom workout to workout format
        const convertedWorkout: Workout = {
          id: customWorkout.id,
          name: customWorkout.name,
          description: customWorkout.description,
          estimatedTime: customWorkout.estimatedTime,
          exercises: customWorkout.exercises.map(ex => ({
            id: ex.id,
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            duration: ex.duration,
            completed: false,
            restTime: ex.restTime,
          }))
        };
        
        setWorkout(convertedWorkout);
        console.log('Custom workout loaded successfully');
      }
    } catch (error) {
      console.error('Error loading custom workout:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isWorkoutStarted && !isResting) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWorkoutStarted, isResting, restTimer]);

  useEffect(() => {
    const completedExercises = workout.exercises.filter(ex => ex.completed).length;
    const totalExercises = workout.exercises.length;
    const progress = (completedExercises / totalExercises) * 100;
    progressWidth.value = withSpring(progress);
  }, [workout.exercises]);

  const startWorkout = () => {
    console.log('Starting workout');
    setIsWorkoutStarted(true);
    setTimer(0);
    // Start pulse animation
    pulseScale.value = withRepeat(
      withSpring(1.1, { duration: 800 }),
      -1,
      true
    );
  };

  const completeExercise = (exerciseId: string) => {
    console.log(`Completing exercise: ${exerciseId}`);
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex =>
        ex.id === exerciseId ? { ...ex, completed: true } : ex
      )
    }));

    const exercise = workout.exercises.find(ex => ex.id === exerciseId);
    if (exercise && currentExerciseIndex < workout.exercises.length - 1) {
      setIsResting(true);
      setRestTimer(exercise.restTime);
      setCurrentExerciseIndex(prev => prev + 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const completedExercises = workout.exercises.filter(ex => ex.completed).length;
  const totalExercises = workout.exercises.length;
  const isWorkoutComplete = completedExercises === totalExercises;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Workout</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading workout...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Workout</Text>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeInUp.delay(200)} style={styles.workoutHeader}>
          <Text style={styles.workoutName}>{workout.name}</Text>
          <Text style={styles.workoutDescription}>{workout.description}</Text>
          <View style={styles.workoutStats}>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <Text style={styles.statText}>{workout.estimatedTime}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="fitness-outline" size={20} color={colors.secondary} />
              <Text style={styles.statText}>{totalExercises} exercises</Text>
            </View>
            {customWorkoutId && (
              <View style={styles.statItem}>
                <Ionicons name="bookmark" size={20} color={colors.accent} />
                <Text style={styles.statText}>Custom</Text>
              </View>
            )}
          </View>
        </Animated.View>

        {isWorkoutStarted && (
          <Animated.View entering={FadeInUp.delay(400)} style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Progress</Text>
              <Text style={styles.progressText}>
                {completedExercises}/{totalExercises} completed
              </Text>
            </View>
            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, progressStyle]} />
            </View>
            <View style={styles.timerSection}>
              <Animated.View style={pulseStyle}>
                <View style={styles.timerContainer}>
                  <Ionicons name="time" size={24} color={colors.primary} />
                  <Text style={styles.timerText}>{formatTime(timer)}</Text>
                </View>
              </Animated.View>
            </View>
          </Animated.View>
        )}

        {isResting && (
          <Animated.View entering={FadeInUp} style={styles.restSection}>
            <Text style={styles.restTitle}>Rest Time</Text>
            <Text style={styles.restTimer}>{formatTime(restTimer)}</Text>
            <Text style={styles.restMessage}>Get ready for the next exercise!</Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.delay(600)} style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises</Text>
          {workout.exercises.map((exercise, index) => (
            <Animated.View 
              key={exercise.id}
              entering={FadeInUp.delay(700 + index * 100)}
              style={[
                styles.exerciseCard,
                exercise.completed && styles.completedExerciseCard,
                index === currentExerciseIndex && isWorkoutStarted && styles.currentExerciseCard
              ]}
            >
              <View style={styles.exerciseInfo}>
                <View style={styles.exerciseHeader}>
                  <Text style={[
                    styles.exerciseName,
                    exercise.completed && styles.completedText
                  ]}>
                    {exercise.name}
                  </Text>
                  {exercise.completed && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                  )}
                </View>
                <Text style={styles.exerciseDetails}>
                  {exercise.sets} sets × {exercise.duration || `${exercise.reps} reps`}
                </Text>
                <Text style={styles.restInfo}>Rest: {exercise.restTime}s</Text>
              </View>
              
              {!exercise.completed && isWorkoutStarted && (
                <TouchableOpacity
                  style={styles.completeButton}
                  onPress={() => completeExercise(exercise.id)}
                >
                  <Text style={styles.completeButtonText}>Complete</Text>
                </TouchableOpacity>
              )}
            </Animated.View>
          ))}
        </Animated.View>

        {!isWorkoutStarted ? (
          <Animated.View entering={FadeInUp.delay(1000)} style={styles.startSection}>
            <TouchableOpacity
              style={styles.startButton}
              onPress={startWorkout}
            >
              <Ionicons name="play" size={24} color={colors.background} />
              <Text style={styles.startButtonText}>Start Workout</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : isWorkoutComplete ? (
          <Animated.View entering={FadeInUp} style={styles.completedSection}>
            <View style={styles.completedContent}>
              <Ionicons name="trophy" size={60} color={colors.accent} />
              <Text style={styles.completedTitle}>Workout Complete!</Text>
              <Text style={styles.completedMessage}>
                Great job! You completed your workout in {formatTime(timer)}
              </Text>
              <TouchableOpacity
                style={styles.finishButton}
                onPress={() => router.push('/')}
              >
                <Text style={styles.finishButtonText}>Finish</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  menuButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  workoutHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  workoutName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  workoutDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 16,
  },
  workoutStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    fontWeight: '500',
  },
  progressSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  progressText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  timerSection: {
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  timerText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 8,
  },
  restSection: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: colors.accent,
    marginHorizontal: 20,
    borderRadius: 16,
    marginVertical: 10,
  },
  restTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.background,
    marginBottom: 8,
  },
  restTimer: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.background,
    marginBottom: 8,
  },
  restMessage: {
    fontSize: 14,
    color: colors.background,
    textAlign: 'center',
  },
  exercisesSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  completedExerciseCard: {
    backgroundColor: colors.backgroundAlt,
    opacity: 0.7,
  },
  currentExerciseCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  exerciseDetails: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  restInfo: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  completeButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  completeButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '600',
  },
  startSection: {
    padding: 20,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 25,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.2)',
    elevation: 4,
  },
  startButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  completedSection: {
    padding: 20,
    alignItems: 'center',
  },
  completedContent: {
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 30,
    borderRadius: 20,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  completedTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  completedMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  finishButton: {
    backgroundColor: colors.success,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  finishButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
});