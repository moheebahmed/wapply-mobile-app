import { router } from 'expo-router';
import { Image } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow } from '@/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [focusedField, setFocused] = useState<string | null>(null);

  const handleLogin = () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }
    router.replace('/(tabs)');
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
          >
            {/* Logo */}
            <Image
              source={require('../assets/images/waaply-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* Card */}
            <View style={styles.card}>
              {/* Header */}
              <View style={styles.cardHeader}>
                <View style={styles.cardIconWrap}>
                  <Ionicons name="lock-closed" size={20} color={Colors.secondary} />
                </View>
                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>
                  Log in to manage your AI chatbots and leads.
                </Text>
              </View>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email address</Text>
                <View style={[styles.inputWrap, focusedField === 'email' && styles.inputFocused]}>
                  <Ionicons name="mail-outline" size={17} color={focusedField === 'email' ? Colors.secondary : Colors.neutralLight} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="emailAddress"
                    placeholder="you@company.com"
                    placeholderTextColor={Colors.textMuted}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Password</Text>
                  <TouchableOpacity onPress={() => router.push('/forgot-password')}>
                    <Text style={styles.forgotLink}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.inputWrap, focusedField === 'password' && styles.inputFocused]}>
                  <Ionicons name="lock-closed-outline" size={17} color={focusedField === 'password' ? Colors.secondary : Colors.neutralLight} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    textContentType="password"
                    placeholder="••••••••"
                    placeholderTextColor={Colors.textMuted}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                  />
                  <TouchableOpacity onPress={() => setShowPass(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={17} color={Colors.neutralLight} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Login button */}
              <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} activeOpacity={0.85}>
                <Text style={styles.loginBtnText}>Log in</Text>
                <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} style={{ marginTop: 5 }} />
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.divider} />
              </View>

              {/* Footer */}
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>New here? </Text>
                <TouchableOpacity onPress={() => router.push('/signup')}>
                  <Text style={styles.footerLink}>Create an account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: Colors.tertiary },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },

  logo: { width: 180, height: 70, marginBottom: 8 },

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

  cardHeader: { alignItems: 'center', marginBottom: 24 },
  cardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 19,
  },

  fieldGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 6,
  },
  forgotLink: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.secondary,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: Colors.surface,
    gap: 8,
  },
  inputFocused: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  inputIcon: { marginRight: 2 },
  input: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },

  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    marginBottom: 16,
  },
  loginBtnText: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
    fontSize: 15,
  },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  divider: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
  },

  footerRow: { flexDirection: 'row', justifyContent: 'center' },
  footerText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.textSub,
  },
  footerLink: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.secondary,
  },
});
