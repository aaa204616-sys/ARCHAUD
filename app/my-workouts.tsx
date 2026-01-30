import { Text, View, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { WorkoutStorage, CustomWorkout } from '../services/workoutStorage';

export default function MyWorkoutsScreen() {
  const [workouts, setWorkouts] = useState<CustomWorkout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      console.log('Loading custom workouts');
      setLoading(true);
      const savedWorkouts = await WorkoutStorage.getWorkouts();
      setWorkouts(savedWorkouts);
    } catch (error) {
      console.error('Error loading workouts:', error);
      Alert.alert('Error', 'Failed to load workouts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWorkout = (workoutId: string, workoutName: string) => {
    Alert.alert(
      'Delete Workout',
      `Are you sure you want to delete "${workoutName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await WorkoutStorage.deleteWorkout(workoutId);
              await loadWorkouts();
            } catch (error) {
              console.error('Error deleting workout:', error);
              Alert.alert('Error', 'Failed to delete workout');
            }
          }
        }
      ]
    );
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
          <Text style={styles.headerTitle}>My Workouts</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading workouts...</Text>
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
        <Text style={styles.headerTitle}>My Workouts</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/create-workout')}
        >
          <Ionicons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {workouts.length === 0 ? (
          <Animated.View entering={FadeInUp} style={styles.emptyContainer}>
            <Ionicons name="fitness-outline" size={80} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No Custom Workouts</Text>
            <Text style={styles.emptyDescription}>
              Create your first custom workout by tapping the + button above
            </Text>
            <TouchableOpacity
              style={styles.createFirstButton}
              onPress={() => router.push('/create-workout')}
            >
              <Ionicons name="add-circle" size={20} color={colors.background} />
              <Text style={styles.createFirstButtonText}>Create Workout</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <>
            <Animated.View entering={FadeInUp.delay(200)} style={styles.statsContainer}>
              <Text style={styles.statsTitle}>Your Collection</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{workouts.length}</Text>
                  <Text style={styles.statLabel}>Workouts</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {workouts.reduce((total, workout) => total + workout.exercises.length, 0)}
                  </Text>
                  <Text style={styles.statLabel}>Exercises</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {new Set(workouts.map(w => w.category)).size}
                  </Text>
                  <Text style={styles.statLabel}>Categories</Text>
                </View>
              </View>
            </Animated.View>

            <View style={styles.workoutsContainer}>
              <Text style={styles.sectionTitle}>Your Workouts</Text>
              {workouts.map((workout, index) => (
                <Animated.View 
                  key={workout.id}
                  entering={FadeInUp.delay(300 + index * 100)}
                  style={styles.workoutCard}
                >
                  <TouchableOpacity
                    style={styles.workoutContent}
                    onPress={() => router.push(`/custom-workout-detail?id=${workout.id}`)}
                  >
                    <View style={styles.workoutHeader}>
                      <View style={styles.workoutTitleContainer}>
                        <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(workout.category) }]}>
                          <Ionicons 
                            name={getCategoryIcon(workout.category)} 
                            size={20} 
                            color={colors.background} 
                          />
                        </View>
                        <View style={styles.workoutTitleInfo}>
                          <Text style={styles.workoutName}>{workout.name}</Text>
                          <Text style={styles.workoutCategory}>{workout.category}</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => handleDeleteWorkout(workout.id, workout.name)}
                      >
                        <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.workoutDescription} numberOfLines={2}>
                      {workout.description}
                    </Text>

                    <View style={styles.workoutStats}>
                      <View style={styles.workoutStatItem}>
                        <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                        <Text style={styles.workoutStatText}>{workout.estimatedTime}</Text>
                      </View>
                      <View style={styles.workoutStatItem}>
                        <Ionicons name="fitness-outline" size={16} color={colors.textSecondary} />
                        <Text style={styles.workoutStatText}>{workout.exercises.length} exercises</Text>
                      </View>
                      <View style={styles.workoutStatItem}>
                        <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                        <Text style={styles.workoutStatText}>
                          {new Date(workout.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </>
        )}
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
  addButton: {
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  createFirstButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  createFirstButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsContainer: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  workoutsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  workoutCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 16,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  workoutContent: {
    padding: 20,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  workoutTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutTitleInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  workoutCategory: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  menuButton: {
    padding: 8,
  },
  workoutDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  workoutStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  workoutStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workoutStatText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
});