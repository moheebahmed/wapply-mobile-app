import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ScreenWrapper from '@/components/screen-wrapper';

const WEEK_DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];

export default function AnalyticsScreen() {
  return (
    <ScreenWrapper activeNav="Analytics">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <Text style={styles.pageTitle}>Analytics</Text>
        <Text style={styles.pageSubtitle}>
          Performance from your chatbots and captured leads.
        </Text>

        {/* Stat card — Conversations */}
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Conversations · 30 days</Text>
          <Text style={styles.statValue}>0</Text>
        </View>

        {/* Stat card — Leads */}
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Leads · 30 days</Text>
          <Text style={styles.statValue}>0</Text>
        </View>

        {/* Stat card — Conversion rate */}
        <View style={[styles.statCard, styles.statCardLast]}>
          <Text style={styles.statLabel}>Conversion rate</Text>
          <Text style={styles.statValue}>0%</Text>
        </View>

        {/* Last 7 days bar chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Last 7 days</Text>

          <View style={styles.barsRow}>
            {WEEK_DAYS.map((day) => (
              <View key={day} style={styles.barCol}>
                {/* Two stacked bars */}
                <View style={styles.barTrack}>
                  <View style={[styles.bar, styles.barGreen]} />
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.bar, styles.barGreenLight]} />
                </View>
                <Text style={styles.barDay}>{day}</Text>
                <Text style={styles.barStat}>0 chats</Text>
                <Text style={styles.barStat}>0 leads</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Chatbot performance */}
        <View style={[styles.chartCard, { marginBottom: 24 }]}>
          <Text style={styles.chartTitle}>Chatbot performance</Text>
          <View style={styles.emptyPerf}>
            <Text style={styles.emptyPerfText}>No chatbot activity yet.</Text>
          </View>
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
  },

  // Heading
  pageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111111',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 16,
  },

  // Stat cards
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statCardLast: {
    marginBottom: 16,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111111',
  },

  // Chart card
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111111',
    marginBottom: 10,
  },

  // Bar chart
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: '70%',
    height: 5,
    backgroundColor: '#16c77a',
    borderRadius: 3,
    marginBottom: 3,
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
  },
  barGreen: {
    backgroundColor: '#16c77a',
  },
  barGreenLight: {
    backgroundColor: '#bbf7d0',
  },
  barDay: {
    fontSize: 10,
    fontWeight: '600',
    color: '#374151',
    marginTop: 6,
    marginBottom: 2,
  },
  barStat: {
    fontSize: 9,
    color: '#9ca3af',
    lineHeight: 13,
  },

  // Empty performance
  emptyPerf: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyPerfText: {
       fontSize: 14,
    color: 'gray',
    textAlign: 'center',
  },
});
