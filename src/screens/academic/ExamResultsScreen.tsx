import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronDown, ChevronUp, Award } from 'lucide-react-native';
import { VictoryLine, VictoryChart, VictoryAxis, VictoryScatter, VictoryTheme } from 'victory-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';

type Props = NativeStackScreenProps<RootStackParamList, 'ExamResults'>;

export default function ExamResultsScreen({ route }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const selectedChild = useChildStore(state => state.selectedChild);
  const [exams, setExams] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (selectedChild) {
      fetchAssessments();
    }
  }, [selectedChild]);

  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/parent/assessments/${selectedChild?._id}`);
      const assessments = response.data.assessments || [];

      const formattedExams = assessments.map((a: any, index: number) => {
        const percentage = a.maxScore ? Math.round((a.score / a.maxScore) * 100) : 0;
        let grade = 'C';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B+';
        else if (percentage >= 60) grade = 'B';

        return {
          id: a._id || index.toString(),
          name: a.title || 'Assessment',
          date: a.date ? a.date.substring(0, 10) : '-',
          totalMarks: a.maxScore || 100,
          obtainedMarks: a.score || 0,
          grade,
          remarks: a.remarks || 'Keep up the good work!',
          percentage,
          subjects: a.subjects || [] // Keep if backend adds subjects later
        };
      });

      setExams(formattedExams);

      const chartData = formattedExams.map((e: any) => ({
        exam: e.name.substring(0, 5), // short name for x-axis
        value: e.percentage
      }));
      setPerformanceData(chartData.length > 0 ? chartData : [{ exam: '-', value: 0 }]);

    } catch (e) {
      console.error('Failed to fetch assessments', e);
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    if (grade.includes('A')) return 'success';
    if (grade.includes('B')) return 'info';
    if (grade.includes('C')) return 'warning';
    return 'error';
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Exam Results" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Performance Chart */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Performance Trend
        </Typography>
        <View style={[styles.card, styles.chartCard]}>
          <VictoryChart height={220} width={320} theme={VictoryTheme.material} domainPadding={{ x: 20, y: [0, 20] }}>
            <VictoryAxis
              tickValues={performanceData.map(d => d.exam)}
              style={{
                tickLabels: { fontSize: 12, fill: Colors.textSecondary },
                grid: { stroke: 'transparent' },
                axis: { stroke: Colors.border }
              }}
            />
            <VictoryAxis
              dependentAxis
              tickFormat={(x: any) => `${x}%`}
              style={{
                tickLabels: { fontSize: 12, fill: Colors.textSecondary },
                grid: { stroke: Colors.border, strokeDasharray: '4, 4' },
                axis: { stroke: 'transparent' }
              }}
              domain={[0, 100]}
            />
            <VictoryLine
              data={performanceData}
              x="exam"
              y="value"
              style={{
                data: { stroke: Colors.primary, strokeWidth: 3 }
              }}
              animate={{ duration: 1000, onLoad: { duration: 1000 } }}
            />
            <VictoryScatter
              data={performanceData}
              x="exam"
              y="value"
              size={5}
              style={{ data: { fill: Colors.white, stroke: Colors.primary, strokeWidth: 2 } }}
            />
          </VictoryChart>
        </View>

        {/* Exams List */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Assessment Reports
        </Typography>

        {exams.map((exam) => {
          const isExpanded = expandedId === exam.id;
          return (
            <View key={exam.id} style={styles.card}>
              <TouchableOpacity
                style={styles.cardHeader}
                activeOpacity={0.7}
                onPress={() => toggleExpand(exam.id)}
              >
                <View style={styles.iconContainer}>
                  <Award size={24} color={Colors.primary} />
                </View>
                <View style={styles.cardTitleContainer}>
                  <Typography variant="h4" weight="bold" color={Colors.textPrimary}>
                    {exam.name}
                  </Typography>
                  <Typography variant="caption" color={Colors.textSecondary}>
                    {exam.date} • {exam.obtainedMarks}/{exam.totalMarks} Marks
                  </Typography>
                </View>
                <View style={styles.gradeBadgeContainer}>
                  <StatusBadge label={exam.grade} status={getGradeColor(exam.grade)} />
                  {isExpanded ? (
                    <ChevronUp size={20} color={Colors.textSecondary} style={{ marginLeft: 8 }} />
                  ) : (
                    <ChevronDown size={20} color={Colors.textSecondary} style={{ marginLeft: 8 }} />
                  )}
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  <Typography variant="body" color={Colors.textPrimary} style={styles.remarks}>
                    "{exam.remarks}"
                  </Typography>

                  <View style={styles.subjectListHeader}>
                    <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={{ flex: 2 }}>Subject</Typography>
                    <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={{ flex: 1, textAlign: 'center' }}>Marks</Typography>
                    <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={{ flex: 1, textAlign: 'right' }}>Grade</Typography>
                  </View>

                  {exam.subjects.map((subj: any, index: number) => (
                    <View key={index} style={styles.subjectRow}>
                      <Typography variant="body" weight="medium" style={{ flex: 2 }}>
                        {subj.name}
                      </Typography>
                      <Typography variant="body" color={Colors.textSecondary} style={{ flex: 1, textAlign: 'center' }}>
                        {subj.marks}/{subj.max}
                      </Typography>
                      <Typography variant="body" weight="bold" color={Colors.primary} style={{ flex: 1, textAlign: 'right' }}>
                        {subj.grade}
                      </Typography>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionTitle: {
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  chartCard: {
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 32,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  gradeBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expandedContent: {
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  remarks: {
    fontStyle: 'italic',
    paddingVertical: 12,
  },
  subjectListHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 8,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  }
});
