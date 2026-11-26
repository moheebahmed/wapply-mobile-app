import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '@/context/AuthContext';
import { logout } from '@/services/auth';
import { unregisterDeviceFromBackend } from '@/services/notifications';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [leadAlerts, setLeadAlerts] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const { token, setToken, setUser } = useAuth();

  const handleLogout = async () => {
    // Pehle device unregister karo (push notifications band karne ke liye)
    if (token) {
      await unregisterDeviceFromBackend(token);
      await logout(token);
    }
    // Phir local data clear karo
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('auth_user');
    setToken(null);
    setUser(null);
    router.replace('/login');
  };

  return (
    <ScreenWrapper activeNav="Settings">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <Text style={styles.pageTitle}>Settings</Text>
        <Text style={styles.pageSubtitle}>
          Manage your app preferences and account settings.
        </Text>

        {/* ── Notifications ── */}
        <Text style={styles.sectionLabel}>Notifications</Text>
        <View style={styles.sectionCard}>
          <ToggleRow
            icon="notifications-outline"
            iconBg={Colors.secondaryLight}
            iconColor={Colors.secondary}
            label="Push notifications"
            desc="Receive alerts on your device"
            value={notifications}
            onToggle={() => setNotifications(v => !v)}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="people-outline"
            iconBg="#FEF3C7"
            iconColor="#D97706"
            label="New lead alerts"
            desc="Get notified when a new lead arrives"
            value={leadAlerts}
            onToggle={() => setLeadAlerts(v => !v)}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="mail-outline"
            iconBg="#DBEAFE"
            iconColor="#2563EB"
            label="Email updates"
            desc="Weekly summary and product news"
            value={emailUpdates}
            onToggle={() => setEmailUpdates(v => !v)}
          />
        </View>

        {/* ── Appearance ── */}
        {/* <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.sectionCard}>
          <ToggleRow
            icon="moon-outline"
            iconBg="#EDE9FE"
            iconColor="#7C3AED"
            label="Dark mode"
            desc="Switch to dark theme"
            value={darkMode}
            onToggle={() => setDarkMode(v => !v)}
          />
        </View> */}

        {/* ── Privacy ── */}
        <Text style={styles.sectionLabel}>Privacy</Text>
        <View style={styles.sectionCard}>
          <ToggleRow
            icon="bar-chart-outline"
            iconBg={Colors.secondaryLight}
            iconColor={Colors.secondary}
            label="Usage analytics"
            desc="Help improve Wapply with anonymous data"
            value={analytics}
            onToggle={() => setAnalytics(v => !v)}
          />
          <View style={styles.divider} />
          <LinkRow
            icon="document-text-outline"
            iconBg="#DBEAFE"
            iconColor="#2563EB"
            label="Privacy policy"
            onPress={() => { }}
          />
          <View style={styles.divider} />
          <LinkRow
            icon="shield-checkmark-outline"
            iconBg={Colors.secondaryLight}
            iconColor={Colors.secondary}
            label="Terms of service"
            onPress={() => { }}
          />
        </View>

        {/* ── Support ── */}
        <Text style={styles.sectionLabel}>Support</Text>
        <View style={styles.sectionCard}>
          <LinkRow
            icon="help-circle-outline"
            iconBg="#FEF3C7"
            iconColor="#D97706"
            label="Help center"
            onPress={() => { }}
          />
          <View style={styles.divider} />
          <LinkRow
            icon="chatbubble-outline"
            iconBg="#DBEAFE"
            iconColor="#2563EB"
            label="Contact support"
            onPress={() => { }}
          />
          <View style={styles.divider} />
          <LinkRow
            icon="star-outline"
            iconBg="#FEF3C7"
            iconColor="#D97706"
            label="Rate the app"
            onPress={() => { }}
          />
        </View>

        {/* ── Account ── */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.sectionCard}>
          <LinkRow
            icon="person-outline"
            iconBg={Colors.secondaryLight}
            iconColor={Colors.secondary}
            label="Edit profile"
            onPress={() => router.push('/(tabs)/profile')}
          />
          <View style={styles.divider} />
          <LinkRow
            icon="card-outline"
            iconBg={Colors.secondaryLight}
            iconColor={Colors.secondary}
            label="Subscription & billing"
            onPress={() => router.push('/(tabs)/subscription')}
          />
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert(
                'Delete account?',
                'All your data will be permanently deleted. This cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive' },
                ]
              )
            }
          >
            <View style={[styles.menuIcon, { backgroundColor: Colors.dangerLight }]}>
              <Ionicons name="trash-outline" size={18} color={Colors.danger} />
            </View>
            <Text style={[styles.menuLabel, { color: Colors.danger }]}>Delete account</Text>
            <Ionicons name="chevron-forward" size={15} color={Colors.danger} style={{ opacity: 0.5 }} />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.8}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.version}>Wapply v1.0.0</Text>

      </ScrollView>
    </ScreenWrapper>
  );
}

// ── Toggle Row ───────────────────────────────────────────────────────────────
function ToggleRow({
  icon, iconBg, iconColor, label, desc, value, onToggle,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string; iconColor: string;
  label: string; desc: string;
  value: boolean; onToggle: () => void;
}) {
  return (
    <View style={styles.menuItem}>
      <View style={[styles.menuIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={styles.menuTextWrap}>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: Colors.border, true: Colors.secondaryLight }}
        thumbColor={value ? Colors.secondary : Colors.neutralLight}
      />
    </View>
  );
}

// ── Link Row ─────────────────────────────────────────────────────────────────
function LinkRow({
  icon, iconBg, iconColor, label, onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconBg: string; iconColor: string;
  label: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={onPress}>
      <View style={[styles.menuIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[styles.menuLabel, { flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={15} color={Colors.neutralLight} />
    </TouchableOpacity>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 36 },

  pageTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    marginBottom: 20,
  },

  sectionLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },

  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 18,
    ...Shadow.card,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  menuTextWrap: { flex: 1 },
  menuLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  menuDesc: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 62,
  },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.md,
    paddingVertical: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.danger,
  },

  version: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});