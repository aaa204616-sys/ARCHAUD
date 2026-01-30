import { Text, View, ScrollView, TouchableOpacity, StyleSheet, TextInput, Alert, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { WorkoutStorage, CustomWorkout, CustomWorkoutExercise } from '../services/workoutStorage';

const { width: screenWidth } = Dimensions.get('window');

// Available exercises from the library
const availableExercises = [
  {
    id: '1',
    name: 'Push-ups',
    category: 'Chest',
    targetMuscles: ['Chest', 'Shoulders', 'Triceps'],
  },
  {
    id: '2',
    name: 'Squats',
    category: 'Legs',
    targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
  },
  {
    id: '3',
    name: 'Planks',
    category: 'Core',
    targetMuscles: ['Core', 'Shoulders', 'Back'],
  },
  {
    id: '4',
    name: 'Burpees',
    category: 'Cardio',
    targetMuscles: ['Full Body'],
  },
  {
    id: '5',
    name: 'Mountain Climbers',
    category: 'Cardio',
    targetMuscles: ['Core', 'Shoulders', 'Legs'],
  },
  {
    id: '6',
    name: 'Lunges',
    category: 'Legs',
    targetMuscles: ['Quadriceps', 'Glutes', 'Calves'],
  },
  {
    id: '7',
    name: 'Pull-ups',
    category: 'Back',
    targetMuscles: ['Back', 'Biceps'],
  },
  {
    id: '8',
    name: 'Dips',
    category: 'Arms',
    targetMuscles: ['Triceps', 'Chest'],
  },
];

const workoutCategories = ['Strength', 'Cardio', 'Flexibility', 'Mixed'];

export default function CreateWorkoutScreen() {
  const [workoutName, setWorkoutName] = useState('');
  const [workoutDescription, setWorkoutDescription] = useState('');
  const [workoutCategory, setWorkoutCategory] = useState('Mixed');
  const [selectedExercises, setSelectedExercises] = useState<CustomWorkoutExercise[]>([]);
  const [showExerciseSelector, setShowExerciseSelector] = useState(false);
  const [saving, setSaving] = useState(false);

  const addExercise = (exercise: any) => {
    const newExercise: CustomWorkoutExercise = {
      id: `${exercise.id}_${Date.now()}`,
      name: exercise.name,
      sets: 3,
      reps: 10,
      restTime: 60,
      category: exercise.category,
      targetMuscles: exercise.targetMuscles,
    };
    
    setSelectedExercises(prev => [...prev, newExercise]);
    console.log('Added exercise:', exercise.name);
  };

  const removeExercise = (exerciseId: string) => {
    setSelectedExercises(prev => prev.filter(ex => ex.id !== exerciseId));
    console.log('Removed exercise:', exerciseId);
  };

  const updateExercise = (exerciseId: string, field: string, value: number) => {
    setSelectedExercises(prev =>
      prev.map(ex =>
        ex.id === exerciseId ? { ...ex, [field]: value } : ex
      )
    );
  };

  const saveWorkout = async () => {
    if (!workoutName.trim()) {
      Alert.alert('Error', 'Please enter a workout name');
      return;
    }

    if (selectedExercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    try {
      setSaving(true);
      console.log('Saving new workout:', workoutName);

      const newWorkout: CustomWorkout = {
        id: Date.now().toString(),
        name: workoutName.trim(),
        description: workoutDescription.trim() || 'Custom workout',
        category: workoutCategory,
        exercises: selectedExercises,
        createdAt: new Date().toISOString(),
        estimatedTime: WorkoutStorage.estimateWorkoutTime(selectedExercises),
      };

      await WorkoutStorage.saveWorkout(newWorkout);
      
      Alert.alert(
        'Success',
        'Workout saved successfully!',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/my-workouts')
          }
        ]
      );
    } catch (error) {
      console.error('Error saving workout:', error);
      Alert.alert('Error', 'Failed to save workout. Please try again.');
    } finally {
      setSaving(false);
    }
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
        <Text style={styles.headerTitle}>Create Workout</Text>
        <TouchableOpacity
          style={[styles.saveButton, (!workoutName.trim() || selectedExercises.length === 0) && styles.saveButtonDisabled]}
          onPress={saveWorkout}
          disabled={!workoutName.trim() || selectedExercises.length === 0 || saving}
        >
          <Text style={[styles.saveButtonText, (!workoutName.trim() || selectedExercises.length === 0) && styles.saveButtonTextDisabled]}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeInUp.delay(200)} style={styles.formSection}>
          <Text style={styles.sectionTitle}>Workout Details</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Workout Name *</Text>
            <TextInput
              style={styles.textInput}
              value={workoutName}
              onChangeText={setWorkoutName}
              placeholder="Enter workout name"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={workoutDescription}
              onChangeText={setWorkoutDescription}
              placeholder="Describe your workout (optional)"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categorySelector}
            >
              {workoutCategories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    workoutCategory === category && styles.activeCategoryButton
                  ]}
                  onPress={() => setWorkoutCategory(category)}
                >
                  <Text style={[
                    styles.categoryText,
                    workoutCategory === category && styles.activeCategoryText
                  ]}>
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.exercisesSection}>
          <View style={styles.exercisesHeader}>
            <Text style={styles.sectionTitle}>Exercises ({selectedExercises.length})</Text>
            <TouchableOpacity
              style={styles.addExerciseButton}
              onPress={() => setShowExerciseSelector(!showExerciseSelector)}
            >
              <Ionicons 
                name={showExerciseSelector ? "remove" : "add"} 
                size={20} 
                color={colors.primary} 
              />
              <Text style={styles.addExerciseText}>
                {showExerciseSelector ? 'Hide' : 'Add Exercise'}
              </Text>
            </TouchableOpacity>
          </View>

          {showExerciseSelector && (
            <Animated.View entering={FadeInUp} style={styles.exerciseSelector}>
              <Text style={styles.selectorTitle}>Choose Exercises</Text>
              <ScrollView 
                style={styles.exerciseSelectorScroll}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
              >
                {availableExercises.map((exercise) => (
                  <TouchableOpacity
                    key={exercise.id}
                    style={styles.exerciseOption}
                    onPress={() => addExercise(exercise)}
                  >
                    <View style={styles.exerciseOptionInfo}>
                      <Text style={styles.exerciseOptionName}>{exercise.name}</Text>
                      <Text style={styles.exerciseOptionCategory}>{exercise.category}</Text>
                    </View>
                    <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}

          {selectedExercises.length === 0 ? (
            <View style={styles.emptyExercises}>
              <Ionicons name="fitness-outline" size={40} color={colors.textSecondary} />
              <Text style={styles.emptyExercisesText}>No exercises added yet</Text>
              <Text style={styles.emptyExercisesSubtext}>
                Tap &quot;Add Exercise&quot; to get started
              </Text>
            </View>
          ) : (
            <View style={styles.selectedExercises}>
              {selectedExercises.map((exercise, index) => (
                <Animated.View 
                  key={exercise.id}
                  entering={FadeInUp.delay(index * 100)}
                  style={styles.exerciseCard}
                >
                  <View style={styles.exerciseCardHeader}>
                    <Text style={styles.exerciseCardName}>{exercise.name}</Text>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeExercise(exercise.id)}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.exerciseInputs}>
                    <View style={styles.exerciseInputGroup}>
                      <Text style={styles.exerciseInputLabel}>Sets</Text>
                      <View style={styles.numberInputContainer}>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'sets', Math.max(1, exercise.sets - 1))}
                        >
                          <Ionicons name="remove" size={10} color={colors.primary} />
                        </TouchableOpacity>
                        <Text style={styles.numberValue}>{exercise.sets}</Text>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'sets', exercise.sets + 1)}
                        >
                          <Ionicons name="add" size={10} color={colors.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.exerciseInputGroup}>
                      <Text style={styles.exerciseInputLabel}>Reps</Text>
                      <View style={styles.numberInputContainer}>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'reps', Math.max(1, exercise.reps - 1))}
                        >
                          <Ionicons name="remove" size={10} color={colors.primary} />
                        </TouchableOpacity>
                        <Text style={styles.numberValue}>{exercise.reps}</Text>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'reps', exercise.reps + 1)}
                        >
                          <Ionicons name="add" size={10} color={colors.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.exerciseInputGroup}>
                      <Text style={styles.exerciseInputLabel}>Rest (s)</Text>
                      <View style={styles.numberInputContainer}>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'restTime', Math.max(15, exercise.restTime - 15))}
                        >
                          <Ionicons name="remove" size={10} color={colors.primary} />
                        </TouchableOpacity>
                        <Text style={styles.numberValue}>{exercise.restTime}</Text>
                        <TouchableOpacity
                          style={styles.numberButton}
                          onPress={() => updateExercise(exercise.id, 'restTime', exercise.restTime + 15)}
                        >
                          <Ionicons name="add" size={10} color={colors.primary} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </View>
          )}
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
  saveButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveButtonDisabled: {
    backgroundColor: colors.backgroundAlt,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '600',
  },
  saveButtonTextDisabled: {
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  formSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categorySelector: {
    flexDirection: 'row',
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
  exercisesSection: {
    padding: 20,
  },
  exercisesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundAlt,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addExerciseText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    marginLeft: 4,
  },
  exerciseSelector: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    maxHeight: 300,
  },
  exerciseSelectorScroll: {
    maxHeight: 240,
  },
  selectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  exerciseOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  exerciseOptionInfo: {
    flex: 1,
  },
  exerciseOptionName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  exerciseOptionCategory: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyExercises: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyExercisesText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 12,
  },
  emptyExercisesSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  selectedExercises: {
    gap: 12,
  },
  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  exerciseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  removeButton: {
    padding: 4,
  },
  exerciseInputs: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  exerciseInputGroup: {
    alignItems: 'center',
    flex: 1,
    maxWidth: (screenWidth - 80) / 3,
  },
  exerciseInputLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 6,
    textAlign: 'center',
  },
  numberInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundAlt,
    borderRadius: 6,
    padding: 1,
    width: 60,
    height: 28,
  },
  numberButton: {
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 2,
  },
  numberValue: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    textAlign: 'center',
    paddingHorizontal: 1,
  },
});