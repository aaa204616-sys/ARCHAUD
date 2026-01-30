import { Text, View, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { WorkoutStorage, CustomWorkout } from '../services/workoutStorage';

export default function CustomWorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const [workout, setWorkout] = useState<CustomWorkout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkout();
  }, [id]);

  const loadWorkout = async () => {
    try {
      console.log('Loading workout with ID:', id);
      setLoading(true);
      if (typeof id === 'string') {
        const workoutData = await WorkoutStorage.getWorkoutById(id);
        setWorkout(workoutData);
      }
    } catch (error) {
      console.error('Error loading workout:', error);
      Alert.alert('Error', 'Failed to load workout');
    } finally {
      setLoading(false);
    }
  };

  const startCustomWorkout = () => {
    if (workout) {
      console.log('Starting custom workout:', workout.name);
      // Navigate to workout execution with custom workout data
      router.push(`/workout?customWorkoutId=${workout.id}`);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'strength': return 'barbell';
      case 'cardio': return 'heart';
      case 'flexibility': return 'leaf';
      case 'mixed': return 'fitness';
      default: return 'fitness';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'strength': return colors.primary;
      case 'cardio': return colors.error;
      case 'flexibility': return colors.secondary;
      case 'mixed': return colors.accent;
      default: return colors.textSecondary;
    }
  };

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
          <Text style={styles.headerTitle}>Workout Details</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading workout...</Text>
        </View>
      </View>
    );
  }

  if (!workout) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Workout Details</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Workout not found</Text>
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
        <Text style={styles.headerTitle}>Workout Details</Text>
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
          <View style={styles.titleContainer}>
            <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(workout.category) }]}>
              <Ionicons 
                name={getCategoryIcon(workout.category)} 
                size={24} 
                color={colors.background} 
              />
            </View>
            <View style={styles.titleInfo}>
              <Text style={styles.workoutName}>{workout.name}</Text>
              <Text style={styles.workoutCategory}>{workout.category}</Text>
            </View>
          </View>
          
          <Text style={styles.workoutDescription}>{workout.description}</Text>
          
          <View style={styles.workoutStats}>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <Text style={styles.statText}>{workout.estimatedTime}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="fitness-outline" size={20} color={colors.secondary} />
              <Text style={styles.statText}>{workout.exercises.length} exercises</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="calendar-outline" size={20} color={colors.accent} />
              <Text style={styles.statText}>
                {new Date(workout.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises ({workout.exercises.length})</Text>
          
          {workout.exercises.map((exercise, index) => (
            <Animated.View 
              key={exercise.id}
              entering={FadeInUp.delay(500 + index * 100)}
              style={styles.exerciseCard}
            >
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={styles.exerciseCategory}>{exercise.category}</Text>
                </View>
                <View style={styles.exerciseDetails}>
                  <Text style={styles.exerciseDetailText}>
                    {exercise.sets} sets × {exercise.reps} reps
                  </Text>
                  <Text style={styles.exerciseRestText}>
                    Rest: {exercise.restTime}s
                  </Text>
                </View>
              </View>
              
              <View style={styles.muscleContainer}>
                {exercise.targetMuscles.map((muscle, idx) => (
                  <View key={idx} style={styles.muscleTag}>
                    <Text style={styles.muscleText}>{muscle}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(800)} style={styles.actionSection}>
          <TouchableOpacity
            style={styles.startButton}
            onPress={startCustomWorkout}
          >
            <Ionicons name="play" size={24} color={colors.background} />
            <Text style={styles.startButtonText}>Start This Workout</Text>
          </TouchableOpacity>
        </Animated.View>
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  titleInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  workoutCategory: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  workoutDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 20,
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
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  exerciseCategory: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  exerciseDetails: {
    alignItems: 'flex-end',
  },
  exerciseDetailText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  exerciseRestText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  muscleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  muscleTag: {
    backgroundColor: colors.backgroundAlt,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  muscleText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
  },
  actionSection: {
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
    width: '100%',
    justifyContent: 'center',
  },
  startButtonText: {
    color: colors.background,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
});