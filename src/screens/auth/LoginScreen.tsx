import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
  Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Typography } from '../../components/ui/Typography';
import { Button } from '../../components/ui/Button';
import { Colors } from '../../constants/colors';
import { apiClient } from '../../api/client';
import { useAuthStore } from '../../store/authStore';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();

  const login = useAuthStore((state) => state.login);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideYAnim = useRef(new Animated.Value(50)).current;
  const inputSlide1 = useRef(new Animated.Value(30)).current;
  const inputSlide2 = useRef(new Animated.Value(30)).current;
  const btnSlide = useRef(new Animated.Value(30)).current;
  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance Animations
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideYAnim, { toValue: 0, tension: 40, friction: 8, useNativeDriver: true }),
      Animated.stagger(100, [
        Animated.spring(inputSlide1, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
        Animated.spring(inputSlide2, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
        Animated.spring(btnSlide, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      ])
    ]).start();

    // Infinite Float Animations for background shapes
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim1, { toValue: 1, duration: 4000, useNativeDriver: true }),
        Animated.timing(floatAnim1, { toValue: 0, duration: 4000, useNativeDriver: true })
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim2, { toValue: 1, duration: 5000, useNativeDriver: true }),
        Animated.timing(floatAnim2, { toValue: 0, duration: 5000, useNativeDriver: true })
      ])
    ).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter your email and password');
      return;
    }

    try {
      setLoading(true);
      const trimmedEmail = email.trim();
      const trimmedPassword = password.trim();

      const response = await apiClient.post('/auth/login', {
        email: trimmedEmail,
        password: trimmedPassword,
        role: 'parent',
      });

      console.log('Login success:', response.data);

      let token = response.data.token;
      const user = response.data.user || response.data;

      if (!token && response.headers['set-cookie']) {
        const cookies = response.headers['set-cookie'];
        const cookieArray = Array.isArray(cookies) ? cookies : [cookies];
        const tokenCookie = cookieArray.find((c: string) => c.startsWith('token='));
        if (tokenCookie) {
          token = tokenCookie.split(';')[0].split('=')[1];
        }
      }

      if (!token) {
        console.error('Login Error: Token not found in response', response.data);
        throw new Error('Authentication token not found in response.');
      }

      if (!user || user.role !== 'parent') {
        console.error('Login Error: Unauthorized role or missing user', user);
        throw new Error('Not authorized. Parent access only.');
      }

      await login(token, user);

    } catch (error: any) {
      console.error('Login error detail:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        stack: error.stack
      });
      const msg = error.response?.data?.error || error.response?.data?.message || error.message || 'Invalid email or password';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleContactSchool = () => {
    navigation.navigate('ContactSchool');
  };

  const floatInterpolate1 = floatAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const floatInterpolate2 = floatAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false} showsVerticalScrollIndicator={false}>

        {/* Dynamic Abstract Background Top Half */}
        <View style={styles.topBgContainer}>
          <LinearGradient
            colors={[Colors.primary, '#3730A3']} // Deep indigo
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          <Animated.View style={[styles.bgShape1, { transform: [{ translateY: floatInterpolate1 }] }]} />
          <Animated.View style={[styles.bgShape2, { transform: [{ translateY: floatInterpolate2 }] }]} />
          <View style={styles.bgShape3} />

          <View style={[styles.headerHero, { paddingTop: insets.top + 40 }]}>
            <View style={styles.logoRow}>
              <View style={styles.logoPlaceholder}>
                <Image source={require('../../../assets/images/logo2.jpg')} style={styles.logoImage} />
              </View>
              <Typography variant="h2" weight="bold" color={Colors.white}>Xpertance </Typography>
              <Typography variant="h2" weight="bold" color="#A5B4FC">Pre-Primary</Typography>
            </View>
            <Animated.View style={{ opacity: fadeAnim }}>
              <Typography variant="h1" weight="bold" color={Colors.white} style={styles.welcomeText}>
                Welcome Back!
              </Typography>
              <Typography variant="body" color="rgba(255,255,255,0.8)">
                Use your credentials to access your account
              </Typography>
            </Animated.View>
          </View>
        </View>

        {/* Floating Card for Login Form */}
        <Animated.View style={[styles.formCard, { opacity: fadeAnim, transform: [{ translateY: slideYAnim }] }]}>

          {/* Email Input */}
          <Animated.View style={[styles.inputWrapper, { transform: [{ translateX: inputSlide1 }] }]}>
            <Typography variant="caption" weight="medium" color={Colors.textSecondary} style={styles.inputLabel}>
              Email Address
            </Typography>
            <View style={styles.inputContainer}>
              <Mail color={Colors.primary} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="parent@example.com"
                placeholderTextColor={Colors.border}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </Animated.View>

          {/* Password Input */}
          <Animated.View style={[styles.inputWrapper, { transform: [{ translateX: inputSlide2 }] }]}>
            <Typography variant="caption" weight="medium" color={Colors.textSecondary} style={styles.inputLabel}>
              Password
            </Typography>
            <View style={styles.inputContainer}>
              <Lock color={Colors.primary} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.border}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon} activeOpacity={0.7}>
                {showPassword ? (
                  <EyeOff color={Colors.textSecondary} size={20} />
                ) : (
                  <Eye color={Colors.textSecondary} size={20} />
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Options Row */}
          <Animated.View style={[styles.optionsRow, { opacity: fadeAnim }]}>
            <View style={styles.rememberMeMock}>
              <View style={styles.mockCheckbox} />
              <Typography variant="caption" color={Colors.textSecondary}>Remember me</Typography>
            </View>
            <TouchableOpacity
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={handleForgotPassword}
            >
              <Typography variant="caption" weight="bold" color={Colors.primary}>
                Forgot password?
              </Typography>
            </TouchableOpacity>
          </Animated.View>

          {/* Login Button */}
          <Animated.View style={{ transform: [{ translateY: btnSlide }] }}>
            <Button
              title="Log In"
              onPress={handleLogin}
              size="large"
              loading={loading}
              style={styles.loginButton}
            />
          </Animated.View>

        </Animated.View>

        {/* Bottom Footer */}
        <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
          <Typography variant="body" color={Colors.textSecondary}>
            Don't have an account?{' '}
            <TouchableOpacity onPress={handleContactSchool} activeOpacity={0.7}>
              <Typography variant="body" weight="bold" color={Colors.primary}>
                Contact School
              </Typography>
            </TouchableOpacity>
          </Typography>
        </Animated.View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Subtle gray base matching other premium screens
  },
  scrollContent: {
    flexGrow: 1,
  },
  topBgContainer: {
    height: height * 0.45,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
    position: 'relative',
    paddingHorizontal: 24,
  },
  bgShape1: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -50,
    right: -80,
  },
  bgShape2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#8B5CF6',
    opacity: 0.15,
    bottom: 20,
    left: -40,
  },
  bgShape3: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.03)',
    bottom: -100,
    right: 40,
  },
  headerHero: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  logoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  logoText: {
    color: Colors.white,
    fontStyle: 'italic',
    fontWeight: '900',
  },
  welcomeText: {
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 32,
    marginHorizontal: 24,
    padding: 32,
    marginTop: -80, // Overlap the header
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.1,
    shadowRadius: 32,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  inputWrapper: {
    marginBottom: 24,
  },
  inputLabel: {
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    fontFamily: 'Inter-Medium',
  },
  eyeIcon: {
    padding: 8,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  rememberMeMock: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mockCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: 8,
    backgroundColor: '#F9FAFB',
  },
  loginButton: {
    height: 56,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  }
});
