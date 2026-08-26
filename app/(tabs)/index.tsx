import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';

const USERNAME = 'moheeb';

export default function OverviewScreen() {
  return (
    <ScreenWrapper activeNav="Overview">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <Text style={styles.greeting}>Good to see you, {USERNAME}.</Text>
        <Text style={styles.greetingSub}>Here's what is happening across your chatbots.</Text>

        {/* Create chatbot button */}
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85}>
          <Ionicons name="add" size={18} color="#ffffff" />
          <Text style={styles.createBtnText}>Create chatbot</Text>
        </TouchableOpacity>

        {/* Stats cards */}
        <StatCard label="Chatbots" value="0" note="1 available on Free" />
        <StatCard label="Leads this month" value="0" />
        <StatCard label="AI messages" value="0" />

        {/* Subscription card */}
        <View style={styles.subCard}>
          <Text style={styles.subCardLabel}>Subscription</Text>
          <Text style={styles.subCardPlan}>Free</Text>
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeBadgeText}>active</Text>
          </View>
        </View>

        {/* Your chatbots */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your chatbots</Text>
            <TouchableOpacity>
              <Text style={styles.viewAll}>View all →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.emptyChatbots}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="chatbubble-ellipses-outline" size={28} color="#9ca3af" />
            </View>
            <Text style={styles.emptyTitle}>No chatbots yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your first AI chatbot and start collecting{'\n'}qualified leads.
            </Text>
            <TouchableOpacity style={styles.createBtn2} activeOpacity={0.85}>
              <Text style={styles.createBtn2Text}>Create chatbot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent leads */}
        <View style={[styles.sectionCard, { marginBottom: 24 }]}>
          <Text style={styles.sectionTitle}>Recent leads</Text>
          <View style={styles.emptyLeads}>
            <View style={styles.emptyLeadsIconCircle}>
              <Ionicons name="people-outline" size={28} color="#9ca3af" />
            </View>
            <Text style={styles.emptyLeadsText}>New leads will appear here.</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

function StatCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {note ? <Text style={styles.statNote}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16 },

  greeting: { fontSize: 20, fontWeight: '700', color: '#111111', marginBottom: 4 },
  greetingSub: { fontSize: 13, color: '#6b7280', marginBottom: 16 },

  createBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#111111', borderRadius: 999,
    paddingVertical: 11, paddingHorizontal: 20,
    alignSelf: 'flex-start', marginBottom: 20, gap: 6,
  },
  createBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },

  statCard: {
    backgroundColor: '#ffffff', borderRadius: 12,
    padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  statLabel: { fontSize: 12, color: '#6b7280', marginBottom: 6 },
  statValue: { fontSize: 28, fontWeight: '700', color: '#111111' },
  statNote: { fontSize: 11, color: '#9ca3af', marginTop: 2 },

  subCard: {
    backgroundColor: '#ffffff', borderRadius: 12,
    padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  subCardLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  subCardPlan: { fontSize: 18, fontWeight: '700', color: '#111111', marginBottom: 8 },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f0fdf4', borderRadius: 999,
    paddingVertical: 4, paddingHorizontal: 10,
    alignSelf: 'flex-start', gap: 5,
    borderWidth: 1, borderColor: '#bbf7d0',
  },
  activeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#16c77a' },
  activeBadgeText: { fontSize: 12, color: '#15803d', fontWeight: '600' },

  sectionCard: {
    backgroundColor: '#ffffff', borderRadius: 12,
    padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 16,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111111' },
  viewAll: { fontSize: 13, color: '#16a34a', fontWeight: '600' },

  emptyChatbots: { alignItems: 'center', paddingVertical: 20 },
  emptyIconCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#f3f4f6', alignItems: 'center',
    justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: '#111111', marginBottom: 6 },
  emptySubtitle: {
    fontSize: 12, color: '#6b7280',
    textAlign: 'center', marginBottom: 16, lineHeight: 18,
  },
  createBtn2: {
    backgroundColor: '#111111', borderRadius: 999,
    paddingVertical: 11, paddingHorizontal: 28,
  },
  createBtn2Text: { color: '#ffffff', fontSize: 14, fontWeight: '600' },

  emptyLeads: { alignItems: 'center', paddingVertical: 24 },
  emptyLeadsIconCircle: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#f3f4f6', alignItems: 'center',
    justifyContent: 'center', marginBottom: 10,
  },
  emptyLeadsText: { fontSize: 12, color: '#9ca3af' },
});
