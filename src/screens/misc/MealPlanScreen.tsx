import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Utensils, Info } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { CustomTabs } from '../../components/ui/CustomTabs';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useChildStore } from '../../store/childStore';
import { apiClient } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'MealPlan'>;

const DAYS = [
  { key: 'Monday', title: 'Mon' },
  { key: 'Tuesday', title: 'Tue' },
  { key: 'Wednesday', title: 'Wed' },
  { key: 'Thursday', title: 'Thu' },
  { key: 'Friday', title: 'Fri' },
  { key: 'Saturday', title: 'Sat' },
];

export default function MealPlanScreen({ route }: Props) {
  const [activeDay, setActiveDay] = useState('Monday');
  const selectedChild = useChildStore(state => state.selectedChild);
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (selectedChild) {
      fetchMealPlan();
    }
  }, [selectedChild]);

  const fetchMealPlan = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/meal-plan');
      if (response.data && response.data.plans) {
        const plans = response.data.plans;
        // Filter plans by classId or global
        const childPlans = plans.filter((p: any) => {
          if (!p.classIds || p.classIds.length === 0) return true;
          return p.classIds.includes(selectedChild?.classId);
        });

        // Backend probably returns array of plans where each plan has a dayOfWeek and meals array
        setMealPlans(childPlans);
      }
    } catch (e) {
      console.error('Failed to fetch meal plan', e);
    } finally {
      setLoading(false);
    }
  };

  const childAllergies = selectedChild?.medicalInfo?.toLowerCase() || '';

  const getMealData = (day: string) => {
    const dayPlan = mealPlans.find(p => p.dayOfWeek === day);
    if (dayPlan && dayPlan.meals) {
      return dayPlan.meals.map((m: any, index: number) => ({
        id: m._id || index.toString(),
        type: m.type || 'Meal',
        time: m.time || '12:00 PM',
        items: m.items || 'Contact Office',
        allergens: m.allergens || [],
      }));
    }
    return []; // No meals found for this day
  };

  const currentMeals = getMealData(activeDay);

  const isAllergenWarning = (allergens: string[]) => {
    if (!childAllergies) return false;
    return allergens.some(a => childAllergies.includes(a.toLowerCase()));
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Weekly Meal Plan" showBack />

      <CustomTabs tabs={DAYS} activeTab={activeDay} onTabChange={setActiveDay} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {currentMeals.map((meal: any) => {
          const hasWarning = isAllergenWarning(meal.allergens);

          return (
            <View key={meal.id} style={[styles.card, hasWarning && styles.warningCard]}>
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Utensils size={24} color={Colors.primary} />
                </View>
                <View style={styles.titleContainer}>
                  <Typography variant="h4" weight="bold" color={Colors.textPrimary}>{meal.type}</Typography>
                  <Typography variant="caption" color={Colors.textSecondary}>{meal.time}</Typography>
                </View>
              </View>

              <View style={styles.contentContainer}>
                <Typography variant="body" color={Colors.textPrimary} style={styles.itemsText}>
                  {meal.items}
                </Typography>

                {meal.allergens.length > 0 && (
                  <View style={styles.allergensContainer}>
                    <Typography variant="label" weight="medium" color={Colors.textSecondary}>
                      Contains: {meal.allergens.join(', ')}
                    </Typography>
                  </View>
                )}

                {hasWarning && (
                  <View style={styles.warningAlert}>
                    <Info size={16} color={Colors.error} style={{ marginRight: 8 }} />
                    <Typography variant="caption" weight="medium" color={Colors.error} style={{ flex: 1 }}>
                      Warning: Matches your child's allergy profile! Custom meal will be provided.
                    </Typography>
                  </View>
                )}
              </View>
            </View>
          );
        })}

        <View style={styles.infoBox}>
          <Typography variant="caption" color={Colors.textSecondary} align="center">
            All meals are prepared fresh in our hygiene-certified kitchen. Special dietary requirements are automatically managed based on student medical records.
          </Typography>
        </View>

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
  warningCard: {
    borderColor: '#FCA5A5', // red-300
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: '#FAFAFA',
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
  titleContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  itemsText: {
    lineHeight: 24,
    marginBottom: 12,
  },
  allergensContainer: {
    backgroundColor: '#F3F4F6',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  warningAlert: {
    flexDirection: 'row',
    backgroundColor: '#FEE2E2', // red-100
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  infoBox: {
    marginTop: 16,
    paddingHorizontal: 16,
  }
});
