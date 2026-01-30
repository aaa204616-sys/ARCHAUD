import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { User } from 'firebase/auth';
import { AuthService } from '../services/authService';

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('Setting up auth state listener');
    const unsubscribe = AuthService.onAuthStateChange((user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    // You could show a loading screen here
    return null;
  }

  return (
    <Stack 
      screenOptions={{
        headerShown: false,
      }}
    >
      {user ? (
        // User is authenticated - show main app screens
        <>
          <Stack.Screen name="index" />
          <Stack.Screen name="exercises" />
          <Stack.Screen name="exercise-detail" />
          <Stack.Screen name="workout" />
          <Stack.Screen name="progress" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="my-workouts" />
          <Stack.Screen name="create-workout" />
          <Stack.Screen name="custom-workout-detail" />
        </>
      ) : (
        // User is not authenticated - show auth screens
        <>
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
        </>
      )}
    </Stack>
  );
}