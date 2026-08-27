import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';

const WEEK_DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
const PERIODS = ['7 days', '30 days', '90 days'];

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState('30 days');

  return (
    <ScreenWrapper activeNav="Analytics">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Heading */}
        <Text style={styles.pageTitle}>Analytics</Text>
        <Text style={styles.pageSubtitle}>
          Performance from your chatbots and captured leads.
        </Text>

        {/* Period selector */}
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodBtn, period === p && styles.periodBtnActive]}
              onPress={() => setPeriod(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* KPI cards */}
        <View style={styles.kpiRow}>
          <KpiCard
            label="Conversations"
            value="0"
            icon="chatbubbles-outline"
            trend={null}
          />
          <KpiCard
            label="Leads"
            value="0"
            icon="people-outline"
            trend={null}
          />
        </View>
        <View style={[styles.kpiRow, { marginBottom: 16 }]}>
          <KpiCard
            label="Conversion"
            value="0%"
            icon="trending-up-outline"
            trend={null}
          />
          <KpiCard
            label="Avg. Messages"
            value="0"
            icon="chatbox-outline"
            trend={null}
          />
        </View>

        {/* Bar chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Last 7 days</Text>
            <View style={styles.legend}>
              <View style={[styles.legendDot, { backgroundColor: Colors.secondary }]} />
              <Text style={styles.legendText}>Chats</Text>
              <View style={[styles.legendDot, { backgroundColor: Colors.secondaryLight }]} />
              <Text style={styles.legendText}>Leads</Text>
            </View>
          </View>

          <View style={styles.barsArea}>
            {WEEK_DAYS.map((day) => (
              <View key={day} style={styles.barCol}>
                <View style={styles.barStack}>
                  <View style={[styles.barSegment, { backgroundColor: Colors.secondaryLight, height: 28 }]} />
                  <View style={[styles.barSegment, { backgroundColor: Colors.secondary, height: 8 }]} />
                </View>
                <Text style={styles.barDay}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Y-axis labels */}
          <View style={styles.emptyChartNote}>
            <Text style={styles.emptyChartText}>No activity yet — data will appear once chatbots are live.</Text>
          </View>
        </View>

        {/* Chatbot performance */}
        <View style={[styles.chartCard, { marginBottom: 28 }]}>
          <Text style={styles.chartTitle}>Chatbot performance</Text>
          <View style={styles.emptyPerf}>
            <View style={styles.emptyPerfIcon}>
              <Ionicons name="bar-chart-outline" size={26} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyPerfTitle}>No activity yet</Text>
            <Text style={styles.emptyPerfText}>
              Performance data will appear here once your chatbots start receiving conversations.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

function KpiCard({
  label,
  value,
  icon,
  trend,
}: {
  label: string;
  value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  trend: null | number;
}) {
  return (
    <View style={styles.kpiCard}>
      <View style={styles.kpiTop}>
        <View style={styles.kpiIconWrap}>
          <Ionicons name={icon} size={16} color={Colors.secondary} />
        </View>
        {trend !== null && (
          <View style={[styles.trendBadge, trend >= 0 ? styles.trendUp : styles.trendDown]}>
            <Ionicons
              name={trend >= 0 ? 'arrow-up' : 'arrow-down'}
              size={10}
              color={trend >= 0 ? Colors.secondaryDark : Colors.danger}
            />
            <Text style={[styles.trendText, { color: trend >= 0 ? Colors.secondaryDark : Colors.danger }]}>
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 24 },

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
    marginBottom: 16,
  },

  // Period selector
  periodRow: {
    flexDirection: 'row',
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.pill,
    padding: 3,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  periodBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
  },
  periodBtnActive: {
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  periodText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.textSub,
  },
  periodTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },

  // KPI cards
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  kpiIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 6,
    gap: 2,
  },
  trendUp: { backgroundColor: Colors.secondaryLight },
  trendDown: { backgroundColor: Colors.dangerLight },
  trendText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
  },
  kpiValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 26,
    color: Colors.text,
    marginBottom: 2,
  },
  kpiLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
    color: Colors.textSub,
  },

  // Chart
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.text,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textSub,
    marginRight: 4,
  },

  // Bars
  barsArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 56,
    marginBottom: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barStack: {
    width: '60%',
    alignItems: 'center',
    gap: 2,
  },
  barSegment: {
    width: '100%',
    borderRadius: 3,
    opacity: 0.5,
  },
  barDay: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 10,
    color: Colors.textSub,
    marginTop: 6,
  },

  emptyChartNote: {
    alignItems: 'center',
    paddingTop: 6,
  },
  emptyChartText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
  },

  // Empty performance
  emptyPerf: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  emptyPerfIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyPerfTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 6,
  },
  emptyPerfText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 18,
  },
});
