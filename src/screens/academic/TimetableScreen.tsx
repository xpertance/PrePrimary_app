import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Clock, BookOpen, User, MapPin, ChevronLeft, Calendar as CalendarIcon } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Typography } from '../../components/ui/Typography';
import { CustomTabs } from '../../components/ui/CustomTabs';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Timetable'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DAYS = [
  { key: 'Monday', title: 'Mon' },
  { key: 'Tuesday', title: 'Tue' },
  { key: 'Wednesday', title: 'Wed' },
  { key: 'Thursday', title: 'Thu' },
  { key: 'Friday', title: 'Fri' },
  { key: 'Saturday', title: 'Sat' },
];

export default function TimetableScreen({ route }: Props) {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();

  const [activeDay, setActiveDay] = useState('Monday');
  const selectedChild = useChildStore(state => state.selectedChild);
  const [fullTimetable, setFullTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Parent animations
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(30)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(40)).current;

  // Run animations on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(headerSlide, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.timing(contentFade, { toValue: 1, duration: 700, delay: 150, useNativeDriver: true }),
      Animated.spring(contentSlide, { toValue: 0, tension: 50, friction: 8, delay: 150, useNativeDriver: true })
    ]).start();
  }, []);

  // Set initial selected day to current day if weekday
  useEffect(() => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    if (DAYS.find(d => d.key === today)) {
      setActiveDay(today);
    }
  }, []);

  useEffect(() => {
    if (selectedChild?.classId) {
      fetchTimetable();
    }
  }, [selectedChild]);

  // Re-animate content when changing days
  useEffect(() => {
    contentFade.setValue(0);
    contentSlide.setValue(20);
    Animated.parallel([
      Animated.timing(contentFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(contentSlide, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true })
    ]).start();
  }, [activeDay]);

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/parent/timetable/${selectedChild?.classId}`);
      if (response.data.success) {
        setFullTimetable(response.data.timetable || []);
      }
    } catch (e) {
      console.error('Failed to fetch timetable', e);
    } finally {
      setLoading(false);
    }
  };

  const getActiveDayPeriods = () => {
    const periods = fullTimetable.filter(t => t.day === activeDay);

    // Sort chronologically by startTime (e.g. "09:00", "10:45")
    periods.sort((a, b) => {
      const timeA = a.startTime || '00:00';
      const timeB = b.startTime || '00:00';
      return timeA.localeCompare(timeB);
    });

    return periods.map((p, index) => {
      // Mock logic for determining if period is "current"
      const now = new Date();
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')} `;

      const isToday = activeDay === new Date().toLocaleDateString('en-US', { weekday: 'long' });
      const isCurrent = isToday && p.startTime <= currentTimeStr && p.endTime >= currentTimeStr;

      return {
        id: p._id || index.toString(),
        time: `${p.startTime || ''} - ${p.endTime || ''} `,
        subject: p.subject || 'Unknown',
        teacher: p.teacherId?.name || '-',
        room: p.roomNumber || '-',
        isBreak: p.subject?.toLowerCase().includes('break') || p.subject?.toLowerCase().includes('lunch'),
        isCurrent
      };
    });
  };

  const timetableData = getActiveDayPeriods();

  const renderPeriodCard = (period: any, index: number) => {
    // Dynamic styling based on period type
    const isBreak = period.isBreak;
    const isCurrent = period.isCurrent;

    let accentColor = Colors.primary;
    if (isBreak) accentColor = Colors.warning;
    if (isCurrent) accentColor = '#10b981'; // Emerald

    return (
      <View key={period.id} style={styles.periodRow}>
        {/* Timeline Line */}
        <View style={styles.timelineContainer}>
          <View style={[
            styles.timelineDot,
            { borderColor: isCurrent ? accentColor : 'rgba(0,0,0,0.1)' },
            isCurrent && { backgroundColor: accentColor }
          ]} />
          {index !== timetableData.length - 1 && (
            <View style={[
              styles.timelineLine,
              isCurrent && { backgroundColor: accentColor }
            ]} />
          )}
        </View>

        {/* Card Content */}
        <View style={[styles.card, isCurrent && styles.activeCard]}>
          <View style={[styles.cardAccentLine, { backgroundColor: accentColor }]} />

          <View style={styles.cardContent}>
            <View style={styles.timeHeader}>
              <Clock size={16} color={isCurrent ? accentColor : Colors.textSecondary} />
              <Typography
                variant="caption"
                weight="bold" // Bolder time
                style={styles.timeText}
                color={isCurrent ? accentColor : Colors.textSecondary}
              >
                {period.time}
              </Typography>
              {isCurrent && (
                <View style={[styles.liveBadge, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                  <View style={[styles.liveDot, { backgroundColor: accentColor }]} />
                  <Typography variant="label" weight="bold" color={accentColor}>NOW</Typography>
                </View>
              )}
            </View>

            <Typography
              variant="h3"
              weight="bold"
              color={Colors.textPrimary}
              style={styles.subjectText}
            >
              {period.subject}
            </Typography>

            {!isBreak && (
              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <View style={styles.detailIconBg}>
                    <User size={14} color={Colors.primary} />
                  </View>
                  <Typography variant="caption" weight="medium" color={Colors.textSecondary} style={styles.detailText}>
                    {period.teacher}
                  </Typography>
                </View>
                <View style={styles.detailItem}>
                  <View style={styles.detailIconBg}>
                    <MapPin size={14} color={Colors.primary} />
                  </View>
                  <Typography variant="caption" weight="medium" color={Colors.textSecondary} style={styles.detailText}>
                    Room {period.room}
                  </Typography>
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Premium Gradient Header */}
      <View style={[styles.headerContainer, { paddingTop: insets.top + 10 }]}>
        <LinearGradient
          colors={[Colors.primary, '#4338CA']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.headerShape1} />
        <View style={styles.headerShape2} />

        {/* Custom Nav Bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <ChevronLeft color={Colors.white} size={28} />
          </TouchableOpacity>
          <Typography variant="h2" weight="bold" color={Colors.white} style={styles.navTitle}>
            Class Schedule
          </Typography>
          <View style={{ width: 40 }} />
        </View>

        <View>
          <CustomTabs tabs={DAYS} activeTab={activeDay} onTabChange={setActiveDay} useWhiteText />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>
          {loading ? (
            <View style={styles.emptyContainer}>
              <Typography variant="body" color={Colors.textSecondary}>Loading timetable...</Typography>
            </View>
          ) : timetableData.length > 0 ? (
            timetableData.map((period, index) => renderPeriodCard(period, index))
          ) : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBg}>
                <CalendarIcon size={32} color={Colors.primary} />
              </View>
              <Typography variant="h4" weight="bold" color={Colors.textPrimary} style={{ marginTop: 16 }}>
                Free Day!
              </Typography>
              <Typography variant="body" color={Colors.textSecondary} style={{ textAlign: 'center', marginTop: 8 }}>
                No classes scheduled for {activeDay}. Enjoy the break.
              </Typography>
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
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingBottom: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 10,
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
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  navTitle: {
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    padding: 24,
    paddingTop: 32,
    paddingBottom: 60,
  },
  periodRow: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  timelineContainer: {
    width: 30,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    backgroundColor: Colors.background,
    marginTop: 24, // Align with the time header
    zIndex: 2,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginTop: -4,
    marginBottom: -24, // extend to next item
    zIndex: 1,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 20,
    marginBottom: 20, // space out cards instead of row
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  activeCard: {
    shadowColor: '#10b981',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 6,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  cardAccentLine: {
    width: 6,
    height: '100%',
  },
  cardContent: {
    flex: 1,
    padding: 20,
    paddingVertical: 18,
  },
  timeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    marginLeft: 6,
    flex: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  subjectText: {
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    paddingTop: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  detailIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  detailText: {
    marginTop: 0,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 40,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  }
});
