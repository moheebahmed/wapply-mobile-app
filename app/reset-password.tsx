import { Colors, Radius, Shadow } from '@/constants/theme';
import { resetPassword } from '@/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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

export default function ResetPasswordScreen() {
  const { email, token } = useLocalSearchParams<{ email: string; token: string }>();
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const isValidPassword = (pwd: string) => pwd.length >= 8;

  const handleReset = async () => {
    if (!password.trim() || !confirmPass.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (!isValidPassword(password)) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPass) {
      setError('Passwords do not match.');
      return;
    }
    if (!email || !token) {
      setError('Invalid reset link. Please request a new one.');
      return;
    }

    setError('');
    setIsLoading(true);

    const result = await resetPassword(email, token, password, confirmPass);

    if (result.success) {
      setSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.replace('/login');
      }, 2000);
    } else {
      setError(result.error.message);
    }

    setIsLoading(false);
  };

  const passwordsMatch = confirmPass.length > 0 && password === confirmPass;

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

              {!success ? (
                <>
                  <View style={styles.iconCircle}>
                    <Ionicons name="lock-closed-outline" size={28} color={Colors.secondary} />
                  </View>
                  <Text style={styles.title}>Set a new password</Text>
                  <Text style={styles.subtitle}>Create a strong password to secure your account.</Text>

                  {/* Password */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>New password</Text>
                    <View style={[styles.inputWrap, focused === 'password' && styles.inputFocused, error && focused === 'password' && styles.inputError]}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={17}
                        color={focused === 'password' ? Colors.secondary : Colors.neutralLight}
                      />
                      <TextInput
                        style={styles.input}
                        value={password}
                        onChangeText={(v) => { setPassword(v); setError(''); }}
                        placeholder="Min. 8 characters"
                        placeholderTextColor={Colors.textMuted}
                        secureTextEntry={!showPass}
                        onFocus={() => setFocused('password')}
                        onBlur={() => setFocused(null)}
                      />
                      <TouchableOpacity onPress={() => setShowPass(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Ionicons
                          name={showPass ? 'eye-outline' : 'eye-off-outline'}
                          size={17}
                          color={Colors.neutralLight}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Confirm Password */}
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Confirm password</Text>
                    <View style={[styles.inputWrap, focused === 'confirm' && styles.inputFocused]}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={17}
                        color={focused === 'confirm' ? Colors.secondary : Colors.neutralLight}
                      />
                      <TextInput
                        style={styles.input}
                        value={confirmPass}
                        onChangeText={(v) => { setConfirmPass(v); setError(''); }}
                        placeholder="Repeat new password"
                        placeholderTextColor={Colors.textMuted}
                        secureTextEntry={!showPass}
                        onFocus={() => setFocused('confirm')}
                        onBlur={() => setFocused(null)}
                      />
                      <TouchableOpacity onPress={() => setShowPass(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Ionicons
                          name={showPass ? 'eye-outline' : 'eye-off-outline'}
                          size={17}
                          color={Colors.neutralLight}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Password match indicator */}
                  {confirmPass.length > 0 && (
                    <View style={styles.matchRow}>
                      <Ionicons
                        name={passwordsMatch ? 'checkmark-circle' : 'close-circle'}
                        size={14}
                        color={passwordsMatch ? Colors.secondary : Colors.danger}
                      />
                      <Text style={[
                        styles.matchText,
                        { color: passwordsMatch ? Colors.secondary : Colors.danger },
                      ]}>
                        {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                      </Text>
                    </View>
                  )}

                  {/* Error */}
                  {!!error && (
                    <View style={styles.errorRow}>
                      <Ionicons name="alert-circle-outline" size={13} color={Colors.danger} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  <TouchableOpacity
                    style={[styles.resetBtn, (!password.trim() || !confirmPass.trim() || isLoading) && styles.resetBtnDisabled]}
                    onPress={handleReset}
                    activeOpacity={0.85}
                    disabled={!password.trim() || !confirmPass.trim() || isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color={Colors.primaryFg} />
                    ) : (
                      <>
                        <Text style={styles.resetBtnText}>Reset password</Text>
                        <Ionicons name="arrow-forward" size={17} color={Colors.primaryFg} />
                      </>
                    )}
                  </TouchableOpacity>

                  <View style={styles.dividerRow}>
                    <View style={styles.divider} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.divider} />
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Remember your password? </Text>
                    <TouchableOpacity onPress={() => router.replace('/login')}>
                      <Text style={styles.loginLink}>Log in</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.successIconCircle}>
                    <Ionicons name="checkmark-circle" size={40} color={Colors.secondary} />
                  </View>
                  <Text style={styles.title}>Password reset successful!</Text>
                  <Text style={styles.subtitle}>
                    Your password has been reset.{'\n'}You can now log in with your new password.
                  </Text>

                  <View style={styles.hintBox}>
                    <Ionicons name="information-circle-outline" size={15} color={Colors.secondary} />
                    <Text style={styles.hintText}>All your existing sessions have been logged out for security.</Text>
                  </View>

                  <TouchableOpacity style={styles.resetBtn} activeOpacity={0.85}>
                    <Ionicons name="arrow-back" size={17} color={Colors.primaryFg} />
                    <Text style={styles.resetBtnText}>Back to login</Text>
                  </TouchableOpacity>
                </>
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
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },

  successIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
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
    marginBottom: 8,
  },

  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },

  fieldGroup: {
    marginBottom: 14,
  },

  fieldLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 7,
  },

  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 13,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    backgroundColor: Colors.surface,
    gap: 9,
    marginBottom: 6,
  },

  inputFocused: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },

  inputError: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
  },

  input: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },

  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },

  matchText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },

  errorText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.danger,
  },

  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    marginTop: 12,
    marginBottom: 14,
  },

  resetBtnDisabled: {
    opacity: 0.45,
  },

  resetBtnText: {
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

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  footerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.textSub,
  },

  loginLink: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.secondary,
  },

  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.sm,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
    marginBottom: 4,
  },

  hintText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    flex: 1,
    lineHeight: 18,
  },
});