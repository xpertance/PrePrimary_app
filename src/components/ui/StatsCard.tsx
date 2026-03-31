import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Typography } from '../ui/Typography';

interface StatsCardProps {
    icon: React.ReactNode;
    value: string | number;
    label: string;
    color?: string;
    style?: ViewStyle;
}

export const StatsCard: React.FC<StatsCardProps> = ({
    icon,
    value,
    label,
    color = Colors.primary,
    style,
}) => {
    return (
        <View style={[styles.container, style]}>
            <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
                {icon}
            </View>
            <View style={styles.content}>
                <Typography variant="h2" weight="bold" color={Colors.textPrimary}>
                    {value}
                </Typography>
                <Typography variant="caption" color={Colors.textSecondary} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {label}
                </Typography>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 16, // reduced from 20 to give text more room
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: 'rgba(79, 70, 229, 0.05)',
    },
    iconContainer: {
        width: 48, // reduced slightly
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12, // reduced from 16
    },
    content: {
        flex: 1,
    },
});
