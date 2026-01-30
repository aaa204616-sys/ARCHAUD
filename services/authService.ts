import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastLoginAt: string;
  workoutStats: {
    totalWorkouts: number;
    totalExercises: number;
    streakDays: number;
    caloriesBurned: number;
  };
}

export class AuthService {
  static async signUp(email: string, password: string, displayName: string): Promise<User> {
    try {
      console.log('Creating new user account');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update the user's display name
      await updateProfile(user, { displayName });

      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        workoutStats: {
          totalWorkouts: 0,
          totalExercises: 0,
          streakDays: 0,
          caloriesBurned: 0,
        },
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);
      console.log('User account created successfully');
      return user;
    } catch (error) {
      console.error('Error creating user account:', error);
      throw error;
    }
  }

  static async signIn(email: string, password: string): Promise<User> {
    try {
      console.log('Signing in user');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Update last login time
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        lastLoginAt: new Date().toISOString()
      }, { merge: true });

      console.log('User signed in successfully');
      return userCredential.user;
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  static async signOut(): Promise<void> {
    try {
      console.log('Signing out user');
      await signOut(auth);
      console.log('User signed out successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  static getCurrentUser(): User | null {
    return auth.currentUser;
  }

  static onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  static async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return docSnap.data() as UserProfile;
      } else {
        console.log('No user profile found');
        return null;
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  static async updateUserStats(uid: string, stats: Partial<UserProfile['workoutStats']>): Promise<void> {
    try {
      await setDoc(doc(db, 'users', uid), {
        workoutStats: stats,
        lastLoginAt: new Date().toISOString()
      }, { merge: true });
      console.log('User stats updated successfully');
    } catch (error) {
      console.error('Error updating user stats:', error);
      throw error;
    }
  }
}