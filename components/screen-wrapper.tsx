/**
 * ScreenWrapper — shared layout for every tab screen.
 * Header: hamburger + logo + notification bell + avatar dropdown
 * Drawer: slide-in nav
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Animated,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, Shadow } from '@/constants/theme';
import * as SecureStore from 'expo-secure-store';
import { getLeads, Lead } from '@/services/leads';

const NAV_ITEMS = [
  { label: 'Overview', icon: 'grid-outline' as const, route: '/(tabs)' },
  { label: 'Leads', icon: 'people-outline' as const, route: '/(tabs)/leads' },
  { label: 'Analytics', icon: 'bar-chart-outline' as const, route: '/(tabs)/analytics' },
  { label: 'Subscription', icon: 'card-outline' as const, route: '/(tabs)/subscription' },
  { label: 'Settings', icon: 'settings-outline' as const, route: '/(tabs)/settings' },
];

type Props = {
  children: React.ReactNode;
  activeNav: string;
};

export default function ScreenWrapper({ children, activeNav }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-240)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const openDrawer = () => {
    slideAnim.setValue(-240);
    overlayAnim.setValue(0);
    setDrawerOpen(true);
    requestAnimationFrame(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const closeDrawer = (onDone?: () => void) => {
    requestAnimationFrame(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -240,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setDrawerOpen(false);
        if (onDone) onDone();
      });
    });
  };

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLeads, setNotifLeads] = useState<Lead[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readIds, setReadIds] = useState<number[]>([]);
  const [userInitial, setUserInitial] = useState('');

  const fetchNotifications = useCallback(async () => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (!token) return;

    // Get user initial
    const userStr = await SecureStore.getItemAsync('auth_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      const name = user?.name || user?.email || '';
      setUserInitial(name.charAt(0).toUpperCase());
    }

    const result = await getLeads(token, { per_page: 5 });
    if (result.success) {
      setNotifLeads(result.data);
      const stored = await SecureStore.getItemAsync('notif_read_ids');
      const ids: number[] = stored ? JSON.parse(stored) : [];
      setReadIds(ids);
      const unread = result.data.filter((l) => !ids.includes(l.id)).length;
      setUnreadCount(unread);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async () => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) {
      // Call API to mark notifications as read
      await fetch('https://web.wapply.ai/api/v1/user/lead-notifications/read', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
    }
    const allIds = notifLeads.map((l) => l.id);
    await SecureStore.setItemAsync('notif_read_ids', JSON.stringify(allIds));
    setReadIds(allIds);
    setUnreadCount(0);
    setNotifOpen(false);
    router.push('/(tabs)/leads');
  };

  const timeAgo = (dateStr: string) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => { setProfileOpen(false); setNotifOpen(false); openDrawer(); }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.menuBtn}
        >
          <Ionicons name="menu" size={24} color={Colors.text} />
        </TouchableOpacity>

        <View pointerEvents="none" style={styles.headerLogoWrapper}>
          <Image
            source={require('../assets/images/waaply-logo.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.headerRight}>
          {/* Notification Bell */}
          <View style={styles.notifWrapper}>
            <TouchableOpacity
              onPress={() => { setProfileOpen(false); setNotifOpen(v => !v); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.8}
              style={styles.notifBtn}
            >
              <Ionicons name="notifications-outline" size={22} color={Colors.text} />
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {notifOpen && (
              <View style={styles.notifDropdown}>
                <Text style={styles.notifTitle}>Lead notifications</Text>
                <View style={styles.notifDivider} />
                {notifLeads.length === 0 ? (
                  <Text style={styles.notifEmpty}>No new leads yet.</Text>
                ) : (
                  <ScrollView style={{ maxHeight: 220 }} showsVerticalScrollIndicator={false}>
                    {notifLeads.map((lead) => (
                      <View key={lead.id} style={styles.notifItem}>
                        <Text style={[
                          styles.notifLeadName,
                          !readIds.includes(lead.id) && styles.notifLeadNameUnread,
                        ]}>
                          {lead.name || lead.email || `Lead #${lead.id}`}
                        </Text>
                        <Text style={styles.notifLeadMeta}>
                          {lead.chatbot?.name || 'Wapply'} · {timeAgo(lead.created_at)}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                )}
                <View style={styles.notifDivider} />
                <TouchableOpacity style={styles.notifMarkBtn} onPress={handleMarkAsRead} activeOpacity={0.8}>
                  <Text style={styles.notifMarkBtnText}>Mark as read & view leads</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Avatar */}
          <View style={styles.profileWrapper}>
            <TouchableWithoutFeedback
              onPress={() => { closeDrawer(); setNotifOpen(false); setProfileOpen(v => !v); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <View style={styles.avatar}>
                {userInitial ? (
                  <Text style={styles.avatarText}>{userInitial}</Text>
                ) : (
                  <Ionicons name="person" size={18} color={Colors.neutral} />
                )}
              </View>
            </TouchableWithoutFeedback>

            {profileOpen && (
              <View style={styles.profileDropdown}>
                <TouchableOpacity style={styles.profileItem} onPress={() => { setProfileOpen(false); router.push('/(tabs)/profile'); }} activeOpacity={0.7}>
                  <View style={styles.profileItemIcon}>
                    <Ionicons name="person-outline" size={16} color={Colors.neutral} />
                  </View>
                  <Text style={styles.profileItemText}>Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.profileItem} onPress={() => { setProfileOpen(false); router.push('/(tabs)/settings'); }} activeOpacity={0.7}>
                  <View style={styles.profileItemIcon}>
                    <Ionicons name="settings-outline" size={16} color={Colors.neutral} />
                  </View>
                  <Text style={styles.profileItemText}>Settings</Text>
                </TouchableOpacity>

                <View style={styles.dropdownDivider} />

                <TouchableOpacity
                  style={styles.profileItem}
                  onPress={async () => {
                    setProfileOpen(false);
                    await SecureStore.deleteItemAsync('auth_token');
                    await SecureStore.deleteItemAsync('auth_user');
                    router.replace('/login');
                  }}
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
      </View>

      {/* ── Screen Content ── */}
      {children}

      {/* ── Hamburger Drawer ── */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="none"
        onRequestClose={() => closeDrawer()}
      >
        {/*
          Modal opens in its own native window, so it does NOT inherit
          insets from the SafeAreaProvider higher up the tree — on some
          platforms useSafeAreaInsets() silently returns stale/zero values
          in here. Wrapping the Modal's content in its own SafeAreaProvider
          gives it a fresh, correct insets context on BOTH iOS and Android,
          so we need no Platform.OS branching at all.
        */}
        <SafeAreaProvider>
          <View style={styles.drawerOverlayContainer}>
            {/* Dimmed background — fades in/out */}
            <Animated.View
              style={[StyleSheet.absoluteFill, styles.drawerOverlay, { opacity: overlayAnim }]}
              pointerEvents="none"
            />
            {/* Tap outside to close */}
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => closeDrawer()}
            />
            {/* Drawer panel — slides in/out */}
            <Animated.View
              style={[styles.drawer, { transform: [{ translateX: slideAnim }] }]}
            >
              <TouchableOpacity activeOpacity={1}>
                <DrawerHeader />

                <View style={styles.drawerDivider} />

                {NAV_ITEMS.map((item) => {
                  const isActive = item.label === activeNav;
                  return (
                    <TouchableOpacity
                      key={item.label}
                      style={[styles.drawerItem, isActive && styles.drawerItemActive]}
                      activeOpacity={0.7}
                      onPress={() => {
                        closeDrawer(() => {
                          if (item.route) router.push(item.route as any);
                        });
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
            </Animated.View>
          </View>
        </SafeAreaProvider>
      </Modal>

    </SafeAreaView>
  );
}

// Separate component so useSafeAreaInsets() reads from the fresh
// SafeAreaProvider mounted just above it inside the Modal — this
// is what makes the value correct and consistent on both platforms.
function DrawerHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.drawerHeader, { paddingTop: insets.top }]}>
      <Image
        source={require('../assets/images/waaply-logo.png')}
        style={styles.drawerLogo}
        resizeMode="contain"
      />
    </View>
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
    height: 64,
    backgroundColor: Colors.surface,
    borderBottomColor: Colors.border,
    borderBottomWidth: 1,
    zIndex: 100,
  },
  headerLogo: {
    width: 150,
    height: 90,
  },

  menuBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 1000,
  },

  notifWrapper: {
    position: 'relative',
    zIndex: 1001,
  },

  notifBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },

  notifBadgeText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 9,
    color: '#fff',
  },

  notifDropdown: {
    position: 'absolute',
    top: 44,
    right: -55,
    width: 260,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingTop: 14,
    paddingBottom: 0,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.dropdown,
  },

  notifTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.text,
    paddingHorizontal: 14,
    marginBottom: 10,
  },

  notifDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  notifItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  notifLeadName: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 2,
  },

  notifLeadNameUnread: {
    fontFamily: 'Manrope_700Bold',
  },

  notifLeadMeta: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },

  notifEmpty: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
    paddingHorizontal: 14,
    paddingVertical: 16,
    textAlign: 'center',
  },

  notifMarkBtn: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
  },

  notifMarkBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.secondary,
  },

  profileWrapper: {
    position: 'relative',
    zIndex: 1000,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },

  avatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: '#fff',
    fontWeight: '900',
  },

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

  drawerOverlayContainer: {
    flex: 1,
  },

  drawerOverlay: {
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
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },

  drawerLogo: {
    width: 140,
    height: 85,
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
  headerLogoWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});