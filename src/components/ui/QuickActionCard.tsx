import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Typography } from '../ui/Typography';

interface QuickActionCardProps {
    icon: React.ReactNode;
    label: string;
    onPress: () => void;
    style?: ViewStyle;
}

export const QuickActionCard: React.FC<QuickActionCardProps> = ({
    icon,
    label,
    onPress,
    style,
}) => {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.container, style]}
            onPress={onPress}
        >
            <View style={styles.iconContainer}>
                {icon}
            </View>
            <Typography variant="caption" weight="medium" align="center" style={styles.label}>
                {label}
            </Typography>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        flex: 1, // To let it grow in a row
        borderWidth: 1,
        borderColor: 'rgba(79, 70, 229, 0.05)',
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#EEF2FF', // indigo-50
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    label: {
        color: Colors.textPrimary,
    },
});
