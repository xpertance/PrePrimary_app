import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bus, MapPin, Phone, User as UserIcon } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useChildStore } from '../../store/childStore';
import { apiClient } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'Transport'>;

export default function TransportScreen({ route }: Props) {
  const selectedChild = useChildStore(state => state.selectedChild);
  const [transportData, setTransportData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (selectedChild) {
      fetchTransport();
    }
  }, [selectedChild]);

  const fetchTransport = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/transport?status=active');
      const allRoutes = response.data.routes || response.data || [];

      // Find the route that has this child
      const childRoute = allRoutes.find((r: any) =>
        r.students && r.students.includes(selectedChild?._id)
      );

      if (childRoute) {
        setTransportData({
          routeName: childRoute.name || childRoute.routeName || 'Assigned Route',
          vehicleNo: childRoute.vehicleNo || '-',
          vehicleType: childRoute.vehicleType || 'School Bus',
          driverName: childRoute.driverId?.name || 'Driver assigned soon',
          driverPhone: childRoute.driverId?.phone || '',
          childStop: childRoute.childStop || '',
          stops: childRoute.stops || []
        });
      } else {
        setTransportData(null);
      }
    } catch (e) {
      console.error('Failed to fetch transport', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCallDriver = () => {
    if (transportData?.driverPhone) {
      Linking.openURL(`tel:${transportData.driverPhone}`);
    }
  };

  if (!transportData) {
    return (
      <View style={styles.container}>
        <AppHeader title="Transport Details" showBack />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Typography variant="body" color={Colors.textSecondary} align="center">
            No active transport route assigned for {selectedChild?.name}.
          </Typography>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Transport Details" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Vehicle Info Card */}
        <View style={styles.card}>
          <View style={styles.vehicleHeader}>
            <View style={styles.busIconContainer}>
              <Bus size={32} color={Colors.primary} />
            </View>
            <View style={styles.vehicleHeaderText}>
              <Typography variant="h3" weight="bold" color={Colors.textPrimary}>{transportData.routeName}</Typography>
              <Typography variant="body" color={Colors.textSecondary}>{transportData.vehicleType}</Typography>
            </View>
          </View>

          <View style={styles.plateContainer}>
            <Typography variant="h4" weight="bold" color={Colors.textPrimary} style={styles.plateText}>
              {transportData.vehicleNo}
            </Typography>
          </View>
        </View>

        {/* Driver Info Card */}
        <View style={styles.card}>
          <View style={styles.driverRow}>
            <View style={styles.driverAvatar}>
              <UserIcon size={24} color={Colors.white} />
            </View>
            <View style={styles.driverInfoText}>
              <Typography variant="caption" color={Colors.textSecondary}>Driver Assigned</Typography>
              <Typography variant="h4" weight="bold" color={Colors.textPrimary}>{transportData.driverName}</Typography>
            </View>
            <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
              <Phone size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Route Timeline */}
        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>
          Route & Stops
        </Typography>

        <View style={styles.timelineCard}>
          {transportData.stops.map((stop: any, index: number) => (
            <View key={stop.id} style={styles.timelineRow}>
              {/* Timeline Graphic */}
              <View style={styles.timelineGraphic}>
                <View style={[
                  styles.timelineDot,
                  stop.isPassed ? styles.timelineDotPassed : null,
                  stop.isChildStop ? styles.timelineDotTarget : null
                ]} />
                {index !== transportData.stops.length - 1 && (
                  <View style={[
                    styles.timelineLine,
                    stop.isPassed ? styles.timelineLinePassed : null
                  ]} />
                )}
              </View>

              {/* Stop Info */}
              <View style={[styles.stopInfo, stop.isChildStop ? styles.targetStopInfo : null]}>
                <View style={styles.stopTextRow}>
                  <Typography
                    variant="body"
                    weight={stop.isChildStop ? 'bold' : 'medium'}
                    color={stop.isPassed ? Colors.textSecondary : Colors.textPrimary}
                  >
                    {stop.name}
                  </Typography>
                  <Typography variant="caption" color={Colors.textSecondary}>
                    {stop.time}
                  </Typography>
                </View>
                {stop.isChildStop && (
                  <View style={styles.dropOffBadge}>
                    <MapPin size={12} color={Colors.white} style={{ marginRight: 4 }} />
                    <Typography variant="label" weight="medium" color={Colors.white}>
                      Drop-off Point
                    </Typography>
                  </View>
                )}
              </View>
            </View>
          ))}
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
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  busIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  vehicleHeaderText: {
    flex: 1,
  },
  plateContainer: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  plateText: {
    letterSpacing: 2,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  driverInfoText: {
    flex: 1,
  },
  callButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 16,
    color: Colors.textPrimary,
  },
  timelineCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  timelineRow: {
    flexDirection: 'row',
  },
  timelineGraphic: {
    width: 30,
    alignItems: 'center',
    marginRight: 16,
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.border,
    zIndex: 2,
  },
  timelineDotPassed: {
    backgroundColor: Colors.secondary,
  },
  timelineDotTarget: {
    backgroundColor: Colors.primary,
    borderWidth: 4,
    borderColor: '#EEF2FF',
    width: 20,
    height: 20,
    borderRadius: 10,
    marginLeft: -2, // adjust for larger size
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.border,
    marginVertical: 4,
    minHeight: 40,
    zIndex: 1,
  },
  timelineLinePassed: {
    backgroundColor: Colors.secondary,
  },
  stopInfo: {
    flex: 1,
    paddingBottom: 24, // spacing between rows
  },
  targetStopInfo: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    marginTop: -8,
    marginBottom: 16,
  },
  stopTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dropOffBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  }
});
