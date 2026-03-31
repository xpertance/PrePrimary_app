import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, Animated, Linking, TouchableOpacity } from 'react-native';
import { Mail, Phone, MapPin, Building2, Globe } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Colors } from '../../constants/colors';
import { apiClient } from '../../api/client';

interface SchoolSettings {
    schoolName: string;
    schoolPhone: string;
    schoolEmail: string;
    schoolAddress: string;
    principalName: string;
}

export default function ContactSchoolScreen() {
    const insets = useSafeAreaInsets();
    const [settings, setSettings] = useState<SchoolSettings | null>(null);
    const [loading, setLoading] = useState(true);

    const fadeAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get('/settings');
            if (res.data?.success && res.data?.settings) {
                setSettings(res.data.settings);
            }
        } catch (error) {
            console.error('Failed to fetch school settings', error);
        } finally {
            setLoading(false);
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true })
            ]).start();
        }
    };

    const handleCall = () => {
        if (settings?.schoolPhone) {
            Linking.openURL(`tel:${settings.schoolPhone}`);
        }
    };

    const handleEmail = () => {
        if (settings?.schoolEmail) {
            Linking.openURL(`mailto:${settings.schoolEmail}`);
        }
    };

    const handleMap = () => {
        if (settings?.schoolAddress) {
            // Basic fallback to google maps search
            const query = encodeURIComponent(settings.schoolAddress);
            Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
        }
    };

    const renderContactItem = (icon: React.ReactNode, title: string, value: string | undefined, color: string, onPress?: () => void) => {
        if (!value) return null;
        return (
            <TouchableOpacity
                style={styles.contactCard}
                activeOpacity={0.7}
                onPress={onPress}
                disabled={!onPress}
            >
                <View style={[styles.iconContainer, { backgroundColor: color }]}>
                    {icon}
                </View>
                <View style={styles.contactInfo}>
                    <Typography variant="caption" color={Colors.textSecondary} style={styles.contactLabel}>{title}</Typography>
                    <Typography variant="body" weight="bold" color={Colors.textPrimary}>{value}</Typography>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Background Gradient */}
            <View style={[styles.headerBg, { height: insets.top + 160 }]}>
                <LinearGradient
                    colors={[Colors.primary, '#4338CA']}
                    style={StyleSheet.absoluteFillObject}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />
                <View style={styles.headerShape1} />
                <View style={styles.headerShape2} />
            </View>

            <AppHeader title="Contact School" />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <Typography variant="body" color={Colors.textSecondary}>Loading school details...</Typography>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={[styles.scrollContent, { paddingTop: 24 }]}
                    showsVerticalScrollIndicator={false}
                >
                    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

                        <View style={styles.heroCard}>
                            <View style={styles.logoPlaceholder}>
                                <Building2 size={40} color={Colors.primary} />
                            </View>
                            <Typography variant="h2" weight="bold" align="center" style={styles.schoolName}>
                                {settings?.schoolName || 'Our School'}
                            </Typography>
                            {settings?.principalName && (
                                <Typography variant="caption" color={Colors.textSecondary} align="center">
                                    Principal: {settings.principalName}
                                </Typography>
                            )}
                        </View>

                        <Typography variant="h4" weight="bold" style={styles.sectionTitle}>Get in Touch</Typography>

                        {renderContactItem(
                            <Phone size={24} color="#10B981" />,
                            "Phone Number",
                            settings?.schoolPhone,
                            "rgba(16, 185, 129, 0.1)",
                            handleCall
                        )}

                        {renderContactItem(
                            <Mail size={24} color="#3B82F6" />,
                            "Email Address",
                            settings?.schoolEmail,
                            "rgba(59, 130, 246, 0.1)",
                            handleEmail
                        )}

                        {renderContactItem(
                            <Globe size={24} color="#8B5CF6" />,
                            "Website",
                            "www.xpertance.com", // Mock Website
                            "rgba(139, 92, 246, 0.1)"
                        )}

                        <Typography variant="h4" weight="bold" style={[styles.sectionTitle, { marginTop: 16 }]}>Location</Typography>

                        {renderContactItem(
                            <MapPin size={24} color="#EF4444" />,
                            "Address",
                            settings?.schoolAddress,
                            "rgba(239, 68, 68, 0.1)",
                            handleMap
                        )}

                    </Animated.View>
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    headerBg: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        borderBottomLeftRadius: 36,
        borderBottomRightRadius: 36,
        overflow: 'hidden',
    },
    headerShape1: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(255,255,255,0.08)',
        top: -100,
        right: -50,
    },
    headerShape2: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(255,255,255,0.05)',
        bottom: -50,
        left: -50,
    },
    scrollContent: {
        padding: 24,
        paddingBottom: 40,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    heroCard: {
        backgroundColor: Colors.white,
        borderRadius: 24,
        padding: 32,
        alignItems: 'center',
        marginBottom: 32,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
        elevation: 4,
    },
    logoPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    schoolName: {
        marginBottom: 4,
        color: Colors.textPrimary,
    },
    sectionTitle: {
        marginBottom: 16,
        marginLeft: 8,
        color: Colors.textPrimary,
    },
    contactCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        padding: 20,
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.02)',
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    contactInfo: {
        flex: 1,
    },
    contactLabel: {
        marginBottom: 4,
    },
});
