import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { StatusBadge, BadgeStatus } from '../../components/ui/StatusBadge';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { apiClient } from '../../api/client';
import { useChildStore } from '../../store/childStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Events'>;

export default function EventsScreen({ route }: Props) {
  const selectedChild = useChildStore(state => state.selectedChild);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (selectedChild) {
      fetchEvents();
    }
  }, [selectedChild]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/events?status=published');
      if (response.data && response.data.events) {
        const allEvents = response.data.events;

        // Filter events for this child's class, or global events (no classIds specified)
        const childEvents = allEvents.filter((e: any) => {
          if (!e.classIds || e.classIds.length === 0) return true; // Global event
          return e.classIds.includes(selectedChild?.classId);
        });

        const mapped = childEvents.map((e: any, index: number) => {
          // Attempt to format date string to DD MMM YYYY if it's an ISO string
          let dateStr = e.date || '';
          if (dateStr.includes('T')) {
            const d = new Date(dateStr);
            dateStr = `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`;
          }

          let typeColor: BadgeStatus = 'info';
          if (e.type === 'Holiday') typeColor = 'error';
          if (e.type === 'Academic') typeColor = 'success';
          if (e.type === 'General') typeColor = 'warning';

          return {
            id: e._id || index.toString(),
            title: e.title || 'Event',
            date: dateStr,
            time: e.time || 'All Day',
            venue: e.venue || '-',
            type: e.type || 'General',
            typeColor
          };
        });

        setEvents(mapped);
      }
    } catch (e) {
      console.error('Failed to fetch events', e);
    } finally {
      setLoading(false);
    }
  };
  const renderItem = ({ item }: { item: typeof events[0] }) => (
    <View style={styles.card}>
      <View style={styles.dateBlock}>
        <Typography variant="h3" weight="bold" color={Colors.primary}>{item.date.split(' ')[0]}</Typography>
        <Typography variant="caption" weight="medium" color={Colors.textSecondary}>
          {item.date.split(' ').slice(1).join(' ')}
        </Typography>
      </View>
      <View style={styles.contentBlock}>
        <View style={styles.titleRow}>
          <Typography variant="h4" weight="bold" color={Colors.textPrimary} style={{ flex: 1, marginRight: 8 }}>
            {item.title}
          </Typography>
          <StatusBadge label={item.type} status={item.typeColor} style={styles.badge} />
        </View>
        <View style={styles.infoRow}>
          <Clock size={16} color={Colors.textSecondary} style={styles.icon} />
          <Typography variant="caption" color={Colors.textSecondary}>{item.time}</Typography>
        </View>
        <View style={styles.infoRow}>
          <MapPin size={16} color={Colors.textSecondary} style={styles.icon} />
          <Typography variant="caption" color={Colors.textSecondary}>{item.venue}</Typography>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Events Calendar" showBack />

      <FlatList
        data={events}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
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
  dateBlock: {
    width: 80,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  contentBlock: {
    flex: 1,
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    marginRight: 8,
  }
});
