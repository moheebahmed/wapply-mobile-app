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

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = () => {
        if (!email.trim() || !password) {
            Alert.alert('Missing details', 'Please enter your email and password.');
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
                        <View style={styles.logoContainer}>
                            <Image
                                source={require('../assets/images/waaply-logo.png')}
                                style={styles.logo}
                            />
                        </View>

                        <View style={styles.card}>
                            <Text style={styles.title}>Welcome back</Text>
                            <Text style={styles.subtitle}>Log in to manage your AI chatbots and leads.</Text>

                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="emailAddress"
                            />

                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                textContentType="password"
                            />

                            <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
                                <Text style={styles.loginButtonText}>Log in </Text>
                            </TouchableOpacity>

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
    background: { flex: 1, backgroundColor: '#f3fff7' },
    safeArea: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    logoContainer: { alignItems: 'center', },
    logo: {
        width: 200,
        height: 120,
        resizeMode: 'contain',
    },
    card: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 24,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
    },
    title: { fontSize: 24, fontWeight: '700', color: '#111111', marginBottom: 8 },
    subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', color: '#111111', marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        marginBottom: 16,
        color: '#111111',
    },
    loginButton: {
        backgroundColor: '#000000',
        borderRadius: 999,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 4,
        marginBottom: 16,
    },
    loginButtonText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
    footerRow: { flexDirection: 'row', justifyContent: 'center' },
    footerText: { fontSize: 14, color: '#6b7280' },
    footerLink: { fontSize: 14, color: '#16a34a', fontWeight: '600' },
});