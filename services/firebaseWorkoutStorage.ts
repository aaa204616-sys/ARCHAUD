import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AuthService } from './authService';

export interface CustomWorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  duration?: string;
  restTime: number;
  category: string;
  targetMuscles: string[];
}

export interface CustomWorkout {
  id?: string;
  userId: string;
  name: string;
  description: string;
  exercises: CustomWorkoutExercise[];
  createdAt: string;
  updatedAt: string;
  estimatedTime: string;
  category: string;
  isPublic: boolean;
  tags: string[];
}

export interface WorkoutSession {
  id?: string;
  userId: string;
  workoutId: string;
  workoutName: string;
  startTime: string;
  endTime?: string;
  completedExercises: {
    exerciseId: string;
    completedSets: number;
    actualReps: number[];
    notes?: string;
  }[];
  totalDuration?: number;
  caloriesBurned?: number;
  notes?: string;
}

export class FirebaseWorkoutStorage {
  private static getWorkoutsCollection() {
    return collection(db, 'workouts');
  }

  private static getSessionsCollection() {
    return collection(db, 'workoutSessions');
  }

  static async saveWorkout(workout: Omit<CustomWorkout, 'id' | 'userId'>): Promise<string> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      console.log('Saving workout to Firebase:', workout.name);
      
      const workoutData: Omit<CustomWorkout, 'id'> = {
        ...workout,
        userId: user.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPublic: false,
        tags: [],
      };

      const docRef = await addDoc(this.getWorkoutsCollection(), workoutData);
      console.log('Workout saved successfully with ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Error saving workout to Firebase:', error);
      throw error;
    }
  }

  static async updateWorkout(workoutId: string, updates: Partial<CustomWorkout>): Promise<void> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      console.log('Updating workout in Firebase:', workoutId);
      
      const workoutRef = doc(db, 'workouts', workoutId);
      await updateDoc(workoutRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
      
      console.log('Workout updated successfully');
    } catch (error) {
      console.error('Error updating workout in Firebase:', error);
      throw error;
    }
  }

  static async getWorkouts(): Promise<CustomWorkout[]> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        console.log('User not authenticated, returning empty array');
        return [];
      }

      console.log('Fetching workouts from Firebase for user:', user.uid);
      
      const q = query(
        this.getWorkoutsCollection(),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const workouts: CustomWorkout[] = [];
      
      querySnapshot.forEach((doc) => {
        workouts.push({
          id: doc.id,
          ...doc.data()
        } as CustomWorkout);
      });

      console.log(`Retrieved ${workouts.length} workouts from Firebase`);
      return workouts;
    } catch (error) {
      console.error('Error retrieving workouts from Firebase:', error);
      return [];
    }
  }

  static async getWorkoutById(workoutId: string): Promise<CustomWorkout | null> {
    try {
      console.log('Fetching workout by ID from Firebase:', workoutId);
      
      const docRef = doc(db, 'workouts', workoutId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const workout = {
          id: docSnap.id,
          ...docSnap.data()
        } as CustomWorkout;
        
        console.log('Workout found:', workout.name);
        return workout;
      } else {
        console.log('Workout not found');
        return null;
      }
    } catch (error) {
      console.error('Error getting workout by ID from Firebase:', error);
      return null;
    }
  }

  static async deleteWorkout(workoutId: string): Promise<void> {
    try {
      console.log('Deleting workout from Firebase:', workoutId);
      
      const workoutRef = doc(db, 'workouts', workoutId);
      await deleteDoc(workoutRef);
      
      console.log('Workout deleted successfully');
    } catch (error) {
      console.error('Error deleting workout from Firebase:', error);
      throw error;
    }
  }

  static async saveWorkoutSession(session: Omit<WorkoutSession, 'id' | 'userId'>): Promise<string> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      console.log('Saving workout session to Firebase');
      
      const sessionData: Omit<WorkoutSession, 'id'> = {
        ...session,
        userId: user.uid,
      };

      const docRef = await addDoc(this.getSessionsCollection(), sessionData);
      console.log('Workout session saved successfully with ID:', docRef.id);
      
      // Update user stats
      await this.updateUserStatsAfterWorkout(session);
      
      return docRef.id;
    } catch (error) {
      console.error('Error saving workout session to Firebase:', error);
      throw error;
    }
  }

  static async getWorkoutSessions(): Promise<WorkoutSession[]> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) {
        return [];
      }

      console.log('Fetching workout sessions from Firebase');
      
      const q = query(
        this.getSessionsCollection(),
        where('userId', '==', user.uid),
        orderBy('startTime', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const sessions: WorkoutSession[] = [];
      
      querySnapshot.forEach((doc) => {
        sessions.push({
          id: doc.id,
          ...doc.data()
        } as WorkoutSession);
      });

      console.log(`Retrieved ${sessions.length} workout sessions from Firebase`);
      return sessions;
    } catch (error) {
      console.error('Error retrieving workout sessions from Firebase:', error);
      return [];
    }
  }

  private static async updateUserStatsAfterWorkout(session: Omit<WorkoutSession, 'id' | 'userId'>): Promise<void> {
    try {
      const user = AuthService.getCurrentUser();
      if (!user) return;

      const userProfile = await AuthService.getUserProfile(user.uid);
      if (!userProfile) return;

      const updatedStats = {
        totalWorkouts: userProfile.workoutStats.totalWorkouts + 1,
        totalExercises: userProfile.workoutStats.totalExercises + session.completedExercises.length,
        streakDays: userProfile.workoutStats.streakDays, // This would need more complex logic
        caloriesBurned: userProfile.workoutStats.caloriesBurned + (session.caloriesBurned || 0),
      };

      await AuthService.updateUserStats(user.uid, updatedStats);
    } catch (error) {
      console.error('Error updating user stats after workout:', error);
    }
  }

  static estimateWorkoutTime(exercises: CustomWorkoutExercise[]): string {
    // Estimate workout time based on exercises
    let totalMinutes = 0;
    
    exercises.forEach(exercise => {
      // Estimate 30 seconds per set + rest time
      const exerciseTime = (exercise.sets * 0.5) + (exercise.sets * exercise.restTime / 60);
      totalMinutes += exerciseTime;
    });

    // Add 5 minutes for warmup/cooldown
    totalMinutes += 5;

    if (totalMinutes < 60) {
      return `${Math.round(totalMinutes)} minutes`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = Math.round(totalMinutes % 60);
      return `${hours}h ${minutes}m`;
    }
  }
}