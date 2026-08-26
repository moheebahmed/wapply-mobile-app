import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import ScreenWrapper from '@/components/screen-wrapper';

const MENU_ITEMS = [
  { label: 'Overview',       icon: 'grid-outline' as const,            route: '/(tabs)' },
  { label: 'Chatbots',       icon: 'chatbubble-ellipses-outline' as const, route: '/(tabs)/chatbots' },
  { label: 'Leads',          icon: 'people-outline' as const,           route: '/(tabs)/leads' },
  { label: 'Analytics',      icon: 'bar-chart-outline' as const,        route: '/(tabs)/analytics' },
  { label: 'Knowledge base', icon: 'book-outline' as const,             route: null },
  { label: 'Integrations',   icon: 'git-network-outline' as const,      route: null },
  { label: 'Subscription',   icon: 'card-outline' as const,             route: null },
];

export default function MoreScreen() {
  return (
    <ScreenWrapper activeNav="More">
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>More</Text>

        {MENU_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => { if (item.route) router.push(item.route as any); }}
          >
            <Ionicons name={item.icon} size={20} color="#374151" style={styles.menuIcon} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 20 },
  heading: { fontSize: 22, fontWeight: '700', color: '#111111', marginBottom: 20 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#ffffff', borderRadius: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb',
  },
  menuIcon: { marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 15, color: '#111111', fontWeight: '500' },
});
