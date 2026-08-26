/**
 * ScreenWrapper
 * Shared layout used by every tab screen.
 * Includes: SafeArea, top header (hamburger + logo + avatar/profile dropdown), hamburger drawer.
 *
 * Usage:
 *   <ScreenWrapper activeNav="Chatbots">
 *     ... your screen content ...
 *   </ScreenWrapper>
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

const NAV_ITEMS = [
  { label: 'Overview',       route: '/(tabs)' },
  { label: 'Chatbots',       route: '/(tabs)/chatbots' },
  { label: 'Leads',          route: '/(tabs)/leads' },
  { label: 'Analytics',      route: '/(tabs)/analytics' },
  { label: 'Knowledge base', route: null },
  { label: 'Integrations',   route: null },
  { label: 'Subscription',   route: null },
];

type Props = {
  children: React.ReactNode;
  /** Which nav item should appear highlighted in the drawer */
  activeNav: string;
};

export default function ScreenWrapper({ children, activeNav }: Props) {
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>

      {/* ── Header ── */}
      <View style={styles.header}>

        {/* Hamburger */}
        <TouchableOpacity
          onPress={() => { setProfileOpen(false); setDrawerOpen(true); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="menu" size={26} color="#111111" />
        </TouchableOpacity>

        {/* Logo */}
        <Image
          source={require('../assets/images/waaply-logo.png')}
          style={styles.headerLogo}
          resizeMode="contain"
        />

        {/* Avatar + dropdown */}
        <View style={styles.profileWrapper}>
          <TouchableOpacity
            onPress={() => { setDrawerOpen(false); setProfileOpen(v => !v); }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            activeOpacity={0.8}
          >
            <View style={styles.avatar}>
              <Ionicons name="person" size={19} color="#374151" />
            </View>
          </TouchableOpacity>

          {profileOpen && (
            <View style={styles.profileDropdown}>
              <TouchableOpacity style={styles.profileItem} onPress={() => setProfileOpen(false)} activeOpacity={0.7}>
                <Ionicons name="person-outline" size={18} color="#374151" />
                <Text style={styles.profileItemText}>Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.profileItem} onPress={() => setProfileOpen(false)} activeOpacity={0.7}>
                <Ionicons name="settings-outline" size={18} color="#374151" />
                <Text style={styles.profileItemText}>Settings</Text>
              </TouchableOpacity>

              <View style={styles.dropdownDivider} />

              <TouchableOpacity
                style={styles.profileItem}
                onPress={() => { setProfileOpen(false); router.replace('/login'); }}
                activeOpacity={0.7}
              >
                <Ionicons name="log-out-outline" size={18} color="#ef4444" />
                <Text style={styles.logoutItemText}>Logout</Text>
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
                  <Text style={[styles.drawerItemText, isActive && styles.drawerItemTextActive]}>
                    {item.label}
                  </Text>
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
    backgroundColor: '#f9fafb',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 2,
    backgroundColor: '#ffffff',
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1,
    zIndex: 100,
  },
  headerLogo: {
    width: 80,
    height: 60,
  },

  // Profile
  profileWrapper: {
    position: 'relative',
    zIndex: 1000,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  profileDropdown: {
    position: 'absolute',
    top: 46,
    right: 0,
    width: 170,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 10,
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    gap: 10,
  },
  profileItemText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  logoutItemText: {
    fontSize: 14,
    color: '#ef4444',
    fontWeight: '600',
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginVertical: 4,
  },

  // Drawer
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 220,
    backgroundColor: '#ffffff',
    paddingTop: 60,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  drawerItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 8,
    marginBottom: 2,
  },
  drawerItemActive: {
    backgroundColor: '#111111',
  },
  drawerItemText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '400',
  },
  drawerItemTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
