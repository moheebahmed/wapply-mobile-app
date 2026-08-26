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

type Plan = 'Free' | 'Starter' | 'Growth';

export default function SignupScreen() {
    const [plan, setPlan] = useState<Plan>('Free');
    const [billing, setBilling] = useState<'Monthly' | 'Yearly'>('Monthly');
    const [name, setName] = useState('');
    const [company, setCompany] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleContinue = () => {
        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('Missing details', 'Please complete the required fields.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Passwords do not match', 'Please check your password confirmation.');
            return;
        }

        router.replace('/(tabs)');
    };

    return (
        <View style={styles.background}>
            <SafeAreaView style={styles.safeArea}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={styles.keyboardView}
                >
                    <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                        <TouchableOpacity style={styles.logoContainer} onPress={() => router.back()}>
                            <Image
                                source={require('../assets/images/waaply-logo.png')}
                                style={styles.logo}
                            />
                        </TouchableOpacity>

                        <View style={styles.card}>
                            <Text style={styles.title}>Create your account</Text>
                            <Text style={styles.subtitle}>
                                Select the plan that fits your business. Paid plans continue securely to Stripe Checkout.
                            </Text>

                            <View style={styles.billingRow}>
                                {(['Monthly', 'Yearly'] as const).map((option) => (
                                    <TouchableOpacity
                                        key={option}
                                        style={styles.billingOption}
                                        onPress={() => setBilling(option)}
                                    >
                                        <View style={[styles.radio, billing === option && styles.radioSelected]} />
                                        <Text style={styles.billingText}>{option}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.planRow}>
                                <PlanCard name="Free" price="USD 0.00" detail="Free plan for growing teams." selected={plan === 'Free'} onPress={() => setPlan('Free')} />
                                <PlanCard name="Starter" price="USD 29.00" detail="Starter plan for growing teams." selected={plan === 'Starter'} onPress={() => setPlan('Starter')} />
                                <PlanCard name="Growth" price="USD 79.00" detail="Growth plan for growing teams." selected={plan === 'Growth'} onPress={() => setPlan('Growth')} />
                            </View>

                            <View style={styles.fieldRow}>
                                <Field label="Name" value={name} onChangeText={setName} />
                                <Field label="Company" value={company} onChangeText={setCompany} />
                            </View>
                            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
                            <View style={styles.fieldRow}>
                                <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
                                <Field label="Confirm" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
                            </View>

                            <TouchableOpacity style={styles.continueButton} onPress={handleContinue} activeOpacity={0.8}>
                                <Text style={styles.continueText}>Continue →</Text>
                            </TouchableOpacity>

                            <Text style={styles.footerText}>
                                Paid card details are collected securely by Stripe. Already registered?{' '}
                                <Text style={styles.loginLink} onPress={() => router.replace('/login')}>Log in</Text>
                            </Text>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput style={styles.input} autoCapitalize="none" autoCorrect={false} {...props} />
        </View>
    );
}

function PlanCard({ name, price, detail, selected, onPress }: { name: string; price: string; detail: string; selected: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity style={[styles.planCard, selected && styles.planSelected]} onPress={onPress} activeOpacity={0.8}>
            <Text style={styles.planName}>{name}</Text>
            <Text style={styles.planPrice}>{price}<Text style={styles.perMonth}>/month</Text></Text>
            <Text style={styles.planDetail}>{detail}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1, backgroundColor: '#f3fff7' },
    safeArea: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: { flexGrow: 1, alignItems: 'center', padding: 20 },
      logoContainer: { alignItems: 'center', },
    logo: { width: 200, height: 120, resizeMode: 'contain' },
    card: { width: '100%', maxWidth: 720, backgroundColor: '#ffffff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#e5e7eb', elevation: 2 },
    title: { fontSize: 23, fontWeight: '500', color: '#111111', marginBottom: 12 },
    subtitle: { fontSize: 12, color: '#6b7280', marginBottom: 16 },
    billingRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 16 },
    billingOption: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
    radio: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: '#9ca3af', marginRight: 6 },
    radioSelected: { backgroundColor: '#1683ef', borderColor: '#1683ef' },
    billingText: { fontSize: 12, color: '#111111' },
    planRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    planCard: { flex: 1, minHeight: 96, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 12 },
    planSelected: { borderColor: '#111111', borderBottomColor: '#16c77a', borderBottomWidth: 4 },
    planName: { fontSize: 12, fontWeight: '700', color: '#111111', marginBottom: 8 },
    planPrice: { fontSize: 16, fontWeight: '700', color: '#111111' },
    perMonth: { fontSize: 10, fontWeight: '400' },
    planDetail: { fontSize: 10, color: '#6b7280', marginTop: 8 },
    fieldRow: { flexDirection: 'row', gap: 12 },
    field: { flex: 1 },
    label: { fontSize: 12, fontWeight: '700', color: '#111111', marginBottom: 6 },
    input: { height: 38, borderWidth: 1, borderColor: '#dfe7e2', borderRadius: 10, paddingHorizontal: 12, marginBottom: 12, color: '#111111' },
    continueButton: { backgroundColor: '#000000', borderRadius: 999, paddingVertical: 11, alignItems: 'center', marginTop: 1 },
    continueText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
    footerText: { textAlign: 'center', color: '#6b7280', fontSize: 11, marginTop: 12 },
    loginLink: { color: '#16a34a', fontWeight: '700' },
});