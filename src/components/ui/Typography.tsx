import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface TypographyProps extends TextProps {
    variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'caption' | 'label';
    color?: string;
    weight?: 'normal' | 'medium' | 'semibold' | 'bold';
    align?: 'left' | 'center' | 'right';
}

export const Typography: React.FC<TypographyProps> = ({
    children,
    style,
    variant = 'body',
    color = Colors.textPrimary,
    weight = 'normal',
    align = 'left',
    ...props
}) => {
    return (
        <Text
            style={[
                styles[variant],
                { color, textAlign: align, fontWeight: weight === 'normal' ? '400' : weight === 'medium' ? '500' : weight === 'semibold' ? '600' : 'bold' },
                style,
            ]}
            {...props}
        >
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    h1: { fontSize: 32, lineHeight: 40 },
    h2: { fontSize: 24, lineHeight: 32 },
    h3: { fontSize: 20, lineHeight: 28 },
    h4: { fontSize: 18, lineHeight: 24 },
    body: { fontSize: 16, lineHeight: 24 },
    caption: { fontSize: 14, lineHeight: 20 },
    label: { fontSize: 12, lineHeight: 16 },
});
