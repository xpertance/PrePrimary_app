import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2, Circle, FileText, AlertCircle } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'AdmissionStatus'>;

export default function AdmissionStatusScreen({ route }: Props) {
  // Dummy Admission Data
  const admissionProcess = {
    currentStep: 3, // 1: Submitted, 2: Pending Review, 3: Approved, 4: Enrolled
    steps: [
      { id: 1, title: 'Application Submitted', date: '01 Oct 2023' },
      { id: 2, title: 'Document Verification', date: '05 Oct 2023', status: 'Completed' },
      { id: 3, title: 'Principal Approval', date: '10 Oct 2023', status: 'Approved' },
      { id: 4, title: 'Fee Payment & Enrollment', date: '-', status: 'Pending Payment' },
    ],
    documents: [
      { name: 'Birth Certificate', verified: true },
      { name: 'Previous School TC', verified: true },
      { name: 'Address Proof', verified: true },
      { name: 'Medical Certificate', verified: false },
    ],
    adminNote: 'Please submit the pending medical certificate within 15 days of admission.'
  };

  const renderStep = (step: any, isLast: boolean) => {
    const isCompleted = step.id < admissionProcess.currentStep;
    const isCurrent = step.id === admissionProcess.currentStep;
    const isPending = step.id > admissionProcess.currentStep;

    const iconColor = isCompleted ? Colors.secondary : (isCurrent ? Colors.primary : Colors.border);

    return (
      <View key={step.id} style={styles.stepContainer}>
        <View style={styles.stepIndicator}>
          {isCompleted ? (
            <CheckCircle2 size={24} color={iconColor} />
          ) : (
            <Circle size={24} color={iconColor} fill={isCurrent ? '#EEF2FF' : 'transparent'} />
          )}
          {!isLast && <View style={[styles.stepLine, { backgroundColor: isCompleted ? Colors.secondary : Colors.border }]} />}
        </View>

        <View style={styles.stepContent}>
          <Typography variant="h4" weight={isCurrent ? 'bold' : 'medium'} color={isPending ? Colors.textSecondary : Colors.textPrimary}>
            {step.title}
          </Typography>
          <View style={styles.stepMeta}>
            <Typography variant="caption" color={Colors.textSecondary}>{step.date}</Typography>
            {step.status && (
              <Typography variant="caption" weight="medium" color={isCurrent ? Colors.primary : Colors.textSecondary} style={{ marginLeft: 8 }}>
                • {step.status}
              </Typography>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Admission Status" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Progress Tracker */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Application Progress
        </Typography>
        <View style={styles.card}>
          {admissionProcess.steps.map((step, index) => renderStep(step, index === admissionProcess.steps.length - 1))}
        </View>

        {/* Documents Checklist */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Required Documents
        </Typography>
        <View style={styles.card}>
          {admissionProcess.documents.map((doc, index) => (
            <View key={index} style={[styles.docRow, index !== admissionProcess.documents.length - 1 && styles.docRowBorder]}>
              <View style={styles.docIcon}>
                <FileText size={20} color={doc.verified ? Colors.secondary : Colors.textSecondary} />
              </View>
              <Typography variant="body" weight="medium" color={Colors.textPrimary} style={{ flex: 1 }}>
                {doc.name}
              </Typography>
              {doc.verified ? (
                <View style={styles.verifiedBadge}>
                  <CheckCircle2 size={14} color={Colors.secondary} style={{ marginRight: 4 }} />
                  <Typography variant="label" weight="medium" color={Colors.secondary}>Verified</Typography>
                </View>
              ) : (
                <View style={styles.pendingBadge}>
                  <AlertCircle size={14} color={Colors.warning} style={{ marginRight: 4 }} />
                  <Typography variant="label" weight="medium" color={Colors.warning}>Pending</Typography>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Admin Note */}
        {admissionProcess.adminNote && (
          <View style={styles.noteCard}>
            <AlertCircle size={20} color={Colors.warning} style={{ marginRight: 12, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Typography variant="body" weight="bold" color={Colors.warning}>Admin Note</Typography>
              <Typography variant="caption" color={Colors.warning} style={{ marginTop: 4 }}>{admissionProcess.adminNote}</Typography>
            </View>
          </View>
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
    padding: 24,
    marginBottom: 24,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  stepContainer: {
    flexDirection: 'row',
  },
  stepIndicator: {
    alignItems: 'center',
    marginRight: 16,
  },
  stepLine: {
    width: 2,
    flex: 1,
    minHeight: 40,
    marginVertical: 4,
  },
  stepContent: {
    flex: 1,
    paddingBottom: 24,
  },
  stepMeta: {
    flexDirection: 'row',
    marginTop: 4,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  docRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  docIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  noteCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB', // amber-50
    borderWidth: 1,
    borderColor: '#FDE68A', // amber-200
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  }
});
