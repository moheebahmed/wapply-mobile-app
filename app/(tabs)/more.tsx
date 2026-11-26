import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { getDashboard } from '@/services/dashboard';

type MenuItem = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  route: string | null;
  badge?: string;
  iconBg: string;
  iconColor: string;
};

const MENU_SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Main',
    items: [
      { label: 'Overview', icon: 'grid-outline', route: '/(tabs)', iconBg: Colors.secondaryLight, iconColor: Colors.secondary },
      { label: 'Leads', icon: 'people-outline', route: '/(tabs)/leads', iconBg: '#FEF3C7', iconColor: '#D97706' },
      { label: 'Analytics', icon: 'bar-chart-outline', route: '/(tabs)/analytics', iconBg: '#EDE9FE', iconColor: '#7C3AED' },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Subscription', icon: 'card-outline', route: '/(tabs)/subscription', iconBg: Colors.secondaryLight, iconColor: Colors.secondary },
      { label: 'Settings', icon: 'settings-outline', route: '/(tabs)/settings', iconBg: Colors.neutralBgAlt, iconColor: Colors.neutral },
      { label: 'Help & Support', icon: 'help-circle-outline', route: null, iconBg: '#DBEAFE', iconColor: '#2563EB' },
    ],
  },
];

export default function MoreScreen() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [displayEmail, setDisplayEmail] = useState('');
  const [initials, setInitials] = useState('');
  const [planName, setPlanName] = useState('');

  useEffect(() => {
    if (user) {
      const name = user.name || 'User';
      const email = user.email || 'user@wapply.co';
      setDisplayName(name);
      setDisplayEmail(email);
      const initial = name
        .split(' ')
        .map((w: string) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 1);
      setInitials(initial);
    }

    // Fetch plan from dashboard
    (async () => {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) return;
      const result = await getDashboard(token);
      if (result.success) {
        setPlanName(result.data.subscription?.plan?.name ?? 'Free');
      }
    })();
  }, [user]);

  return (
    <ScreenWrapper activeNav="More">
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User card */}
        <View style={styles.userCard}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{displayName}</Text>
            <Text style={styles.userEmail}>{displayEmail}</Text>
          </View>
          {!!planName && (
            <View style={styles.planBadge}>
              <Text style={styles.planBadgeText}>{planName}</Text>
            </View>
          )}
        </View>

        {/* Menu sections */}
        {MENU_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, idx) => (
                <React.Fragment key={item.label}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.7}
                    onPress={() => { if (item.route) router.push(item.route as any); }}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: item.iconBg }]}>
                      <Ionicons name={item.icon} size={18} color={item.iconColor} />
                    </View>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.badge ? (
                      <View style={styles.badgeWrap}>
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    ) : (
                      <Ionicons name="chevron-forward" size={15} color={Colors.neutralLight} />
                    )}
                  </TouchableOpacity>
                  {idx < section.items.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.8}
          onPress={async () => {
            await SecureStore.deleteItemAsync('auth_token');
            await SecureStore.deleteItemAsync('auth_user');
            router.replace('/login');
          }}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Wapply v1.0.0</Text>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 32 },

  // User card
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 20,
    gap: 14,
  },
  userAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.primaryFg,
  },
  userInfo: { flex: 1 },
  userName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: Colors.primaryFg,
    marginBottom: 2,
  },
  userEmail: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },

  planBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  planBadgeText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 12,
    color: '#fff',
  },

  // Sections
  section: { marginBottom: 16 },
  sectionTitle: {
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
    ...Shadow.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 62,
  },
  badgeWrap: {
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
    color: Colors.textSub,
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.md,
    paddingVertical: 14,
    marginBottom: 16,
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