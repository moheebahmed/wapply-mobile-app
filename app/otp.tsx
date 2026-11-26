import { Colors, Radius, Shadow } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getCurrentUser, resendOtp, verifyOtp } from '@/services/auth';
import { setupPushNotifications } from '@/services/notifications';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OTP_LENGTH = 6;
const RESEND_COUNTDOWN = 60;

export default function OtpScreen() {
  const { email, challenge_id, purpose } = useLocalSearchParams<{ email: string; challenge_id: string; purpose: 'login' | 'register' }>();
  const { setToken, setUser } = useAuth();
  const displayEmail = email || 'your@email.com';

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN);
  const [canResend, setCanResend] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [currentChallengeId, setCurrentChallengeId] = useState(challenge_id || '');

  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (value: string, index: number) => {
    setError('');
    const digit = value.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    if (digit && index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
    if (newOtp.every(d => d !== '') && digit) handleVerify(newOtp.join(''));
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerify = async (code?: string) => {
    const finalCode = code ?? otp.join('');
    if (finalCode.length < OTP_LENGTH) {
      setError('Please enter the complete 6-digit code.');
      return;
    }
    
    if (!currentChallengeId) {
      setError('Challenge ID missing. Please try again.');
      return;
    }

    setIsVerifying(true);
    setError('');
    
    const result = await verifyOtp(currentChallengeId, finalCode);

    if (result.success) {
      // Extract token from response
      const token = result.data.token;
      
      if (!token) {
        setError('No authentication token received. Please try again.');
        setIsVerifying(false);
        return;
      }

      // Fetch current user data
      const userResult = await getCurrentUser(token);
      
      if (userResult.success) {
        // Store token and user in auth context
        setToken(token);
        setUser(userResult.data);
        
        setVerified(true);
        // Save token and user to AsyncStorage
        await SecureStore.setItemAsync('auth_token', token);
        await SecureStore.setItemAsync('auth_user', JSON.stringify(userResult.data));
        // Register device for push notifications after OTP login
        setupPushNotifications(token);
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 1500);
      } else {
        setError(userResult.error.message);
      }
    } else {
      setError(result.error.message);
    }

    setIsVerifying(false);
  };

  const handleResend = async () => {
    if (!canResend) return;
    if (!currentChallengeId) {
      Alert.alert('Error', 'Challenge ID missing. Please go back and try again.');
      return;
    }

    setIsResending(true);
    const result = await resendOtp(currentChallengeId);

    if (result.success) {
      // Update challenge ID with the new one
      setCurrentChallengeId(result.data.challenge_id || currentChallengeId);
      setOtp(Array(OTP_LENGTH).fill(''));
      setError('');
      setCountdown(RESEND_COUNTDOWN);
      setCanResend(false);
      inputRefs.current[0]?.focus();
      Alert.alert('Success', 'A new verification code has been sent to your email.');
    } else {
      Alert.alert('Resend failed', result.error.message);
    }

    setIsResending(false);
  };

  const filledCount = otp.filter(d => d !== '').length;

  return (
    <View style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            <Image source={require('../assets/images/waaply-logo.png')} style={styles.logo} resizeMode="contain" />

            <View style={styles.card}>
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="arrow-back" size={18} color={Colors.text} />
              </TouchableOpacity>

              {!verified ? (
                <>
                  <View style={styles.iconCircle}>
                    <Ionicons name="shield-checkmark-outline" size={30} color={Colors.secondary} />
                  </View>

                  <Text style={styles.title}>Verify your email</Text>
                  <Text style={styles.subtitle}>We sent a 6-digit code to</Text>
                  <Text style={styles.emailText}>{displayEmail}</Text>

                  {/* OTP boxes — flex so they fit any screen */}
                  <View style={styles.otpRow}>
                    {Array(OTP_LENGTH).fill(0).map((_, i) => (
                      <TextInput
                        key={i}
                        ref={ref => { inputRefs.current[i] = ref; }}
                        style={[
                          styles.otpBox,
                          otp[i] !== '' && styles.otpBoxFilled,
                          !!error && styles.otpBoxError,
                        ]}
                        value={otp[i]}
                        onChangeText={val => handleChange(val, i)}
                        onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
                        keyboardType="number-pad"
                        maxLength={1}
                        selectTextOnFocus
                        textAlign="center"
                        autoFocus={i === 0}
                      />
                    ))}
                  </View>

                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${(filledCount / OTP_LENGTH) * 100}%` }]} />
                  </View>

                  {!!error && (
                    <View style={styles.errorRow}>
                      <Ionicons name="alert-circle-outline" size={13} color={Colors.danger} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[styles.verifyBtn, (filledCount < OTP_LENGTH || isVerifying) && styles.verifyBtnDisabled]}
                    onPress={() => handleVerify()}
                    activeOpacity={0.85}
                    disabled={filledCount < OTP_LENGTH || isVerifying}
                  >
                    {isVerifying ? (
                      <ActivityIndicator size="small" color={Colors.primaryFg} />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={18} color={Colors.primaryFg} />
                        <Text style={styles.verifyBtnText}>Verify code</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <View style={styles.dividerRow}>
                    <View style={styles.divider} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.divider} />
                  </View>

                  <View style={styles.resendRow}>
                    <Text style={styles.resendLabel}>Didn't receive the code? </Text>
                    <TouchableOpacity onPress={handleResend} disabled={!canResend || isResending}>
                      {isResending ? (
                        <ActivityIndicator size="small" color={Colors.secondary} />
                      ) : (
                        <Text style={[styles.resendLink, !canResend && styles.resendLinkDisabled]}>
                          {canResend ? 'Resend' : `Resend in ${countdown}s`}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.successState}>
                  <View style={styles.successCircle}>
                    <Ionicons name="checkmark-circle" size={48} color={Colors.secondary} />
                  </View>
                  <Text style={styles.successTitle}>Verified!</Text>
                  <Text style={styles.successSub}>Your account has been verified.{'\n'}Redirecting you in…</Text>
                  <View style={styles.successDots}>
                    {[0, 1, 2].map(i => <View key={i} style={styles.successDot} />)}
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: Colors.tertiary,
  },

  safe: {
    flex: 1,
  },

  flex: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },

  logo: {
    width: 120,
    height: 100,
  },

  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },

  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },

  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },

  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
  },

  emailText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },

  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 4,
  },

  otpBox: {
    flex: 1,
    maxWidth: 42,
    height: 48,
    borderRadius: Radius.sm,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: Colors.text,
    textAlign: 'center',
  },

  otpBoxFilled: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },

  otpBoxError: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
  },

  progressBar: {
    height: 3,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginBottom: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: 3,
    backgroundColor: Colors.secondary,
    borderRadius: 2,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
    justifyContent: 'center',
  },

  errorText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.danger,
  },

  verifyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    marginBottom: 14,
  },

  verifyBtnDisabled: {
    opacity: 0.4,
  },

  verifyBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.primaryFg,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },

  dividerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
  },

  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  resendLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
  },

  resendLink: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.secondary,
  },

  resendLinkDisabled: {
    color: Colors.textMuted,
    fontFamily: 'Manrope_400Regular',
  },

  successState: {
    alignItems: 'center',
    paddingVertical: 16,
  },

  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  successTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: Colors.text,
    marginBottom: 8,
  },

  successSub: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },

  successDots: {
    flexDirection: 'row',
    gap: 6,
  },

  successDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondary,
    opacity: 0.6,
  },
});
