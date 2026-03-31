import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Receipt, AlertCircle, TrendingUp, TrendingDown, ChevronLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { StatusBadge, BadgeStatus } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function FeesScreen() {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const selectedChild = useChildStore(state => state.selectedChild);

  const [fees, setFees] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalDue: 0, totalPaid: 0 });
  const [loading, setLoading] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideYAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideYAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true })
    ]).start();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchFees();
    }
  }, [selectedChild]);

  const fetchFees = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/parent/fees/${selectedChild?._id}`);
      if (response.data.success) {
        const fetchedFees = response.data.fees || [];
        const mappedFees = fetchedFees.map((f: any) => ({
          id: f._id,
          period: f.period || 'Fee Period',
          amount: f.amountDue || 0,
          paid: f.amountPaid || 0,
          status: f.status || 'due',
          dueDate: f.dueDate ? f.dueDate.substring(0, 10) : '-',
          fine: f.fine || 0
        }));
        setFees(mappedFees);
        setSummary({
          totalDue: response.data.totalDue || 0,
          totalPaid: response.data.totalPaid || 0
        });
      }
    } catch (e) {
      console.error('Failed to fetch fees', e);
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

  const renderItem = ({ item, index }: { item: typeof fees[0], index: number }) => {
    const { label, color } = getStatusConfig(item.status);
    const isDue = item.status === 'due' || item.status === 'partial';

    const itemFade = new Animated.Value(0);
    const itemSlide = new Animated.Value(30);

    Animated.parallel([
      Animated.timing(itemFade, { toValue: 1, duration: 500, delay: index * 100, useNativeDriver: true }),
      Animated.spring(itemSlide, { toValue: 0, tension: 50, friction: 8, delay: index * 100, useNativeDriver: true })
    ]).start();

    return (
      <Animated.View style={{ opacity: itemFade, transform: [{ translateY: itemSlide }] }}>
        <TouchableOpacity
          style={styles.feeCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('FeeDetail', { transactionId: item.id })}
        >
          <View style={[styles.cardAccentLine, isDue ? { backgroundColor: Colors.error } : { backgroundColor: Colors.secondary }]} />

          <View style={styles.cardHeader}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Typography variant="h3" weight="bold" color={Colors.textPrimary} style={{ marginBottom: 4 }}>
                {item.period}
              </Typography>
            </View>
            <StatusBadge label={label} status={color} />
          </View>

          <View style={styles.cardBody}>
            <View>
              <Typography variant="caption" color={Colors.textSecondary}>Total Amount</Typography>
              <Typography variant="h2" weight="bold" color={Colors.textPrimary}>{formatCurrency(item.amount)}</Typography>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Typography variant="caption" color={Colors.textSecondary}>Due Date</Typography>
              <Typography variant="body" weight="bold" color={isDue ? Colors.error : Colors.textPrimary}>
                {item.dueDate}
              </Typography>
            </View>
          </View>

          {item.fine > 0 && (
            <View style={styles.fineWarning}>
              <AlertCircle size={14} color={Colors.error} style={{ marginRight: 6 }} />
              <Typography variant="caption" color={Colors.error} weight="medium">
                Includes Late Fine: {formatCurrency(item.fine)}
              </Typography>
            </View>
          )}

          {isDue && (
            <Button
              title={`Pay ${formatCurrency(item.status === 'partial' ? item.amount - (item.paid || 0) + item.fine : item.amount + item.fine)} Now`}
              onPress={() => navigation.navigate('PayFee', { transactionId: item.id })}
              variant="primary"
              style={styles.payButton}
            />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderHeader = () => (
    <Animated.View style={[styles.summaryContainer, { opacity: fadeAnim, transform: [{ translateY: slideYAnim }] }]}>
      <View style={[styles.summaryBox, { backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.1)' }]}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
          <TrendingDown size={22} color={Colors.error} />
        </View>
        <Typography variant="caption" weight="medium" color={Colors.error} style={{ marginTop: 12, marginBottom: 4 }}>Total Due</Typography>
        <Typography variant="h2" weight="bold" color={Colors.error}>{formatCurrency(summary.totalDue)}</Typography>
      </View>
      <View style={{ width: 16 }} />
      <View style={[styles.summaryBox, { backgroundColor: '#D1FAE5', borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.1)' }]}>
        <View style={[styles.iconCircle, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
          <TrendingUp size={22} color={Colors.secondary} />
        </View>
        <Typography variant="caption" weight="medium" color={Colors.secondary} style={{ marginTop: 12, marginBottom: 4 }}>Total Paid</Typography>
        <Typography variant="h2" weight="bold" color={Colors.secondary}>{formatCurrency(summary.totalPaid)}</Typography>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* Premium Gradient Header */}
      <View style={[styles.headerContainer, { paddingTop: insets.top + 20 }]}>
        <LinearGradient
          colors={[Colors.primary, '#4338CA']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.headerShape1} />
        <View style={styles.headerShape2} />

        <Animated.View style={[styles.headerContent, { opacity: fadeAnim, transform: [{ translateY: slideYAnim }] }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {navigation.canGoBack() && (
              <TouchableOpacity 
                onPress={() => navigation.goBack()} 
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <ChevronLeft color={Colors.white} size={28} />
              </TouchableOpacity>
            )}
            <Typography variant="h2" weight="bold" color={Colors.white}>
              Fees & Payments
            </Typography>
          </View>
          <Typography variant="body" color="rgba(255,255,255,0.8)" style={{ marginTop: 4 }}>
            Manage invoices and transaction history
          </Typography>
        </Animated.View>
      </View>

      <FlatList
        data={fees}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 16,
  },
  headerShape1: {
    position: 'absolute',
    top: -40,
    right: -20,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerShape2: {
    position: 'absolute',
    bottom: -50,
    left: -30,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerContent: {
    paddingHorizontal: 24,
    marginTop: 8,
  },
  backButton: {
    marginRight: 10,
    marginLeft: -6,
    padding: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120, // Tab bar padding
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  summaryBox: {
    flex: 1,
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    overflow: 'hidden', // to keep accent line inside
  },
  cardAccentLine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingLeft: 4, // Space for accent line
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingLeft: 4,
  },
  fineWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
    marginLeft: 4,
  },
  payButton: {
    marginTop: 8,
    marginLeft: 4,
    borderRadius: 12,
  }
});
