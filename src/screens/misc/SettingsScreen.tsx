import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { ChevronRight, Bell, Lock, Globe, Shield, Info, HelpCircle } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Colors } from '../../constants/colors';
import { useSettingsStore } from '../../store/settingsStore';

export default function SettingsScreen() {
    const { pushNotificationsEnabled, setPushNotifications } = useSettingsStore();

    const renderSettingRow = (
        icon: React.ReactNode,
        title: string,
        onPress?: () => void,
        rightElement?: React.ReactNode
    ) => (
        <TouchableOpacity
            style={styles.settingRow}
            activeOpacity={onPress ? 0.7 : 1}
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={styles.iconContainer}>
                {icon}
            </View>
            <Typography variant="body" weight="medium" color={Colors.textPrimary} style={styles.title}>
                {title}
            </Typography>
            <View style={styles.rightContainer}>
                {rightElement || <ChevronRight size={20} color={Colors.border} />}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <AppHeader title="Settings" showBack />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={styles.sectionHeader}>
                    NOTIFICATIONS
                </Typography>
                <View style={styles.card}>
                    {renderSettingRow(
                        <Bell size={20} color={Colors.primary} />,
                        'Push Notifications',
                        undefined,
                        <Switch
                            value={pushNotificationsEnabled}
                            onValueChange={setPushNotifications}
                            trackColor={{ false: '#D1D5DB', true: Colors.primary + '80' }}
                            thumbColor={pushNotificationsEnabled ? Colors.primary : '#F4F3F4'}
                        />
                    )}
                </View>

                <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={styles.sectionHeader}>
                    SECURITY & PRIVACY
                </Typography>
                <View style={styles.card}>
                    {renderSettingRow(
                        <Lock size={20} color={Colors.warning} />,
                        'Change Password',
                        () => Alert.alert('Change Password', 'Password reset flow would start here.')
                    )}
                    <View style={styles.divider} />
                    {renderSettingRow(
                        <Shield size={20} color={'#8B5CF6'} />,
                        'Privacy Policy',
                        () => Alert.alert('Privacy Policy', 'Opening privacy policy...')
                    )}
                </View>

                <Typography variant="caption" weight="bold" color={Colors.textSecondary} style={styles.sectionHeader}>
                    GENERAL
                </Typography>
                <View style={styles.card}>
                    {renderSettingRow(
                        <Globe size={20} color={'#10B981'} />,
                        'Language',
                        () => Alert.alert('Language', 'Current: English (India)')
                    )}
                    <View style={styles.divider} />
                    {renderSettingRow(
                        <HelpCircle size={20} color={Colors.secondary} />,
                        'Help & Support',
                        () => Alert.alert('Support', 'Contacting support...')
                    )}
                    <View style={styles.divider} />
                    {renderSettingRow(
                        <Info size={20} color={Colors.textSecondary} />,
                        'About App',
                        () => Alert.alert('About', 'Xpertance Parent App\nVersion 1.0.0 (Build 12)')
                    )}
                </View>

                <Typography variant="caption" color={Colors.textSecondary} align="center" style={styles.footerText}>
                    Made with ❤️ by Xpertance Team
                </Typography>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        padding: 20,
    },
    sectionHeader: {
        marginBottom: 10,
        marginLeft: 4,
        letterSpacing: 1,
    },
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        marginBottom: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F3F4F6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    title: {
        flex: 1,
    },
    rightContainer: {
        marginLeft: 10,
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginLeft: 64,
    },
    footerText: {
        marginTop: 20,
        marginBottom: 40,
        opacity: 0.5,
    }
});
