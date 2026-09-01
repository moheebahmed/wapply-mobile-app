import { Colors, Radius, Shadow } from '@/constants/theme';
import { registerUser } from '@/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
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

type Plan    = 'Free' | 'Starter' | 'Growth';
type Billing = 'Monthly' | 'Yearly';

const PLANS: {
  name: Plan;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  popular?: boolean;
}[] = [
  {
    name: 'Free',
    monthlyPrice: '0.00',
    yearlyPrice: '0.00',
    features: ['1 chatbot', '50 leads/month', 'Basic analytics'],
  },
  {
    name: 'Starter',
    monthlyPrice: '29.00',
    yearlyPrice: '23.00',
    features: ['5 chatbots', '500 leads/month', 'Advanced analytics'],
    popular: true,
  },
  {
    name: 'Growth',
    monthlyPrice: '79.00',
    yearlyPrice: '63.00',
    features: ['Unlimited chatbots', 'Unlimited leads', 'Priority support'],
  },
];

export default function SignupScreen() {
  const [plan, setPlan]               = useState<Plan>('Free');
  const [billing, setBilling]         = useState<Billing>('Monthly');
  const [name, setName]               = useState('');
  const [company, setCompany]         = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass]       = useState(false);
  const [focused, setFocused]         = useState<string | null>(null);
  const [isLoading, setIsLoading]     = useState(false);

  const handleContinue = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPass) {
      Alert.alert('Missing details', 'Please complete all required fields.');
      return;
    }
    if (password !== confirmPass) {
      Alert.alert('Passwords do not match', 'Please check your confirmation.');
      return;
    }

    setIsLoading(true);
    const companyValue = company.trim();
    const result = await registerUser(name.trim(), email.trim(), password, companyValue ? companyValue : undefined);

    if (result.success) {
      // Registration successful - proceed to OTP screen
      router.push({
        pathname: '/otp',
        params: {
          email: result.data.email_masked || email,
          challenge_id: result.data.challenge_id,
          purpose: result.data.purpose || 'register',
        },
      });
    } else {
      // Registration failed
      Alert.alert('Registration failed', result.error.message);
    }

    setIsLoading(false);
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
            <Image
              source={require('../assets/images/waaply-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardIconWrap}>
                  <Ionicons name="person-add-outline" size={20} color={Colors.secondary} />
                </View>
                <Text style={styles.title}>Create your account</Text>
                <Text style={styles.subtitle}>
                  Select a plan and fill in your details to get started.
                </Text>
              </View>

              <Text style={styles.sectionLabel}>Choose a plan</Text>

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
                        <Text style={styles.saveText}>-20%</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.plansStack}>
                {PLANS.map((p) => {
                  const isSelected = plan === p.name;
                  const price = billing === 'Monthly' ? p.monthlyPrice : p.yearlyPrice;
                  return (
                    <TouchableOpacity
                      key={p.name}
                      style={[styles.planCard, isSelected && styles.planCardSelected]}
                      onPress={() => setPlan(p.name)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.planCardTop}>
                        <View style={styles.planCardLeft}>
                          <View style={styles.planNameRow}>
                            <Text style={styles.planName}>{p.name}</Text>
                            {p.popular && (
                              <View style={styles.popularBadge}>
                                <Text style={styles.popularText}>Popular</Text>
                              </View>
                            )}
                          </View>
                          <View style={styles.priceRow}>
                            <Text style={styles.priceAmount}>${price}</Text>
                            <Text style={styles.pricePer}>
                              /{billing === 'Monthly' ? 'mo' : 'yr'}
                            </Text>
                          </View>
                        </View>
                        <View style={[styles.radio, isSelected && styles.radioSelected]}>
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                      </View>
                      <View style={styles.featuresRow}>
                        {p.features.map((f) => (
                          <View key={f} style={styles.featureItem}>
                            <Ionicons name="checkmark" size={11} color={Colors.secondary} />
                            <Text style={styles.featureText}>{f}</Text>
                          </View>
                        ))}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.sectionDivider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerLabel}>Your details</Text>
                <View style={styles.dividerLine} />
              </View>

              <Field label="Full name *"        value={name}        onChangeText={setName}        placeholder="Your full name"    icon="person-outline"      focused={focused === 'name'}     onFocus={() => setFocused('name')}     onBlur={() => setFocused(null)} />
              <Field label="Company"            value={company}     onChangeText={setCompany}     placeholder="Optional"          icon="business-outline"    focused={focused === 'company'}  onFocus={() => setFocused('company')}  onBlur={() => setFocused(null)} />
              <Field label="Email *"            value={email}       onChangeText={setEmail}       placeholder="you@company.com"   icon="mail-outline"        keyboardType="email-address" focused={focused === 'email'}    onFocus={() => setFocused('email')}    onBlur={() => setFocused(null)} />
              <Field label="Password *"         value={password}    onChangeText={setPassword}    placeholder="Min. 8 characters" icon="lock-closed-outline"  secureTextEntry={!showPass}  focused={focused === 'password'} onFocus={() => setFocused('password')} onBlur={() => setFocused(null)} />
              <Field label="Confirm password *" value={confirmPass} onChangeText={setConfirmPass} placeholder="Repeat password"   icon="lock-closed-outline"  secureTextEntry={!showPass}  focused={focused === 'confirm'}  onFocus={() => setFocused('confirm')}  onBlur={() => setFocused(null)} />

              <TouchableOpacity style={styles.showPassRow} onPress={() => setShowPass(v => !v)} activeOpacity={0.7}>
                <Ionicons name={showPass ? 'eye-outline' : 'eye-off-outline'} size={14} color={Colors.textSub} />
                <Text style={styles.showPassText}>{showPass ? 'Hide' : 'Show'} passwords</Text>
              </TouchableOpacity>

              {confirmPass.length > 0 && (
                <View style={styles.matchRow}>
                  <Ionicons
                    name={password === confirmPass ? 'checkmark-circle' : 'close-circle'}
                    size={13}
                    color={password === confirmPass ? Colors.secondary : Colors.danger}
                  />
                  <Text style={[styles.matchText, { color: password === confirmPass ? Colors.secondary : Colors.danger }]}>
                    {password === confirmPass ? 'Passwords match' : 'Passwords do not match'}
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.85} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator size="small" color={Colors.primaryFg} />
                ) : (
                  <>
                    <Text style={styles.continueBtnText}>
                      {plan === 'Free' ? 'Create account' : 'Continue to payment'}
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} />
                  </>
                )}
              </TouchableOpacity>

              <Text style={styles.footerText}>
                By signing up you agree to our{' '}
                <Text style={styles.footerLink}>Terms of Service.</Text>
              </Text>
              <View style={styles.loginRow}>
                <Text style={styles.footerText}>Already registered? </Text>
                <TouchableOpacity onPress={() => router.replace('/login')}>
                  <Text style={styles.loginLink}>Log in</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

type FieldProps = {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; secureTextEntry?: boolean;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  focused: boolean; onFocus: () => void; onBlur: () => void;
  icon: React.ComponentProps<typeof Ionicons>['name'];
};

function Field({ label, focused, icon, ...props }: FieldProps) {
  return (
    <View style={fStyles.group}>
      <Text style={fStyles.label}>{label}</Text>
      <View style={[fStyles.wrap, focused && fStyles.wrapFocused]}>
        <Ionicons name={icon} size={16} color={focused ? Colors.secondary : Colors.neutralLight} />
        <TextInput
          style={fStyles.input}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={Colors.textMuted}
          {...props}
        />
      </View>
    </View>
  );
}

const fStyles = StyleSheet.create({
  group: { marginBottom: 12 },
  label: { fontFamily: 'Manrope_600SemiBold', fontSize: 12, color: Colors.text, marginBottom: 6 },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    backgroundColor: Colors.surface,
  },
  wrapFocused: { borderColor: Colors.secondary, backgroundColor: Colors.tertiary },
  input: { flex: 1, fontFamily: 'Manrope_400Regular', fontSize: 14, color: Colors.text },
});

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: Colors.tertiary },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center', paddingVertical: 36, paddingHorizontal: 16 },
  logo: { width: 170, height: 68, marginBottom: 10 },
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },
  cardHeader: { alignItems: 'center', marginBottom: 20 },
  cardIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.secondaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  title: { fontFamily: 'Manrope_700Bold', fontSize: 21, color: Colors.text, marginBottom: 5, textAlign: 'center' },
  subtitle: { fontFamily: 'Manrope_400Regular', fontSize: 13, color: Colors.textSub, textAlign: 'center', lineHeight: 19 },
  sectionLabel: { fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },

  billingToggle: { flexDirection: 'row', backgroundColor: Colors.neutralBgAlt, borderRadius: Radius.pill, padding: 4, marginBottom: 14 },
  billingBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: Radius.pill },
  billingBtnActive: { backgroundColor: Colors.surface, ...Shadow.card },
  billingText: { fontFamily: 'Manrope_600SemiBold', fontSize: 14, color: Colors.textSub },
  billingTextActive: { fontFamily: 'Manrope_700Bold', color: Colors.text },
  saveBadge: { backgroundColor: Colors.secondaryLight, borderRadius: Radius.pill, paddingVertical: 2, paddingHorizontal: 7 },
  saveText: { fontFamily: 'Manrope_700Bold', fontSize: 10, color: Colors.secondaryDark },

  plansStack: { gap: 8, marginBottom: 20 },
  planCard: { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, padding: 14, backgroundColor: Colors.surface },
  planCardSelected: { borderColor: Colors.secondary, backgroundColor: Colors.tertiary },
  planCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  planCardLeft: { gap: 3 },
  planNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planName: { fontFamily: 'Manrope_700Bold', fontSize: 15, color: Colors.text },
  popularBadge: { backgroundColor: Colors.secondaryLight, borderRadius: Radius.pill, paddingVertical: 2, paddingHorizontal: 8 },
  popularText: { fontFamily: 'Manrope_600SemiBold', fontSize: 10, color: Colors.secondaryDark },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  priceAmount: { fontFamily: 'Manrope_700Bold', fontSize: 18, color: Colors.text },
  pricePer: { fontFamily: 'Manrope_400Regular', fontSize: 11, color: Colors.textMuted },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: Colors.secondary },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: Colors.secondary },
  featuresRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.neutralBgAlt, borderRadius: Radius.pill, paddingVertical: 3, paddingHorizontal: 8 },
  featureText: { fontFamily: 'Manrope_400Regular', fontSize: 11, color: Colors.textSub },

  sectionDivider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerLabel: { fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },

  showPassRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  showPassText: { fontFamily: 'Manrope_400Regular', fontSize: 12, color: Colors.textSub },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 14 },
  matchText: { fontFamily: 'Manrope_500Medium', fontSize: 11 },

  continueBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: Radius.pill, paddingVertical: 14, marginTop: 8, marginBottom: 14 },
  continueBtnText: { fontFamily: 'Manrope_700Bold', color: Colors.primaryFg, fontSize: 15 },

  footerText: { fontFamily: 'Manrope_400Regular', textAlign: 'center', color: Colors.textSub, fontSize: 12, lineHeight: 18 },
  footerLink: { fontFamily: 'Manrope_600SemiBold', color: Colors.textSub },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  loginLink: { fontFamily: 'Manrope_700Bold', fontSize: 12, color: Colors.secondary },
});
