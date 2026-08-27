import { router } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Alert,
  KeyboardAvoidingView,
  Image,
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

type Plan    = 'Free' | 'Starter' | 'Growth';
type Billing = 'Monthly' | 'Yearly';

const PLANS: { name: Plan; price: string; monthlyPrice: string; yearlyPrice: string; features: string[] }[] = [
  {
    name: 'Free',
    price: 'USD 0.00',
    monthlyPrice: '0.00',
    yearlyPrice: '0.00',
    features: ['1 chatbot', '50 leads/month', 'Basic analytics'],
  },
  {
    name: 'Starter',
    price: 'USD 29.00',
    monthlyPrice: '29.00',
    yearlyPrice: '23.00',
    features: ['5 chatbots', '500 leads/month', 'Advanced analytics'],
  },
  {
    name: 'Growth',
    price: 'USD 79.00',
    monthlyPrice: '79.00',
    yearlyPrice: '63.00',
    features: ['Unlimited chatbots', 'Unlimited leads', 'Priority support'],
  },
];

export default function SignupScreen() {
  const [plan, setPlan]                   = useState<Plan>('Free');
  const [billing, setBilling]             = useState<Billing>('Monthly');
  const [name, setName]                   = useState('');
  const [company, setCompany]             = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirm]     = useState('');
  const [showPass, setShowPass]           = useState(false);
  const [focusedField, setFocused]        = useState<string | null>(null);

  const handleContinue = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing details', 'Please complete all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Please check your confirmation.');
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
            {/* Logo / back */}
            <TouchableOpacity style={styles.logoWrap} onPress={() => router.back()}>
              <Image
                source={require('../assets/images/waaply-logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <View style={styles.card}>
              {/* Title */}
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Select a plan that fits your business. Paid plans continue to Stripe Checkout.
              </Text>

              {/* Billing toggle */}
              <View style={styles.billingRow}>
                {(['Monthly', 'Yearly'] as Billing[]).map((b) => (
                  <TouchableOpacity
                    key={b}
                    style={[styles.billingBtn, billing === b && styles.billingBtnActive]}
                    onPress={() => setBilling(b)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.billingText, billing === b && styles.billingTextActive]}>
                      {b}
                    </Text>
                    {b === 'Yearly' && (
                      <View style={styles.saveBadge}>
                        <Text style={styles.saveText}>Save 20%</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Plan cards */}
              <View style={styles.planRow}>
                {PLANS.map((p) => (
                  <TouchableOpacity
                    key={p.name}
                    style={[styles.planCard, plan === p.name && styles.planCardSelected]}
                    onPress={() => setPlan(p.name)}
                    activeOpacity={0.8}
                  >
                    {plan === p.name && (
                      <View style={styles.planCheck}>
                        <Ionicons name="checkmark-circle" size={16} color={Colors.secondary} />
                      </View>
                    )}
                    <Text style={styles.planName}>{p.name}</Text>
                    <Text style={styles.planPrice}>
                      ${billing === 'Monthly' ? p.monthlyPrice : p.yearlyPrice}
                    </Text>
                    <Text style={styles.planPer}>/mo</Text>
                    {p.features.map((f) => (
                      <View key={f} style={styles.featureRow}>
                        <Ionicons name="checkmark" size={10} color={Colors.secondary} />
                        <Text style={styles.featureText}>{f}</Text>
                      </View>
                    ))}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Form */}
              <View style={styles.formDivider} />

              <View style={styles.fieldRow}>
                <InputField
                  label="Full name *"
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  focused={focusedField === 'name'}
                  onFocus={() => setFocused('name')}
                  onBlur={() => setFocused(null)}
                />
                <InputField
                  label="Company"
                  value={company}
                  onChangeText={setCompany}
                  placeholder="Optional"
                  focused={focusedField === 'company'}
                  onFocus={() => setFocused('company')}
                  onBlur={() => setFocused(null)}
                />
              </View>

              <InputField
                label="Email *"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                placeholder="you@company.com"
                focused={focusedField === 'email'}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
              />

              <View style={styles.fieldRow}>
                <InputField
                  label="Password *"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  placeholder="Min. 8 chars"
                  focused={focusedField === 'password'}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                />
                <InputField
                  label="Confirm *"
                  value={confirmPassword}
                  onChangeText={setConfirm}
                  secureTextEntry={!showPass}
                  placeholder="Repeat"
                  focused={focusedField === 'confirm'}
                  onFocus={() => setFocused('confirm')}
                  onBlur={() => setFocused(null)}
                />
              </View>

              <TouchableOpacity style={styles.showPassRow} onPress={() => setShowPass(v => !v)}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={14}
                  color={Colors.textSub}
                />
                <Text style={styles.showPassText}>{showPass ? 'Hide' : 'Show'} passwords</Text>
              </TouchableOpacity>

              {/* Continue */}
              <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.85}>
                <Text style={styles.continueBtnText}>
                  {plan === 'Free' ? 'Create account' : 'Continue to payment'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} />
              </TouchableOpacity>

              <Text style={styles.footerText}>
                By signing up you agree to our Terms of Service.{' '}
                Already registered?{' '}
                <Text style={styles.loginLink} onPress={() => router.replace('/login')}>
                  Log in
                </Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
};

function InputField({ label, focused, ...props }: InputFieldProps) {
  return (
    <View style={fieldStyles.group}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={[fieldStyles.inputWrap, focused && fieldStyles.inputFocused]}>
        <TextInput
          style={fieldStyles.input}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={Colors.textMuted}
          {...props}
        />
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  group: { flex: 1, marginBottom: 12 },
  label: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.text,
    marginBottom: 5,
  },
  inputWrap: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
  },
  inputFocused: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  input: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.text,
  },
});

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: Colors.tertiary },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },

  logoWrap: { marginBottom: 8 },
  logo: { width: 180, height: 70 },

  card: {
    width: '100%',
    maxWidth: 720,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },

  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    marginBottom: 18,
    lineHeight: 18,
  },

  // Billing toggle
  billingRow: {
    flexDirection: 'row',
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.pill,
    padding: 3,
    alignSelf: 'flex-start',
    marginBottom: 16,
    gap: 2,
  },
  billingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: Radius.pill,
  },
  billingBtnActive: {
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  billingText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.textSub,
  },
  billingTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },
  saveBadge: {
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  saveText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
    color: Colors.secondaryDark,
  },

  // Plan cards
  planRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  planCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 12,
    position: 'relative',
    backgroundColor: Colors.surface,
  },
  planCardSelected: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  planCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  planName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 4,
  },
  planPrice: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: Colors.text,
  },
  planPer: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
    marginBottom: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  featureText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: Colors.textSub,
    flex: 1,
  },

  formDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 16,
  },

  fieldRow: { flexDirection: 'row', gap: 10 },

  showPassRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  showPassText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
  },

  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 13,
    marginBottom: 14,
  },
  continueBtnText: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
    fontSize: 14,
  },

  footerText: {
    fontFamily: 'Manrope_400Regular',
    textAlign: 'center',
    color: Colors.textSub,
    fontSize: 11,
    lineHeight: 17,
  },
  loginLink: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.secondary,
  },
});
