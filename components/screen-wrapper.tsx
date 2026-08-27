/**
 * ScreenWrapper — shared layout for every tab screen.
 * Header: hamburger + logo + avatar dropdown
 * Drawer: slide-in nav
 */

import React, { useState } from 'react';
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, Shadow } from '@/constants/theme';

const NAV_ITEMS = [
  { label: 'Overview',       icon: 'grid-outline' as const,               route: '/(tabs)' },
  { label: 'Chatbots',       icon: 'chatbubble-ellipses-outline' as const, route: '/(tabs)/chatbots' },
  { label: 'Leads',          icon: 'people-outline' as const,              route: '/(tabs)/leads' },
  { label: 'Analytics',      icon: 'bar-chart-outline' as const,           route: '/(tabs)/analytics' },
  { label: 'Knowledge base', icon: 'book-outline' as const,                route: '/(tabs)/knowledge-base' },
  { label: 'Integrations',   icon: 'git-network-outline' as const,         route: '/(tabs)/integrations' },
  { label: 'Subscription',   icon: 'card-outline' as const,                route: '/(tabs)/subscription' },
];

type Props = {
  children: React.ReactNode;
  activeNav: string;
};

export default function ScreenWrapper({ children, activeNav }: Props) {
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => { setProfileOpen(false); setDrawerOpen(true); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.menuBtn}
        >
          <Ionicons name="menu" size={24} color={Colors.text} />
        </TouchableOpacity>

        <Image
          source={require('../assets/images/waaply-logo.png')}
          style={styles.headerLogo}
          resizeMode="contain"
        />

        <View style={styles.profileWrapper}>
          <TouchableOpacity
            onPress={() => { setDrawerOpen(false); setProfileOpen(v => !v); }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            activeOpacity={0.8}
          >
            <View style={styles.avatar}>
              <Ionicons name="person" size={18} color={Colors.neutral} />
            </View>
          </TouchableOpacity>

          {profileOpen && (
            <View style={styles.profileDropdown}>
              <TouchableOpacity style={styles.profileItem} onPress={() => { setProfileOpen(false); router.push('/(tabs)/profile'); }} activeOpacity={0.7}>
                <View style={styles.profileItemIcon}>
                  <Ionicons name="person-outline" size={16} color={Colors.neutral} />
                </View>
                <Text style={styles.profileItemText}>Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.profileItem} onPress={() => setProfileOpen(false)} activeOpacity={0.7}>
                <View style={styles.profileItemIcon}>
                  <Ionicons name="settings-outline" size={16} color={Colors.neutral} />
                </View>
                <Text style={styles.profileItemText}>Settings</Text>
              </TouchableOpacity>

              <View style={styles.dropdownDivider} />

              <TouchableOpacity
                style={styles.profileItem}
                onPress={() => { setProfileOpen(false); router.replace('/login'); }}
                activeOpacity={0.7}
              >
                <View style={styles.profileItemIcon}>
                  <Ionicons name="log-out-outline" size={16} color={Colors.danger} />
                </View>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* ── Screen Content ── */}
      {children}

      {/* ── Hamburger Drawer ── */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <TouchableOpacity
          style={styles.drawerOverlay}
          activeOpacity={1}
          onPress={() => setDrawerOpen(false)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.drawer}>
            {/* Drawer header */}
            <View style={styles.drawerHeader}>
              <Image
                source={require('../assets/images/waaply-logo.png')}
                style={styles.drawerLogo}
                resizeMode="contain"
              />
            </View>

            <View style={styles.drawerDivider} />

            {NAV_ITEMS.map((item) => {
              const isActive = item.label === activeNav;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.drawerItem, isActive && styles.drawerItemActive]}
                  activeOpacity={0.7}
                  onPress={() => {
                    setDrawerOpen(false);
                    if (item.route) router.push(item.route as any);
                  }}
                >
                  <View style={[styles.drawerIconWrap, isActive && styles.drawerIconWrapActive]}>
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={isActive ? Colors.secondary : Colors.neutral}
                    />
                  </View>
                  <Text style={[styles.drawerItemText, isActive && styles.drawerItemTextActive]}>
                    {item.label}
                  </Text>
                  {isActive && (
                    <View style={styles.drawerActiveDot} />
                  )}
                </TouchableOpacity>
              );
            })}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.neutralBg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 5,
    backgroundColor: Colors.surface,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
    zIndex: 100,
  },
  menuBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogo: {
    width: 80,
    height: 60,
  },

  // Avatar
  profileWrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },

  // Profile dropdown
  profileDropdown: {
    position: 'absolute',
    top: 44,
    right: 0,
    width: 175,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 10,
  },
  profileItemIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileItemText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  logoutText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.danger,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: Colors.neutralBgAlt,
    marginVertical: 4,
  },

  // Drawer
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 240,
    backgroundColor: Colors.surface,
    paddingTop: 0,
    ...Shadow.dropdown,
  },
  drawerHeader: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
  },
  drawerLogo: {
    width: 100,
    height: 40,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 8,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 8,
    borderRadius: Radius.md,
    marginBottom: 2,
    gap: 12,
  },
  drawerItemActive: {
    backgroundColor: Colors.tertiary,
  },
  drawerIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerIconWrapActive: {
    backgroundColor: Colors.secondaryLight,
  },
  drawerItemText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.neutral,
    flex: 1,
  },
  drawerItemTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },
  drawerActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
  },
});
