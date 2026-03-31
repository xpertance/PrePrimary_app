import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, FlatList, Animated, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { CalendarCheck, CreditCard, Calendar, Truck, Bell, FileText, ChevronRight, ChevronLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Avatar } from '../../components/ui/Avatar';
import { StatsCard } from '../../components/ui/StatsCard';
import { QuickActionCard } from '../../components/ui/QuickActionCard';
import { Colors } from '../../constants/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import { useChildStore, Child } from '../../store/childStore';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { BottomTabParamList } from '../../navigation/BottomTabNavigator';
import { apiClient } from '../../api/client';

const { width } = Dimensions.get('window');

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore((state) => state.user);
  const insets = useSafeAreaInsets();

  const { children, selectedChild, fetchChildren, setSelectedChild } = useChildStore();
  const [refreshing, setRefreshing] = useState(false);

  // Dynamic dashboard states
  const [attendancePercent, setAttendancePercent] = useState('0%');
  const [feesDue, setFeesDue] = useState('0 Due');
  const [recentNotification, setRecentNotification] = useState<any>(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideYAnim = useRef(new Animated.Value(30)).current;
  const slideXAnim1 = useRef(new Animated.Value(30)).current;
  const slideXAnim2 = useRef(new Animated.Value(30)).current;
  const staggerAnim = useRef(new Animated.Value(0)).current;

  const fetchDashboardData = useCallback(async () => {
    if (!selectedChild?._id) return;
    try {
      const [attRes, feeRes, notifRes] = await Promise.all([
        apiClient.get(`/parent/attendance/${selectedChild._id}`),
        apiClient.get(`/parent/fees/${selectedChild._id}`),
        apiClient.get('/parent/notifications')
      ]);

      // Attendance
      const attendance = attRes.data.attendance || [];
      let presentCount = 0;
      attendance.forEach((r: any) => {
        if (r.status?.toLowerCase() !== 'absent') presentCount++;
      });
      const percent = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 0;
      setAttendancePercent(`${percent}%`);

      // Fees
      const fetchedFees = feeRes.data.fees || [];
      const dueCount = fetchedFees.filter((f: any) => f.status === 'due' || f.status === 'partial').length;
      setFeesDue(`${dueCount} Due`);

      // Notifications
      const notifications = notifRes.data.notifications || notifRes.data || [];
      if (Array.isArray(notifications) && notifications.length > 0) {
        setRecentNotification(notifications[0]);
      } else {
        setRecentNotification(null);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  }, [selectedChild]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchChildren();
    await fetchDashboardData();
    setRefreshing(false);
  }, [fetchChildren, fetchDashboardData]);

  useEffect(() => {
    fetchChildren();

    // Trigger Entrance Animations
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideYAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      Animated.stagger(150, [
        Animated.spring(slideXAnim1, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
        Animated.spring(slideXAnim2, { toValue: 0, tension: 50, friction: 7, useNativeDriver: true }),
        Animated.timing(staggerAnim, { toValue: 1, duration: 400, useNativeDriver: true })
      ])
    ]).start();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchDashboardData();
    }
  }, [selectedChild, fetchDashboardData]);

  const renderChildPill = ({ item }: { item: Child }) => {
    const isSelected = selectedChild?._id === item._id;
    return (
      <TouchableOpacity
        style={[styles.childPill, isSelected && styles.childPillSelected]}
        onPress={() => setSelectedChild(item)}
        activeOpacity={0.8}
      >
        <Avatar name={item.name} size={28} style={styles.childPillAvatar} />
        <Typography
          variant="caption"
          weight={isSelected ? 'bold' : 'medium'}
          color={isSelected ? Colors.white : Colors.textPrimary}
        >
          {item.name.split(' ')[0]}
        </Typography>
      </TouchableOpacity>
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning,';
    if (hour < 17) return 'Good Afternoon,';
    return 'Good Evening,';
  };

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <View style={[styles.headerContainer, { paddingTop: insets.top + 20 }]}>
        <LinearGradient
          colors={[Colors.primary, '#4338CA']} // slightly darker indigo
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        {/* Abstract shapes for depth */}
        <View style={styles.headerShape1} />
        <View style={styles.headerShape2} />

        <View style={styles.headerContent}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>

            <View>
              <Typography variant="caption" color={Colors.white} style={styles.greeting}>
                {getGreeting()}
              </Typography>
              <Typography variant="h2" weight="bold" color={Colors.white}>
                {user?.name || 'Parent'}
              </Typography>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.avatarContainer}
            activeOpacity={0.9}
          >
            <Avatar name={user?.name || 'Parent'} size={48} />
          </TouchableOpacity>
        </View>

        {/* Child Selector */}
        {children.length > 1 && (
          <View style={styles.childSelectorContainer}>
            <FlatList
              data={children}
              keyExtractor={(item) => item._id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={renderChildPill}
              contentContainerStyle={styles.childListContent}
            />
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
      >
        {/* Stats Row */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideYAnim }] }}>
          <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
            Overview
          </Typography>
          <View style={styles.statsRow}>
            <Animated.View style={{ flex: 1, transform: [{ translateX: slideXAnim1 }] }}>
              <StatsCard
                icon={<CalendarCheck color={Colors.secondary} size={28} />}
                value={attendancePercent}
                label="Attendance"
                color={Colors.secondary}
                style={styles.statsCardLeft}
              />
            </Animated.View>
            <View style={{ width: 16 }} />
            <Animated.View style={{ flex: 1, transform: [{ translateX: slideXAnim2 }] }}>
              <StatsCard
                icon={<FileText color={Colors.warning} size={28} />}
                value={feesDue}
                label="Fees"
                color={Colors.warning}
                style={styles.statsCardRight}
              />
            </Animated.View>
          </View>
        </Animated.View>

        {/* Quick Actions (2x2 Grid) */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideYAnim }] }}>
          <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
            Quick Actions
          </Typography>
          <View style={styles.actionGrid}>
            <View style={styles.actionRow}>
              <Animated.View style={{ flex: 1, transform: [{ scale: fadeAnim }] }}>
                <QuickActionCard
                  icon={<CalendarCheck color={Colors.primary} size={26} />}
                  label="Attendance"
                  onPress={() => selectedChild && navigation.navigate('Attendance', { childId: selectedChild._id })}
                />
              </Animated.View>
              <View style={{ width: 16 }} />
              <Animated.View style={{ flex: 1, transform: [{ scale: fadeAnim }] }}>
                <QuickActionCard
                  icon={<CreditCard color={Colors.primary} size={26} />}
                  label="Fees"
                  onPress={() => navigation.navigate('Fees')}
                />
              </Animated.View>
            </View>
            <View style={styles.actionRow}>
              <Animated.View style={{ flex: 1, transform: [{ scale: fadeAnim }] }}>
                <QuickActionCard
                  icon={<Calendar color={Colors.primary} size={26} />}
                  label="Timetable"
                  onPress={() => selectedChild && navigation.navigate('Timetable', { classId: selectedChild.classId })}
                />
              </Animated.View>
              <View style={{ width: 16 }} />
              <Animated.View style={{ flex: 1, transform: [{ scale: fadeAnim }] }}>
                <QuickActionCard
                  icon={<Truck color={Colors.primary} size={26} />}
                  label="Transport"
                  onPress={() => selectedChild && navigation.navigate('Transport', { childId: selectedChild._id })}
                />
              </Animated.View>
            </View>
          </View>
        </Animated.View>

        {/* Recent Notifications */}
        {recentNotification ? (
          <Animated.View style={{ opacity: staggerAnim, marginTop: 8 }}>
            <View style={styles.notificationHeader}>
              <Typography variant="h4" weight="bold">Recent Updates</Typography>
              <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.viewAllBtn}>
                <Typography variant="caption" weight="bold" color={Colors.primary}>View All</Typography>
                <ChevronRight color={Colors.primary} size={14} style={{ marginLeft: 2 }} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.notificationCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Notifications')}
            >
              <View style={[styles.notificationIcon, { backgroundColor: '#FEF3C7' }]}>
                <Bell color={Colors.warning} size={20} />
              </View>
              <View style={styles.notificationContent}>
                <Typography variant="body" weight="bold" color={Colors.textPrimary} style={{ marginBottom: 4 }}>
                  {recentNotification.title || 'Notification'}
                </Typography>
                <Typography variant="caption" color={Colors.textSecondary} numberOfLines={1}>
                  {recentNotification.message || ''}
                </Typography>
              </View>
              <Typography variant="label" color={Colors.textSecondary}>
                {recentNotification.createdAt ? recentNotification.createdAt.substring(0, 10) : 'Today'}
              </Typography>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: staggerAnim, marginTop: 8 }}>
            <View style={styles.notificationHeader}>
              <Typography variant="h4" weight="bold">Recent Updates</Typography>
            </View>
            <View style={{ alignItems: 'center', marginVertical: 16 }}>
              <Typography variant="caption" color={Colors.textSecondary}>No recent updates.</Typography>
            </View>
          </Animated.View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  headerShape1: {
    position: 'absolute',
    top: -50,
    right: -20,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerShape2: {
    position: 'absolute',
    bottom: -60,
    left: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  avatarContainer: {
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 30,
    padding: 2,
  },
  greeting: {
    opacity: 0.8,
    marginBottom: 4,
  },
  childSelectorContainer: {
    marginTop: 20,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  childListContent: {
    paddingHorizontal: 20,
  },
  childPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  childPillSelected: {
    backgroundColor: Colors.secondary,
  },
  childPillAvatar: {
    marginRight: 8,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  sectionTitle: {
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  statsCardLeft: {
    flex: 1,
  },
  statsCardRight: {
    flex: 1,
  },
  actionGrid: {
    marginBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(79, 70, 229, 0.05)',
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
});
