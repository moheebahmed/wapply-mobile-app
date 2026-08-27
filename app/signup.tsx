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
type Step    = 'plan' | 'details';

const PLANS: {
  name: Plan;
  monthlyPrice: string;
  yearlyPrice: string;
  description: string;
  features: string[];
  icon: React.ComponentProps<typeof Ionicons>['name'];
  popular?: boolean;
}[] = [
  {
    name: 'Free',
    monthlyPrice: '0',
    yearlyPrice: '0',
    description: 'Perfect for getting started',
    features: ['1 chatbot', '50 leads/month', 'Basic analytics'],
    icon: 'sparkles-outline',
  },
  {
    name: 'Starter',
    monthlyPrice: '29',
    yearlyPrice: '23',
    description: 'For growing businesses',
    features: ['5 chatbots', '500 leads/month', 'Advanced analytics', 'Email support'],
    icon: 'rocket-outline',
    popular: true,
  },
  {
    name: 'Growth',
    monthlyPrice: '79',
    yearlyPrice: '63',
    description: 'Scale without limits',
    features: ['Unlimited chatbots', 'Unlimited leads', 'Priority support', 'Custom integrations'],
    icon: 'trending-up-outline',
  },
];

export default function SignupScreen() {
  const [step, setStep]               = useState<Step>('plan');
  const [plan, setPlan]               = useState<Plan>('Starter');
  const [billing, setBilling]         = useState<Billing>('Monthly');
  const [name, setName]               = useState('');
  const [company, setCompany]         = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass]       = useState(false);
  const [focused, setFocused]         = useState<string | null>(null);

  const handleContinue = () => {
    if (!name.trim() || !email.trim() || !password || !confirmPass) {
      Alert.alert('Missing details', 'Please complete all required fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPass) {
      Alert.alert('Passwords do not match', 'Please check your confirmation.');
      return;
    }
    router.push({ pathname: '/otp', params: { email: email.trim() } });
  };

  const selectedPlanData = PLANS.find(p => p.name === plan)!;

  /* ── Step 1: Plan Selection ── */
  if (step === 'plan') {
    return (
      <View style={styles.bg}>
        <SafeAreaView style={styles.safe}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Image
              source={require('../assets/images/waaply-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            {/* Header */}
            <View style={styles.pageHeader}>
              <Text style={styles.pageTitle}>Choose your plan</Text>
              <Text style={styles.pageSubtitle}>
                Start free, upgrade anytime. No credit card required.
              </Text>
            </View>

            {/* Billing toggle */}
            <View style={styles.billingToggle}>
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
            <View style={styles.plansStack}>
              {PLANS.map((p) => {
                const isSelected = plan === p.name;
                const price = billing === 'Monthly' ? p.monthlyPrice : p.yearlyPrice;
                const isFree = p.monthlyPrice === '0';
                return (
                  <TouchableOpacity
                    key={p.name}
                    style={[styles.planCard, isSelected && styles.planCardSelected]}
                    onPress={() => setPlan(p.name)}
                    activeOpacity={0.85}
                  >
                    {p.popular && (
                      <View style={styles.popularBanner}>
                        <Ionicons name="star" size={10} color={Colors.secondaryDark} />
                        <Text style={styles.popularBannerText}>Most Popular</Text>
                      </View>
                    )}

                    <View style={styles.planCardRow}>
                      {/* Left: icon + info */}
                      <View style={[styles.planIconWrap, isSelected && styles.planIconWrapSelected]}>
                        <Ionicons
                          name={p.icon}
                          size={20}
                          color={isSelected ? Colors.secondary : Colors.neutral}
                        />
                      </View>

                      <View style={styles.planInfo}>
                        <Text style={styles.planName}>{p.name}</Text>
                        <Text style={styles.planDesc}>{p.description}</Text>
                      </View>

                      {/* Right: price + radio */}
                      <View style={styles.planRight}>
                        <Text style={styles.planPrice}>
                          {isFree ? 'Free' : `$${price}/mo`}
                        </Text>
                        <View style={[styles.radio, isSelected && styles.radioSelected]}>
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                      </View>
                    </View>

                    {/* Features */}
                    <View style={styles.featuresGrid}>
                      {p.features.map((f) => (
                        <View key={f} style={styles.featureItem}>
                          <Ionicons
                            name="checkmark-circle"
                            size={13}
                            color={isSelected ? Colors.secondary : Colors.neutralLight}
                          />
                          <Text style={[
                            styles.featureText,
                            isSelected && styles.featureTextSelected,
                          ]}>
                            {f}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* CTA */}
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => setStep('details')}
              activeOpacity={0.85}
            >
              <Text style={styles.nextBtnText}>
                Continue with {plan}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} />
            </TouchableOpacity>

            <View style={styles.loginRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/login')}>
                <Text style={styles.loginLink}>Log in</Text>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  /* ── Step 2: Account Details ── */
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
            <Image
              source={require('../assets/images/waaply-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <View style={styles.card}>
              {/* Back + Step indicator */}
              <View style={styles.stepHeader}>
                <TouchableOpacity
                  onPress={() => setStep('plan')}
                  style={styles.backBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons name="arrow-back" size={16} color={Colors.text} />
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
                <View style={styles.stepPills}>
                  <View style={[styles.stepPill, styles.stepPillDone]} />
                  <View style={[styles.stepPill, styles.stepPillActive]} />
                </View>
              </View>

              {/* Card header */}
              <View style={styles.cardHeader}>
                <View style={styles.cardIconWrap}>
                  <Ionicons name="person-add-outline" size={20} color={Colors.secondary} />
                </View>
                <Text style={styles.title}>Create your account</Text>
                <Text style={styles.subtitle}>
                  Fill in your details to get started.
                </Text>
              </View>

              {/* Selected plan summary */}
              <View style={styles.planSummary}>
                <View style={styles.planSummaryLeft}>
                  <Ionicons name="checkmark-circle" size={16} color={Colors.secondary} />
                  <Text style={styles.planSummaryText}>
                    <Text style={styles.planSummaryBold}>{plan} plan</Text>
                    {selectedPlanData.monthlyPrice !== '0' && (
                      <Text>
                        {' '}·{' '}
                        ${billing === 'Monthly' ? selectedPlanData.monthlyPrice : selectedPlanData.yearlyPrice}/mo
                      </Text>
                    )}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setStep('plan')}>
                  <Text style={styles.planSummaryChange}>Change</Text>
                </TouchableOpacity>
              </View>

              {/* Form */}
              <Field
                label="Full name"
                required
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                focused={focused === 'name'}
                onFocus={() => setFocused('name')}
                onBlur={() => setFocused(null)}
                icon="person-outline"
              />

              <Field
                label="Company"
                value={company}
                onChangeText={setCompany}
                placeholder="Optional"
                focused={focused === 'company'}
                onFocus={() => setFocused('company')}
                onBlur={() => setFocused(null)}
                icon="business-outline"
              />

              <Field
                label="Email"
                required
                value={email}
                onChangeText={setEmail}
                placeholder="you@company.com"
                keyboardType="email-address"
                focused={focused === 'email'}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
                icon="mail-outline"
              />

              <Field
                label="Password"
                required
                value={password}
                onChangeText={setPassword}
                placeholder="Min. 8 characters"
                secureTextEntry={!showPass}
                focused={focused === 'password'}
                onFocus={() => setFocused('password')}
                onBlur={() => setFocused(null)}
                icon="lock-closed-outline"
                rightAction={
                  <TouchableOpacity
                    onPress={() => setShowPass(v => !v)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={showPass ? 'eye-outline' : 'eye-off-outline'}
                      size={17}
                      color={Colors.neutralLight}
                    />
                  </TouchableOpacity>
                }
              />

              <Field
                label="Confirm password"
                required
                value={confirmPass}
                onChangeText={setConfirmPass}
                placeholder="Repeat password"
                secureTextEntry={!showPass}
                focused={focused === 'confirm'}
                onFocus={() => setFocused('confirm')}
                onBlur={() => setFocused(null)}
                icon="lock-closed-outline"
              />

              {/* Password match */}
              {confirmPass.length > 0 && (
                <View style={styles.matchRow}>
                  <Ionicons
                    name={password === confirmPass ? 'checkmark-circle' : 'close-circle'}
                    size={13}
                    color={password === confirmPass ? Colors.secondary : Colors.danger}
                  />
                  <Text style={[
                    styles.matchText,
                    { color: password === confirmPass ? Colors.secondary : Colors.danger },
                  ]}>
                    {password === confirmPass ? 'Passwords match' : 'Passwords do not match'}
                  </Text>
                </View>
              )}

              {/* Submit */}
              <TouchableOpacity
                style={styles.continueBtn}
                onPress={handleContinue}
                activeOpacity={0.85}
              >
                <Text style={styles.continueBtnText}>
                  {plan === 'Free' ? 'Create account' : 'Continue to payment'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} />
              </TouchableOpacity>

              <Text style={styles.termsText}>
                By signing up you agree to our{' '}
                <Text style={styles.termsLink}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.termsLink}>Privacy Policy.</Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// ─── Field component ─────────────────────────────────────────────────────────

type FieldProps = {
  label: string;
  required?: boolean;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  rightAction?: React.ReactNode;
};

function Field({ label, required, focused, icon, rightAction, ...props }: FieldProps) {
  return (
    <View style={fieldStyles.group}>
      <Text style={fieldStyles.label}>
        {label}
        {required && <Text style={fieldStyles.required}> *</Text>}
      </Text>
      <View style={[fieldStyles.inputWrap, focused && fieldStyles.inputFocused]}>
        <Ionicons
          name={icon}
          size={16}
          color={focused ? Colors.secondary : Colors.neutralLight}
        />
        <TextInput
          style={fieldStyles.input}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={Colors.textMuted}
          {...props}
        />
        {rightAction}
      </View>
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  group: { marginBottom: 14 },
  label: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 6,
  },
  required: {
    color: Colors.secondary,
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 13 : 11,
    backgroundColor: Colors.surface,
  },
  inputFocused: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  input: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },
});

// ─── Main styles ─────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  bg:   { flex: 1, backgroundColor: Colors.neutralBg },
  safe: { flex: 1 },
  flex: { flex: 1 },

  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },

  logo: { width: 160, height: 64, marginBottom: 20 },

  // ── Plan step ──
  pageHeader: { alignItems: 'center', marginBottom: 24 },
  pageTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: Colors.text,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.textSub,
    textAlign: 'center',
  },

  // Billing toggle
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 3,
    alignSelf: 'center',
    marginBottom: 20,
    gap: 2,
  },
  billingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: Radius.pill,
  },
  billingBtnActive: {
    backgroundColor: Colors.primary,
  },
  billingText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.textSub,
  },
  billingTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
  },
  saveBadge: {
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 7,
  },
  saveText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 9,
    color: Colors.secondaryDark,
  },

  // Plan cards
  plansStack: {
    width: '100%',
    maxWidth: 480,
    gap: 10,
    marginBottom: 24,
  },
  planCard: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 16,
    backgroundColor: Colors.surface,
  },
  planCardSelected: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  popularBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-end',
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 9,
    marginBottom: 10,
  },
  popularBannerText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    color: Colors.secondaryDark,
  },
  planCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  planIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planIconWrapSelected: {
    backgroundColor: Colors.secondaryLight,
  },
  planInfo: { flex: 1 },
  planName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 2,
  },
  planDesc: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
  },
  planRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  planPrice: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.text,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: Colors.secondary },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: Colors.secondary,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
  },
  featureTextSelected: {
    color: Colors.text,
  },

  // Next/Continue button
  nextBtn: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 15,
    marginBottom: 16,
  },
  nextBtnText: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
    fontSize: 15,
  },

  footerText: {
    fontFamily: 'Manrope_400Regular',
    textAlign: 'center',
    color: Colors.textSub,
    fontSize: 13,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  loginLink: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.secondary,
  },

  // ── Details step ──
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },

  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: Radius.sm,
    backgroundColor: Colors.neutralBgAlt,
  },
  backText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },
  stepPills: {
    flexDirection: 'row',
    gap: 5,
  },
  stepPill: {
    height: 4,
    borderRadius: 2,
  },
  stepPillDone: {
    width: 24,
    backgroundColor: Colors.secondary,
    opacity: 0.4,
  },
  stepPillActive: {
    width: 24,
    backgroundColor: Colors.secondary,
  },

  cardHeader: { alignItems: 'center', marginBottom: 18 },
  cardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 21,
    color: Colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
  },

  // Plan summary chip
  planSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.tertiary,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  planSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  planSummaryText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
  },
  planSummaryBold: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },
  planSummaryChange: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.secondary,
  },

  // Password match
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: -8,
    marginBottom: 14,
  },
  matchText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
  },

  // Submit button
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    marginTop: 6,
    marginBottom: 14,
  },
  continueBtnText: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
    fontSize: 15,
  },

  termsText: {
    fontFamily: 'Manrope_400Regular',
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 11,
    lineHeight: 17,
  },
  termsLink: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.textSub,
  },
});
