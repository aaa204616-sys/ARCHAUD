import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useState, useEffect } from 'react';
import { commonStyles, colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { AuthService, UserProfile } from '../services/authService';
import { FirebaseWorkoutStorage, WorkoutSession } from '../services/firebaseWorkoutStorage';

interface WorkoutStat {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}

interface QuickAction {
  title: string;
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

export default function HomeScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [recentSessions, setRecentSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('HomeScreen mounted');
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const user = AuthService.getCurrentUser();
      if (user) {
        const profile = await AuthService.getUserProfile(user.uid);
        setUserProfile(profile);
        
        const sessions = await FirebaseWorkoutStorage.getWorkoutSessions();
        setRecentSessions(sessions.slice(0, 3)); // Get last 3 sessions
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await AuthService.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getWorkoutStats = (): WorkoutStat[] => {
    if (!userProfile) {
      return [
        { label: 'Workouts This Week', value: '0', icon: 'fitness' },
        { label: 'Total Exercises', value: '0', icon: 'barbell' },
        { label: 'Streak Days', value: '0', icon: 'flame' },
        { label: 'Calories Burned', value: '0', icon: 'flash' },
      ];
    }

    return [
      { 
        label: 'Total Workouts', 
        value: userProfile.workoutStats.totalWorkouts.toString(), 
        icon: 'fitness' 
      },
      { 
        label: 'Total Exercises', 
        value: userProfile.workoutStats.totalExercises.toString(), 
        icon: 'barbell' 
      },
      { 
        label: 'Streak Days', 
        value: userProfile.workoutStats.streakDays.toString(), 
        icon: 'flame' 
      },
      { 
        label: 'Calories Burned', 
        value: userProfile.workoutStats.caloriesBurned.toLocaleString(), 
        icon: 'flash' 
      },
    ];
  };

  const quickActions: QuickAction[] = [
    { title: 'Start Workout', route: '/workout', icon: 'play-circle', color: colors.primary },
    { title: 'My Workouts', route: '/my-workouts', icon: 'bookmark', color: colors.accent },
    { title: 'Exercise Library', route: '/exercises', icon: 'library', color: colors.secondary },
    { title: 'Progress', route: '/progress', icon: 'trending-up', color: colors.textSecondary },
  ];

  const formatSessionDate = (dateString: string): string => {
    const sessionDate = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (sessionDate.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (sessionDate.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      const diffTime = Math.abs(today.getTime() - sessionDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} days ago`;
    }
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}m`;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}!
          </Text>
          <Text style={styles.userName}>
            {userProfile?.displayName || 'Fitness Enthusiast'}
          </Text>
          <Text style={styles.date}>
            {currentDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
        >
          <Ionicons name="person-circle" size={40} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Animated.View entering={FadeInUp.delay(200)} style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Your Stats</Text>
        <View style={styles.statsGrid}>
          {getWorkoutStats().map((stat, index) => (
            <Animated.View 
              key={stat.label} 
              entering={FadeInUp.delay(300 + index * 100)}
              style={styles.statCard}
            >
              <Ionicons name={stat.icon} size={24} color={colors.primary} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(600)} style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <Animated.View 
              key={action.title}
              entering={FadeInUp.delay(700 + index * 100)}
            >
              <TouchableOpacity
                style={[styles.actionCard, { borderLeftColor: action.color }]}
                onPress={() => {
                  console.log(`Navigating to ${action.route}`);
                  router.push(action.route);
                }}
              >
                <Ionicons name={action.icon} size={28} color={action.color} />
                <Text style={styles.actionTitle}>{action.title}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(1000)} style={styles.recentContainer}>
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={() => router.push('/my-workouts')}
          >
            <Text style={styles.viewAllText}>View All</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        {recentSessions.length === 0 ? (
          <View style={styles.emptyRecentContainer}>
            <Ionicons name="fitness-outline" size={48} color={colors.textSecondary} />
            <Text style={styles.emptyRecentText}>No recent workouts</Text>
            <Text style={styles.emptyRecentSubtext}>Start your first workout to see it here</Text>
          </View>
        ) : (
          recentSessions.map((session, index) => (
            <Animated.View 
              key={session.id}
              entering={FadeInUp.delay(1100 + index * 100)}
              style={styles.workoutCard}
            >
              <View style={styles.workoutInfo}>
                <Text style={styles.workoutName}>{session.workoutName}</Text>
                <Text style={styles.workoutDetails}>
                  {formatSessionDate(session.startTime)} • {
                    session.totalDuration ? formatDuration(session.totalDuration) : 'Completed'
                  } • {session.completedExercises.length} exercises
                </Text>
              </View>
              <TouchableOpacity style={styles.workoutAction}>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </Animated.View>
          ))
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  userName: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.primary,
    marginTop: 2,
  },
  date: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileButton: {
    padding: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: 160,
    marginBottom: 12,
    borderLeftWidth: 4,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 8,
    textAlign: 'center',
  },
  recentContainer: {
    paddingHorizontal: 20,
    marginTop: 30,
    paddingBottom: 30,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    marginRight: 4,
  },
  emptyRecentContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyRecentText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: 12,
  },
  emptyRecentSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  workoutCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  workoutDetails: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  workoutAction: {
    padding: 8,
  },
});