import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';

const USERNAME = 'moheeb';

export default function OverviewScreen() {
  return (
    <ScreenWrapper activeNav="Overview">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={styles.greeting}>Good to see you, {USERNAME} </Text>
            <Text style={styles.greetingSub}>Here's what's happening across your chatbots.</Text>
          </View>
        </View>

        {/* Create chatbot button */}
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85} onPress={() => router.push('/create-chatbot')}>
          <View style={styles.createBtnIcon}>
            <Ionicons name="add" size={16} color={Colors.secondary} />
          </View>
          <Text style={styles.createBtnText}>Create chatbot</Text>
        </TouchableOpacity>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="Chatbots" value="0" icon="chatbubble-ellipses" note="1 on Free" />
          <StatCard label="Leads" value="0" icon="people" note="This month" />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="AI Messages" value="0" icon="sparkles" />
          <StatCard label="Conversion" value="0%" icon="trending-up" />
        </View>

        {/* Subscription card */}
        <View style={styles.subCard}>
          <View style={styles.subCardLeft}>
            <Text style={styles.subCardLabel}>Current Plan</Text>
            <Text style={styles.subCardPlan}>Free</Text>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.upgradeBtn} activeOpacity={0.85}>
            <Text style={styles.upgradeBtnText}>Upgrade</Text>
          </TouchableOpacity>
        </View>

        {/* Your chatbots */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your chatbots</Text>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAll}>View all</Text>
              <Ionicons name="arrow-forward" size={13} color={Colors.secondary} style={{ marginTop: 3 }}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="chatbubble-ellipses-outline" size={26} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyTitle}>No chatbots yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your first AI chatbot and start collecting qualified leads.
            </Text>
            <TouchableOpacity style={styles.emptyBtn} activeOpacity={0.85} onPress={() => router.push('/create-chatbot')}>
              <Ionicons name="add" size={16} color={Colors.primaryFg} />
              <Text style={styles.emptyBtnText}>Create chatbot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent leads */}
        <View style={[styles.sectionCard, { marginBottom: 28 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent leads</Text>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAll}>View all</Text>
              <Ionicons name="arrow-forward" size={13} color={Colors.secondary} style={{ marginTop: 3 }} />
            </TouchableOpacity>
          </View>
          <View style={styles.emptyLeads}>
            <Ionicons name="people-outline" size={32} color={Colors.neutralLight} />
            <Text style={styles.emptyLeadsText}>New leads will appear here.</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

function StatCard({
  label,
  value,
  icon,
  note,
}: {
  label: string;
  value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  note?: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIconWrap}>
        <Ionicons name={icon} size={16} color={Colors.secondary} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {note ? <Text style={styles.statNote}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 24 },

  // Greeting
  greetingRow: { marginBottom: 16 },
  greeting: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.text,
    marginBottom: 4,
  },
  greetingSub: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
  },

  // Create button
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 11,
    paddingHorizontal: 18,
    alignSelf: 'flex-start',
    marginBottom: 20,
    gap: 8,
  },
  createBtnIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(16,185,129,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.primaryFg,
    fontSize: 14,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 26,
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.textSub,
  },
  statNote: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 3,
  },

  // Subscription card
  subCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: 18,
    marginTop: 6,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subCardLeft: { gap: 6 },
  subCardLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
  subCardPlan: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.primaryFg,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderRadius: Radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
  },
  activeBadgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.secondary,
  },
  upgradeBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: Radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  upgradeBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.primaryFg,
  },

  // Section cards
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.text,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAll: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.secondary,
  },

  // Empty state
  emptyState: { alignItems: 'center', paddingVertical: 20 },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  emptyBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.primaryFg,
    fontSize: 13,
  },

  emptyLeads: { alignItems: 'center', paddingVertical: 28, gap: 10 },
  emptyLeadsText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
  },
});
