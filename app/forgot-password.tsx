import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, Shadow } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail]       = useState('');
  const [focused, setFocused]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError]       = useState('');

  const isValidEmail = (val: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSend = () => {
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <View style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* ── Logo ── */}
            <Image
              source={require('../assets/images/waaply-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* ── Card ── */}
            <View style={styles.card}>

              {/* Back arrow */}
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => router.back()}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="arrow-back" size={20} color={Colors.text} />
              </TouchableOpacity>

              {!submitted ? (
                /* ── Request form ── */
                <>
                  {/* Lock icon */}
                  <View style={styles.iconCircle}>
                    <Ionicons name="lock-open-outline" size={28} color={Colors.secondary} />
                  </View>

                  <Text style={styles.title}>Forgot password?</Text>
                  <Text style={styles.subtitle}>
                    No worries! Enter your email address and we'll send you a link to reset your password.
                  </Text>

                  {/* Email field */}
                  <Text style={styles.fieldLabel}>Email address</Text>
                  <View style={[styles.inputWrap, focused && styles.inputFocused, !!error && styles.inputError]}>
                    <Ionicons
                      name="mail-outline"
                      size={17}
                      color={focused ? Colors.secondary : Colors.neutralLight}
                    />
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={(v) => { setEmail(v); setError(''); }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      textContentType="emailAddress"
                      placeholder="you@company.com"
                      placeholderTextColor={Colors.textMuted}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                    />
                  </View>

                  {/* Error */}
                  {!!error && (
                    <View style={styles.errorRow}>
                      <Ionicons name="alert-circle-outline" size={13} color={Colors.danger} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}

                  {/* Send button */}
                  <TouchableOpacity
                    style={[styles.sendBtn, !email.trim() && styles.sendBtnDisabled]}
                    onPress={handleSend}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.sendBtnText}>Send reset link</Text>
                    <Ionicons name="arrow-forward" size={17} color={Colors.primaryFg} />
                  </TouchableOpacity>

                  {/* Divider */}
                  <View style={styles.dividerRow}>
                    <View style={styles.divider} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.divider} />
                  </View>

                  {/* Back to login */}
                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Remember your password? </Text>
                    <TouchableOpacity onPress={() => router.replace('/login')}>
                      <Text style={styles.loginLink}>Log in</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                /* ── Success state ── */
                <>
                  <View style={styles.successIconCircle}>
                    <Ionicons name="mail" size={30} color={Colors.secondary} />
                  </View>

                  <Text style={styles.title}>Check your inbox</Text>
                  <Text style={styles.subtitle}>
                    We sent a password reset link to{'\n'}
                    <Text style={styles.emailHighlight}>{email}</Text>
                  </Text>

                  {/* Hint box */}
                  <View style={styles.hintBox}>
                    <Ionicons name="information-circle-outline" size={15} color={Colors.secondary} />
                    <Text style={styles.hintText}>
                      The link expires in 30 minutes. Check your spam folder if you don't see it.
                    </Text>
                  </View>

                  {/* Back to login button */}
                  <TouchableOpacity
                    style={styles.sendBtn}
                    onPress={() => router.replace('/login')}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="arrow-back" size={17} color={Colors.primaryFg} />
                    <Text style={styles.sendBtnText}>Back to login</Text>
                  </TouchableOpacity>

                  {/* Divider */}
                  <View style={styles.dividerRow}>
                    <View style={styles.divider} />
                    <Text style={styles.dividerText}>or</Text>
                    <View style={styles.divider} />
                  </View>

                  {/* Resend */}
                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Didn't receive it? </Text>
                    <TouchableOpacity onPress={() => setSubmitted(false)}>
                      <Text style={styles.loginLink}>Resend</Text>
                    </TouchableOpacity>
                  </View>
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
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },

  // Logo
  logo: {
    width: 160,
    height: 64,
    marginBottom: 10,
  },

  // Card
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },

  // Back button
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  // Lock icon circle
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },

  // Success icon circle
  successIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },

  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  emailHighlight: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.secondary,
  },

  // Field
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

  // Error
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 12,
  },
  errorText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.danger,
  },

  // Send button
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 15,
    marginTop: 14,
    marginBottom: 16,
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  sendBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.primaryFg,
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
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

  // Footer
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

  // Hint box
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
