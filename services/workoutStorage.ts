// This file now serves as a compatibility layer
// All new functionality should use FirebaseWorkoutStorage directly
import { FirebaseWorkoutStorage, CustomWorkout, CustomWorkoutExercise } from './firebaseWorkoutStorage';

export { CustomWorkout, CustomWorkoutExercise };

// Legacy compatibility wrapper
export class WorkoutStorage {
  static async saveWorkout(workout: CustomWorkout): Promise<void> {
    try {
      if (workout.id) {
        await FirebaseWorkoutStorage.updateWorkout(workout.id, workout);
      } else {
        const { id, userId, ...workoutData } = workout;
        await FirebaseWorkoutStorage.saveWorkout(workoutData);
      }
    } catch (error) {
      console.error('Error in WorkoutStorage.saveWorkout:', error);
      throw error;
    }
  }

  static async getWorkouts(): Promise<CustomWorkout[]> {
    try {
      return await FirebaseWorkoutStorage.getWorkouts();
    } catch (error) {
      console.error('Error in WorkoutStorage.getWorkouts:', error);
      return [];
    }
  }

  static async deleteWorkout(workoutId: string): Promise<void> {
    try {
      await FirebaseWorkoutStorage.deleteWorkout(workoutId);
    } catch (error) {
      console.error('Error in WorkoutStorage.deleteWorkout:', error);
      throw error;
    }
  }

  static async getWorkoutById(workoutId: string): Promise<CustomWorkout | null> {
    try {
      return await FirebaseWorkoutStorage.getWorkoutById(workoutId);
    } catch (error) {
      console.error('Error in WorkoutStorage.getWorkoutById:', error);
      return null;
    }
  }

  static estimateWorkoutTime(exercises: CustomWorkoutExercise[]): string {
    return FirebaseWorkoutStorage.estimateWorkoutTime(exercises);
  }
}