import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { commonStyles, colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withSpring, withRepeat, withSequence } from 'react-native-reanimated';

interface Exercise {
  id: string;
  name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  equipment: string;
  targetMuscles: string[];
  description: string;
}

const exercises: Exercise[] = [
  {
    id: '1',
    name: 'Push-ups',
    category: 'Chest',
    difficulty: 'Beginner',
    duration: '3 sets × 10 reps',
    equipment: 'None',
    targetMuscles: ['Chest', 'Shoulders', 'Triceps'],
    description: 'Classic bodyweight exercise for upper body strength'
  },
  {
    id: '2',
    name: 'Squats',
    category: 'Legs',
    difficulty: 'Beginner',
    duration: '3 sets × 15 reps',
    equipment: 'None',
    targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    description: 'Fundamental leg exercise for lower body strength'
  },
  {
    id: '3',
    name: 'Planks',
    category: 'Core',
    difficulty: 'Intermediate',
    duration: '3 sets × 30 sec',
    equipment: 'None',
    targetMuscles: ['Core', 'Shoulders', 'Back'],
    description: 'Isometric core strengthening exercise'
  },
  {
    id: '4',
    name: 'Burpees',
    category: 'Cardio',
    difficulty: 'Advanced',
    duration: '3 sets × 8 reps',
    equipment: 'None',
    targetMuscles: ['Full Body'],
    description: 'High-intensity full-body exercise'
  },
  {
    id: '5',
    name: 'Mountain Climbers',
    category: 'Cardio',
    difficulty: 'Intermediate',
    duration: '3 sets × 20 reps',
    equipment: 'None',
    targetMuscles: ['Core', 'Shoulders', 'Legs'],
    description: 'Dynamic cardio and core exercise'
  },
  {
    id: '6',
    name: 'Lunges',
    category: 'Legs',
    difficulty: 'Beginner',
    duration: '3 sets × 12 reps',
    equipment: 'None',
    targetMuscles: ['Quadriceps', 'Glutes', 'Calves'],
    description: 'Unilateral leg strengthening exercise'
  },
];

const categories = ['All', 'Chest', 'Legs', 'Core', 'Cardio', 'Arms', 'Back'];

export default function ExercisesScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [animatingExercise, setAnimatingExercise] = useState<string | null>(null);

  const filteredExercises = selectedCategory === 'All' 
    ? exercises 
    : exercises.filter(exercise => exercise.category === selectedCategory);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return colors.success;
      case 'Intermediate': return colors.accent;
      case 'Advanced': return colors.error;
      default: return colors.textSecondary;
    }
  };

  const AnimatedExerciseCard = ({ exercise, index }: { exercise: Exercise; index: number }) => {
    const scale = useSharedValue(1);
    const rotation = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [
          { scale: scale.value },
          { rotateZ: `${rotation.value}deg` }
        ],
      };
    });

    const startAnimation = () => {
      console.log(`Starting animation for ${exercise.name}`);
      setAnimatingExercise(exercise.id);
      
      // Scale and rotation animation
      scale.value = withSequence(
        withSpring(1.1, { duration: 300 }),
        withSpring(1, { duration: 300 })
      );
      
      rotation.value = withSequence(
        withSpring(5, { duration: 150 }),
        withSpring(-5, { duration: 150 }),
        withSpring(0, { duration: 150 })
      );

      setTimeout(() => setAnimatingExercise(null), 800);
    };

    return (
      <Animated.View 
        entering={FadeInUp.delay(index * 100)}
        style={animatedStyle}
      >
        <TouchableOpacity
          style={[
            styles.exerciseCard,
            animatingExercise === exercise.id && styles.animatingCard
          ]}
          onPress={() => {
            startAnimation();
            setTimeout(() => {
              router.push(`/exercise-detail?id=${exercise.id}`);
            }, 400);
          }}
        >
          <View style={styles.exerciseHeader}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.exerciseCategory}>{exercise.category}</Text>
            </View>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(exercise.difficulty) }]}>
              <Text style={styles.difficultyText}>{exercise.difficulty}</Text>
            </View>
          </View>
          
          <Text style={styles.exerciseDescription}>{exercise.description}</Text>
          
          <View style={styles.exerciseDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>{exercise.duration}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="fitness-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.detailText}>{exercise.equipment}</Text>
            </View>
          </View>
          
          <View style={styles.muscleContainer}>
            {exercise.targetMuscles.map((muscle, idx) => (
              <View key={idx} style={styles.muscleTag}>
                <Text style={styles.muscleText}>{muscle}</Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Exercise Library</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.activeCategoryButton
            ]}
            onPress={() => {
              console.log(`Selected category: ${category}`);
              setSelectedCategory(category);
            }}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category && styles.activeCategoryText
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView 
        style={styles.exercisesList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.exercisesContent}
      >
        <Text style={styles.resultsText}>
          {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''} found
        </Text>
        
        {filteredExercises.map((exercise, index) => (
          <AnimatedExerciseCard 
            key={exercise.id} 
            exercise={exercise} 
            index={index}
          />
        ))}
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
  placeholder: {
    width: 40,
  },
  categoriesContainer: {
    maxHeight: 60,
    marginVertical: 16,
  },
  categoriesContent: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    backgroundColor: colors.backgroundAlt,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  activeCategoryButton: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  activeCategoryText: {
    color: colors.background,
  },
  exercisesList: {
    flex: 1,
  },
  exercisesContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  resultsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  animatingCard: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  exerciseCategory: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.background,
  },
  exerciseDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  exerciseDetails: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 6,
  },
  muscleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  muscleTag: {
    backgroundColor: colors.backgroundAlt,
    paddingHorizontal: 10,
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
});