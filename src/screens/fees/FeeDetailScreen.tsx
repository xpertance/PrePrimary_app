import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckCircle2, Download, Receipt } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { StatusBadge, BadgeStatus } from '../../components/ui/StatusBadge';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';
import { generateReceipt } from '../../utils/receiptGenerator';

type Props = NativeStackScreenProps<RootStackParamList, 'FeeDetail'>;

interface FeeItem {
  name: string;
  amount: number;
}

interface FeeDetails {
  id: string;
  period: string;
  studentName: string;
  class: string;
  status: string;
  dueDate: string;
  totalAmount: number;
  amountPaid: number;
  fine: number;
  items: FeeItem[];
}

export default function FeeDetailScreen({ route, navigation }: Props) {
  const { transactionId } = route.params;
  const selectedChild = useChildStore(state => state.selectedChild);

  const [feeDetails, setFeeDetails] = useState<FeeDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    fetchFeeDetails();
  }, [transactionId]);

  const fetchFeeDetails = async () => {
    setLoading(true);
    try {
      // Trying to fetch the fee list first to find the specific fee
      // This is a safer bet if a direct detail endpoint isn't confirmed
      // because we already know the listing endpoint works.
      const response = await apiClient.get(`/parent/fees/${selectedChild?._id}`);
      if (response.data.success) {
        const fees = response.data.fees || [];
        const f = fees.find((item: any) => item._id === transactionId);

        if (f) {
          // If the fee object has a breakdown (components), we use it.
          // In the backend schema for fees, components usually contain head and amount.
          const components = f.components || [];
          const mappedItems = components.map((c: any) => ({
            name: c.name || (c.feeHeadId && typeof c.feeHeadId === 'object' ? c.feeHeadId.name : 'Fee Component'),
            amount: c.amount || 0
          }));

          setFeeDetails({
            id: f._id,
            period: f.period || 'Fee Period',
            studentName: selectedChild?.name || 'Student',
            class: selectedChild?.className || 'Class',
            status: f.status || 'due',
            dueDate: f.dueDate ? f.dueDate.substring(0, 10) : '-',
            totalAmount: f.amountDue || 0,
            amountPaid: f.amountPaid || 0,
            fine: f.fine || 0,
            items: mappedItems.length > 0 ? mappedItems : [{ name: 'Total Fee', amount: f.amountDue || 0 }]
          });
        }
      }
    } catch (e) {
      console.error('Failed to fetch fee details', e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'paid': return { label: 'Paid', color: 'success' as BadgeStatus };
      case 'partial': return { label: 'Partial', color: 'warning' as BadgeStatus };
      case 'due': default: return { label: 'Due', color: 'error' as BadgeStatus };
    }
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}.00`;

  const handleDownloadReceipt = async () => {
    if (!feeDetails) return;
    try {
      setDownloadLoading(true);
      await generateReceipt(feeDetails);
    } catch (error) {
      console.error('Error generating receipt:', error);
    } finally {
      setDownloadLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Fee Details" showBack />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Typography variant="body" color={Colors.textSecondary} style={{ marginTop: 12 }}>
            Fetching details...
          </Typography>
        </View>
      </View>
    );
  }

  if (!feeDetails) {
    return (
      <View style={styles.container}>
        <AppHeader title="Fee Details" showBack />
        <View style={styles.loadingContainer}>
          <Typography variant="body" color={Colors.textSecondary}>
            Fee details not found.
          </Typography>
        </View>
      </View>
    );
  }

  const { label, color } = getStatusConfig(feeDetails.status);
  const totalPayable = feeDetails.totalAmount - feeDetails.amountPaid + feeDetails.fine;
  const isDue = feeDetails.status === 'due' || feeDetails.status === 'partial';

  return (
    <View style={styles.container}>
      <AppHeader title="Fee Details" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.headerRow}>
            <View style={styles.iconContainer}>
              <Receipt size={24} color={Colors.primary} />
            </View>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Typography variant="h4" weight="bold" color={Colors.textPrimary}>{feeDetails.period}</Typography>
              <Typography variant="caption" color={Colors.textSecondary}>{feeDetails.studentName} • {feeDetails.class}</Typography>
            </View>
            <StatusBadge label={label} status={color} />
          </View>

          <View style={styles.amountRow}>
            <View>
              <Typography variant="caption" color={Colors.textSecondary}>Total Amount</Typography>
              <Typography variant="h2" weight="bold" color={Colors.textPrimary}>{formatCurrency(feeDetails.totalAmount)}</Typography>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Typography variant="caption" color={Colors.textSecondary}>Due Date</Typography>
              <Typography variant="body" weight="medium" color={isDue ? Colors.error : Colors.textPrimary}>{feeDetails.dueDate}</Typography>
            </View>
          </View>
        </View>

        {/* Breakdown Card */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Fee Breakdown
        </Typography>
        <View style={styles.detailCard}>
          {feeDetails.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Typography variant="body" color={Colors.textPrimary}>{item.name}</Typography>
              <Typography variant="body" weight="medium" color={Colors.textPrimary}>{formatCurrency(item.amount)}</Typography>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <Typography variant="body" weight="medium" color={Colors.textPrimary}>Subtotal</Typography>
            <Typography variant="body" weight="medium" color={Colors.textPrimary}>{formatCurrency(feeDetails.totalAmount)}</Typography>
          </View>

          {feeDetails.fine > 0 && (
            <View style={styles.itemRow}>
              <Typography variant="body" weight="medium" color={Colors.error}>Late Fine</Typography>
              <Typography variant="body" weight="medium" color={Colors.error}>+ {formatCurrency(feeDetails.fine)}</Typography>
            </View>
          )}

          {feeDetails.amountPaid > 0 && (
            <View style={styles.itemRow}>
              <Typography variant="body" weight="medium" color={Colors.secondary}>Amount Paid</Typography>
              <Typography variant="body" weight="medium" color={Colors.secondary}>- {formatCurrency(feeDetails.amountPaid)}</Typography>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <Typography variant="h3" weight="bold" color={Colors.primary}>Total Payable</Typography>
            <Typography variant="h3" weight="bold" color={Colors.primary}>{formatCurrency(totalPayable)}</Typography>
          </View>
        </View>

        {/* Action / Payment History */}
        {isDue ? (
          <Button
            title={`Pay ${formatCurrency(totalPayable)} Securely`}
            onPress={() => navigation.navigate('PayFee', { transactionId })}
            size="large"
            icon={<CheckCircle2 size={20} color={Colors.white} />}
            style={styles.actionBtn}
          />
        ) : (
          <View style={styles.paidContainer}>
            <CheckCircle2 size={32} color={Colors.secondary} style={{ marginBottom: 8 }} />
            <Typography variant="h3" weight="bold" color={Colors.secondary}>Fully Paid</Typography>
            <Typography variant="caption" color={Colors.textSecondary} align="center" style={{ marginTop: 4 }}>
              Your transaction was successful. Thank you for your payment.
            </Typography>
            <Button
              title="Download Receipt"
              variant="outline"
              icon={<Download size={18} color={Colors.primary} />}
              onPress={handleDownloadReceipt}
              loading={downloadLoading}
              style={styles.receiptBtn}
            />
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderTopWidth: 4,
    borderTopColor: Colors.primary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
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
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 16,
  },
  sectionTitle: {
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  detailCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  actionBtn: {
    marginBottom: 24,
  },
  paidContainer: {
    alignItems: 'center',
    backgroundColor: '#F0FDF4', // green-50
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0', // green-200
  },
  receiptBtn: {
    marginTop: 16,
    width: '100%',
  }
});



