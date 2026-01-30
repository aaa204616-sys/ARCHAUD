import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { commonStyles, colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeInUp, 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat, 
  withSequence,
  withTiming,
  Easing
} from 'react-native-reanimated';

interface ExerciseStep {
  step: number;
  instruction: string;
  tip?: string;
}

interface ExerciseDetail {
  id: string;
  name: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  equipment: string;
  targetMuscles: string[];
  description: string;
  instructions: ExerciseStep[];
  benefits: string[];
  caloriesBurned: string;
}

const exerciseDetails: { [key: string]: ExerciseDetail } = {
  '1': {
    id: '1',
    name: 'Push-ups',
    category: 'Chest',
    difficulty: 'Beginner',
    duration: '3 sets × 10 reps',
    equipment: 'None',
    targetMuscles: ['Chest', 'Shoulders', 'Triceps'],
    description: 'Classic bodyweight exercise for upper body strength',
    caloriesBurned: '5-8 per minute',
    instructions: [
      {
        step: 1,
        instruction: 'Start in a plank position with hands slightly wider than shoulders',
        tip: 'Keep your body in a straight line from head to heels'
      },
      {
        step: 2,
        instruction: 'Lower your body until chest nearly touches the floor',
        tip: 'Keep elbows at 45-degree angle to your body'
      },
      {
        step: 3,
        instruction: 'Push back up to starting position',
        tip: 'Exhale as you push up, maintain core tension'
      }
    ],
    benefits: [
      'Builds upper body strength',
      'Improves core stability',
      'Enhances functional movement',
      'No equipment needed'
    ]
  },
  '2': {
    id: '2',
    name: 'Squats',
    category: 'Legs',
    difficulty: 'Beginner',
    duration: '3 sets × 15 reps',
    equipment: 'None',
    targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    description: 'Fundamental leg exercise for lower body strength',
    caloriesBurned: '6-10 per minute',
    instructions: [
      {
        step: 1,
        instruction: 'Stand with feet shoulder-width apart, toes slightly out',
        tip: 'Keep your chest up and core engaged'
      },
      {
        step: 2,
        instruction: 'Lower by pushing hips back and bending knees',
        tip: 'Go down until thighs are parallel to floor'
      },
      {
        step: 3,
        instruction: 'Drive through heels to return to standing',
        tip: 'Squeeze glutes at the top of the movement'
      }
    ],
    benefits: [
      'Strengthens leg muscles',
      'Improves hip mobility',
      'Enhances functional movement',
      'Burns calories effectively'
    ]
  }
};

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  
  const exercise = exerciseDetails[id || '1'];

  // Animation values
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value },
        { rotateZ: `${rotation.value}deg` }
      ],
      opacity: opacity.value,
    };
  });

  const startExerciseAnimation = () => {
    console.log(`Starting exercise animation for ${exercise.name}`);
    setIsAnimating(true);
    
    // Complex animation sequence
    scale.value = withSequence(
      withSpring(1.2, { duration: 500 }),
      withRepeat(
        withSequence(
          withSpring(0.9, { duration: 400 }),
          withSpring(1.1, { duration: 400 })
        ),
        3,
        false
      ),
      withSpring(1, { duration: 500 })
    );

    translateY.value = withSequence(
      withSpring(-10, { duration: 300 }),
      withRepeat(
        withSequence(
          withSpring(5, { duration: 200 }),
          withSpring(-5, { duration: 200 })
        ),
        5,
        false
      ),
      withSpring(0, { duration: 300 })
    );

    rotation.value = withSequence(
      withSpring(2, { duration: 200 }),
      withRepeat(
        withSequence(
          withSpring(-2, { duration: 150 }),
          withSpring(2, { duration: 150 })
        ),
        4,
        false
      ),
      withSpring(0, { duration: 200 })
    );

    // Step through instructions
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < exercise.instructions.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          setTimeout(() => {
            setIsAnimating(false);
            setCurrentStep(0);
          }, 1000);
          return prev;
        }
      });
    }, 1500);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return colors.success;
      case 'Intermediate': return colors.accent;
      case 'Advanced': return colors.error;
      default: return colors.textSecondary;
    }
  };

  if (!exercise) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.errorText}>Exercise not found</Text>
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
        <Text style={styles.headerTitle}>{exercise.name}</Text>
        <TouchableOpacity style={styles.favoriteButton}>
          <Ionicons name="heart-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeInUp.delay(200)} style={styles.heroSection}>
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
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.statsSection}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={20} color={colors.primary} />
            <Text style={styles.statLabel}>Duration</Text>
            <Text style={styles.statValue}>{exercise.duration}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="flash-outline" size={20} color={colors.accent} />
            <Text style={styles.statLabel}>Calories</Text>
            <Text style={styles.statValue}>{exercise.caloriesBurned}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="fitness-outline" size={20} color={colors.secondary} />
            <Text style={styles.statLabel}>Equipment</Text>
            <Text style={styles.statValue}>{exercise.equipment}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(600)} style={styles.animationSection}>
          <Text style={styles.sectionTitle}>Exercise Animation</Text>
          <Animated.View style={[styles.animationContainer, animatedStyle]}>
            <View style={styles.exerciseIcon}>
              <Ionicons name="body" size={80} color={colors.primary} />
            </View>
            {isAnimating && (
              <View style={styles.stepIndicator}>
                <Text style={styles.stepText}>
                  Step {currentStep + 1}: {exercise.instructions[currentStep]?.instruction}
                </Text>
              </View>
            )}
          </Animated.View>
          
          <TouchableOpacity
            style={[styles.animateButton, isAnimating && styles.animatingButton]}
            onPress={startExerciseAnimation}
            disabled={isAnimating}
          >
            <Ionicons 
              name={isAnimating ? "pause" : "play"} 
              size={20} 
              color={colors.background} 
            />
            <Text style={styles.animateButtonText}>
              {isAnimating ? 'Animating...' : 'Start Animation'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(800)} style={styles.instructionsSection}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {exercise.instructions.map((instruction, index) => (
            <View key={instruction.step} style={styles.instructionItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{instruction.step}</Text>
              </View>
              <View style={styles.instructionContent}>
                <Text style={styles.instructionText}>{instruction.instruction}</Text>
                {instruction.tip && (
                  <Text style={styles.instructionTip}>💡 {instruction.tip}</Text>
                )}
              </View>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(1000)} style={styles.benefitsSection}>
          <Text style={styles.sectionTitle}>Benefits</Text>
          {exercise.benefits.map((benefit, index) => (
            <View key={index} style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(1200)} style={styles.musclesSection}>
          <Text style={styles.sectionTitle}>Target Muscles</Text>
          <View style={styles.muscleContainer}>
            {exercise.targetMuscles.map((muscle, index) => (
              <View key={index} style={styles.muscleTag}>
                <Text style={styles.muscleText}>{muscle}</Text>
              </View>
            ))}
          </View>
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
  favoriteButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  errorText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  heroSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  exerciseCategory: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.background,
  },
  exerciseDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  animationSection: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  animationContainer: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    minHeight: 200,
    width: '100%',
  },
  exerciseIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndicator: {
    marginTop: 20,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 12,
    maxWidth: '90%',
  },
  stepText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    fontWeight: '500',
  },
  animateButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  animatingButton: {
    backgroundColor: colors.textSecondary,
  },
  animateButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  instructionsSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '600',
  },
  instructionContent: {
    flex: 1,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
    marginBottom: 4,
  },
  instructionTip: {
    fontSize: 14,
    color: colors.accent,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  benefitsSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
    lineHeight: 24,
  },
  musclesSection: {
    padding: 20,
  },
  muscleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  muscleTag: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    marginBottom: 8,
  },
  muscleText: {
    fontSize: 14,
    color: colors.background,
    fontWeight: '600',
  },
});