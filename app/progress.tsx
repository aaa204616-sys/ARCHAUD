import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { commonStyles, colors } from '../styles/commonStyles';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface ProgressData {
  date: string;
  workouts: number;
  calories: number;
  duration: number; // in minutes
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

const weeklyData: ProgressData[] = [
  { date: 'Mon', workouts: 1, calories: 320, duration: 45 },
  { date: 'Tue', workouts: 0, calories: 0, duration: 0 },
  { date: 'Wed', workouts: 1, calories: 280, duration: 35 },
  { date: 'Thu', workouts: 1, calories: 420, duration: 60 },
  { date: 'Fri', workouts: 0, calories: 0, duration: 0 },
  { date: 'Sat', workouts: 1, calories: 380, duration: 50 },
  { date: 'Sun', workouts: 1, calories: 360, duration: 45 },
];

const achievements: Achievement[] = [
  {
    id: '1',
    title: 'First Workout',
    description: 'Complete your first workout',
    icon: 'trophy',
    unlocked: true,
  },
  {
    id: '2',
    title: 'Week Warrior',
    description: 'Complete 5 workouts in a week',
    icon: 'flame',
    unlocked: true,
  },
  {
    id: '3',
    title: 'Consistency King',
    description: 'Workout for 7 days straight',
    icon: 'ribbon',
    unlocked: false,
    progress: 5,
    target: 7,
  },
  {
    id: '4',
    title: 'Calorie Crusher',
    description: 'Burn 1000 calories in a week',
    icon: 'flash',
    unlocked: true,
  },
];

export default function ProgressScreen() {
  const [selectedTab, setSelectedTab] = useState<'week' | 'month' | 'year'>('week');

  const maxWorkouts = Math.max(...weeklyData.map(d => d.workouts));
  const maxCalories = Math.max(...weeklyData.map(d => d.calories));
  const totalWorkouts = weeklyData.reduce((sum, d) => sum + d.workouts, 0);
  const totalCalories = weeklyData.reduce((sum, d) => sum + d.calories, 0);
  const totalDuration = weeklyData.reduce((sum, d) => sum + d.duration, 0);

  const ProgressBar = ({ data, max, color }: { data: ProgressData; max: number; color: string }) => {
    const height = useSharedValue(0);
    const animatedStyle = useAnimatedStyle(() => ({
      height: height.value,
    }));

    React.useEffect(() => {
      height.value = withSpring((data.workouts / max) * 100);
    }, [data.workouts, max]);

    return (
      <View style={styles.barContainer}>
        <View style={styles.barBackground}>
          <Animated.View 
            style={[
              styles.barFill, 
              { backgroundColor: color },
              animatedStyle
            ]} 
          />
        </View>
        <Text style={styles.barLabel}>{data.date}</Text>
        <Text style={styles.barValue}>{data.workouts}</Text>
      </View>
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
        <Text style={styles.headerTitle}>Progress</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View entering={FadeInUp.delay(200)} style={styles.summarySection}>
          <Text style={styles.sectionTitle}>This Week Summary</Text>
          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <Ionicons name="fitness" size={32} color={colors.primary} />
              <Text style={styles.summaryValue}>{totalWorkouts}</Text>
              <Text style={styles.summaryLabel}>Workouts</Text>
            </View>
            <View style={styles.summaryCard}>
              <Ionicons name="flash" size={32} color={colors.accent} />
              <Text style={styles.summaryValue}>{totalCalories}</Text>
              <Text style={styles.summaryLabel}>Calories</Text>
            </View>
            <View style={styles.summaryCard}>
              <Ionicons name="time" size={32} color={colors.secondary} />
              <Text style={styles.summaryValue}>{Math.floor(totalDuration / 60)}h {totalDuration % 60}m</Text>
              <Text style={styles.summaryLabel}>Duration</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>Activity Chart</Text>
            <View style={styles.tabContainer}>
              {(['week', 'month', 'year'] as const).map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tab,
                    selectedTab === tab && styles.activeTab
                  ]}
                  onPress={() => setSelectedTab(tab)}
                >
                  <Text style={[
                    styles.tabText,
                    selectedTab === tab && styles.activeTabText
                  ]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.chart}>
            <View style={styles.chartBars}>
              {weeklyData.map((data, index) => (
                <ProgressBar 
                  key={data.date} 
                  data={data} 
                  max={maxWorkouts} 
                  color={colors.primary}
                />
              ))}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(600)} style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          {achievements.map((achievement, index) => (
            <Animated.View 
              key={achievement.id}
              entering={FadeInUp.delay(700 + index * 100)}
              style={[
                styles.achievementCard,
                achievement.unlocked && styles.unlockedAchievement
              ]}
            >
              <View style={styles.achievementIcon}>
                <Ionicons 
                  name={achievement.icon} 
                  size={32} 
                  color={achievement.unlocked ? colors.accent : colors.textSecondary} 
                />
              </View>
              <View style={styles.achievementInfo}>
                <Text style={[
                  styles.achievementTitle,
                  achievement.unlocked && styles.unlockedText
                ]}>
                  {achievement.title}
                </Text>
                <Text style={styles.achievementDescription}>
                  {achievement.description}
                </Text>
                {achievement.progress && achievement.target && (
                  <View style={styles.achievementProgress}>
                    <View style={styles.progressBarSmall}>
                      <View 
                        style={[
                          styles.progressFillSmall,
                          { width: `${(achievement.progress / achievement.target) * 100}%` }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {achievement.progress}/{achievement.target}
                    </Text>
                  </View>
                )}
              </View>
              {achievement.unlocked && (
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              )}
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(1000)} style={styles.streakSection}>
          <Text style={styles.sectionTitle}>Current Streak</Text>
          <View style={styles.streakCard}>
            <View style={styles.streakIcon}>
              <Ionicons name="flame" size={48} color={colors.accent} />
            </View>
            <View style={styles.streakInfo}>
              <Text style={styles.streakNumber}>7</Text>
              <Text style={styles.streakLabel}>Days</Text>
              <Text style={styles.streakMessage}>Keep it up! You&apos;re on fire! 🔥</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(1200)} style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Weekly Goals</Text>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>Workout 5 times this week</Text>
              <Text style={styles.goalProgress}>5/5 ✅</Text>
            </View>
            <View style={styles.goalBar}>
              <View style={[styles.goalFill, { width: '100%' }]} />
            </View>
          </View>
          <View style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalTitle}>Burn 1500 calories</Text>
              <Text style={styles.goalProgress}>{totalCalories}/1500</Text>
            </View>
            <View style={styles.goalBar}>
              <View style={[styles.goalFill, { width: `${Math.min((totalCalories / 1500) * 100, 100)}%` }]} />
            </View>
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
  shareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  summarySection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  chartSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundAlt,
    borderRadius: 8,
    padding: 2,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.background,
  },
  chart: {
    height: 200,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: '100%',
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barBackground: {
    width: 20,
    height: 120,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 10,
  },
  barLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
  },
  barValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: 4,
  },
  achievementsSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  achievementCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  unlockedAchievement: {
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  achievementIcon: {
    marginRight: 16,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  unlockedText: {
    color: colors.text,
  },
  achievementDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  achievementProgress: {
    marginTop: 8,
  },
  progressBarSmall: {
    height: 6,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFillSmall: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  streakSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  streakCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  streakIcon: {
    marginRight: 20,
  },
  streakInfo: {
    flex: 1,
  },
  streakNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
  },
  streakLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: -4,
  },
  streakMessage: {
    fontSize: 14,
    color: colors.accent,
    marginTop: 8,
    fontWeight: '500',
  },
  goalsSection: {
    padding: 20,
  },
  goalCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  goalProgress: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  goalBar: {
    height: 8,
    backgroundColor: colors.backgroundAlt,
    borderRadius: 4,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 4,
  },
});