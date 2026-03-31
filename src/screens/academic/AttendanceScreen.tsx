import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Calendar } from 'react-native-calendars';
import { VictoryPie } from 'victory-native';
import { ChevronLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Typography } from '../../components/ui/Typography';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Attendance'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function AttendanceScreen({ route }: Props) {
  const selectedChild = useChildStore(state => state.selectedChild);
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const [markedDates, setMarkedDates] = useState<any>({});
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Animations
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

  useEffect(() => {
    if (selectedChild) {
      fetchAttendance();
    }
  }, [selectedChild, selectedMonth]);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/parent/attendance/${selectedChild?._id}`);
      const attendance = response.data.attendance || [];

      const newMarkedDates: any = {};
      let presentCounts = { Present: 0, Absent: 0, Late: 0, Excused: 0 };

      attendance.forEach((record: any) => {
        const dateStr = record.date.substring(0, 10);

        let color = '#10b981'; // Emerald for present/secondary
        const lowerStatus = record.status?.toLowerCase();
        if (lowerStatus === 'absent') { color = Colors.error; presentCounts.Absent++; }
        else if (lowerStatus === 'late') { color = Colors.warning; presentCounts.Late++; }
        else if (lowerStatus === 'excused') { color = Colors.border; presentCounts.Excused++; }
        else { presentCounts.Present++; }

        newMarkedDates[dateStr] = {
          selected: true,
          selectedColor: color,
          customStyles: {
            container: {
              backgroundColor: color,
              borderRadius: 8,
              elevation: 4,
              shadowColor: color,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.4,
              shadowRadius: 3,
            },
            text: {
              color: 'white',
              fontWeight: 'bold'
            }
          }
        };
      });

      setMarkedDates(newMarkedDates);

      const newChartData = [];
      if (presentCounts.Present > 0) newChartData.push({ x: 'Present', y: presentCounts.Present });
      if (presentCounts.Absent > 0) newChartData.push({ x: 'Absent', y: presentCounts.Absent });
      if (presentCounts.Late > 0) newChartData.push({ x: 'Late', y: presentCounts.Late });
      if (presentCounts.Excused > 0) newChartData.push({ x: 'Excused', y: presentCounts.Excused });

      setChartData(newChartData.length > 0 ? newChartData : [{ x: 'No Data', y: 1 }]);
    } catch (e) {
      console.error('Failed to fetch attendance', e);
    } finally {
      setLoading(false);
    }
  };

  const totalDays = chartData.reduce((acc, curr) => curr.x !== 'No Data' ? acc + curr.y : 0, 0);
  const presentDays = chartData.find(d => d.x === 'Present')?.y || 0;
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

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
        <Animated.View style={[styles.navBar, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <ChevronLeft color={Colors.white} size={28} />
          </TouchableOpacity>
          <Typography variant="h2" weight="bold" color={Colors.white} style={styles.navTitle}>
            Attendance
          </Typography>
          <View style={{ width: 40 }} />
        </Animated.View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: contentFade, transform: [{ translateY: contentSlide }] }}>

          {/* Calendar View */}
          <View style={styles.card}>
            <Calendar
              current={selectedMonth}
              onMonthChange={(month: any) => setSelectedMonth(month.dateString.substring(0, 7))}
              markedDates={markedDates}
              markingType={'custom'}
              theme={{
                backgroundColor: 'transparent',
                calendarBackground: 'transparent',
                textSectionTitleColor: Colors.textSecondary,
                selectedDayBackgroundColor: Colors.primary,
                selectedDayTextColor: Colors.white,
                todayTextColor: Colors.primary,
                dayTextColor: Colors.textPrimary,
                textDisabledColor: 'rgba(0,0,0,0.1)',
                arrowColor: Colors.primary,
                monthTextColor: Colors.textPrimary,
                indicatorColor: Colors.primary,
                textDayFontFamily: 'System',
                textMonthFontFamily: 'System',
                textDayHeaderFontFamily: 'System',
                textDayFontWeight: '500',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '600',
                textDayFontSize: 16,
                textMonthFontSize: 20,
                textDayHeaderFontSize: 14,
                'stylesheet.calendar.header': {
                  week: {
                    marginTop: 10,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingHorizontal: 8,
                    marginBottom: 10,
                  }
                }
              } as any}
            />

            {/* Legend inside the calendar card */}
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
                <Typography variant="caption" weight="medium" color={Colors.textSecondary}>Present</Typography>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                <Typography variant="caption" weight="medium" color={Colors.textSecondary}>Absent</Typography>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: Colors.warning }]} />
                <Typography variant="caption" weight="medium" color={Colors.textSecondary}>Late</Typography>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: Colors.border }]} />
                <Typography variant="caption" weight="medium" color={Colors.textSecondary}>Excused</Typography>
              </View>
            </View>
          </View>

          {/* Summary Chart */}
          <Typography variant="h3" weight="bold" style={styles.sectionTitle}>
            Monthly Summary
          </Typography>

          <View style={[styles.card, styles.chartCard]}>
            <VictoryPie
              data={chartData}
              width={320}
              height={280}
              innerRadius={80}
              colorScale={['#10b981', Colors.error, Colors.warning, Colors.border]}
              labels={({ datum }: { datum: any }) => datum.x !== 'No Data' ? `${datum.x}: ${datum.y}` : ''}
              style={{
                labels: {
                  fill: Colors.textPrimary,
                  fontSize: 14,
                  fontWeight: '600',
                  padding: 15
                }
              }}
              animate={{ duration: 1000, easing: 'circle' }}
            />
            <View style={styles.chartCenterText}>
              <Typography variant="h1" weight="bold" color={Colors.primary}>
                {attendancePercentage}%
              </Typography>
              <Typography variant="body" weight="medium" color={Colors.textSecondary}>
                Present
              </Typography>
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
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingBottom: 24,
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
    marginBottom: 8,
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
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 32,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  sectionTitle: {
    marginBottom: 20,
    color: Colors.textPrimary,
  },
  chartCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    paddingVertical: 20,
    position: 'relative',
  },
  chartCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    // Position it accurately relative to inner radius of pie chart
  }
});
