import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Typography } from '../../components/ui/Typography';

interface Props {
    onAnimationComplete: () => void;
}

export default function AnimatedSplashScreen({ onAnimationComplete }: Props) {
    const scaleAnim = useRef(new Animated.Value(0.4)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const textFadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            // 1. Zoom in and fade in the logo (500ms)
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 20, // lower tension for smoother spring
                    friction: 8,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }),
            ]),
            // 2. Fade in the text (400ms)
            Animated.timing(textFadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            // 3. Pause longer to let them read it (1000ms)
            Animated.delay(1000),
            // 4. Fade everything out and zoom slightly more (400ms)
            Animated.parallel([
                Animated.timing(scaleAnim, {
                    toValue: 1.1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(textFadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]),
        ]).start(() => {
            onAnimationComplete();
        });
    }, []);

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.primary, '#3730A3']} // Match the login screen deep indigo theme
                style={StyleSheet.absoluteFillObject}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            <Animated.View
                style={[
                    styles.logoContainer,
                    {
                        opacity: fadeAnim,
                        transform: [{ scale: scaleAnim }]
                    }
                ]}
            >
                <Image
                    source={require('../../../assets/images/logo2.jpg')}
                    style={styles.logo}
                />
            </Animated.View>

            <Animated.View style={{ opacity: textFadeAnim, marginTop: 24, alignItems: 'center' }}>
                <Typography variant="h1" weight="bold" color={Colors.white} style={styles.appName}>
                    Xpertance
                </Typography>
                <Typography variant="caption" color="rgba(255,255,255,0.8)" style={styles.tagline}>
                    Pre-Primary ERP
                </Typography>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 32,
        backgroundColor: 'transparent',
        overflow: 'hidden',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    logo: {
        width: '100%',
        height: '100%',
    },
    appName: {
        textAlign: 'center',
        letterSpacing: 2,
        fontStyle: 'italic',
    },
    tagline: {
        textAlign: 'center',
        marginTop: 6,
        letterSpacing: 3,
        textTransform: 'uppercase',
    }
});
