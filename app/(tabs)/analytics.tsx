import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { getAnalytics, AnalyticsData } from '@/services/analytics';

const PERIODS = [
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
];

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState(PERIODS[1]);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = async (days: number, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const token = await SecureStore.getItemAsync('auth_token');

      if (!token) {
        router.replace('/login');
        return;
      }

      const result = await getAnalytics(token, days);

      if (result.success) {
        setData(result.data);
        setError('');
      } else {
        if (result.error.status === 401) {
          await SecureStore.deleteItemAsync('auth_token');
          router.replace('/login');
          return;
        }
        setError(result.error.message);
      }
    } catch (e) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(period.days);
  }, [period]);

  const conversations = data?.totals?.conversations ?? 0;
  const leads = data?.totals?.leads ?? 0;
  const conversion = 0;
  const avgMessages = 0;
  const dailySeries = data?.daily ?? [];
  const perChatbot = data?.chatbots ?? [];

  // Get last 7 days labels from daily_series or fallback
  const barDays = dailySeries.slice(-7).map(d =>
    new Date(d.date).toLocaleDateString('en', { weekday: 'short' })
  );
  const maxConv = Math.max(...dailySeries.slice(-7).map(d => d.conversations), 1);

  return (
    <ScreenWrapper activeNav="Analytics">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchAnalytics(period.days, true)}
            colors={[Colors.secondary]}
            tintColor={Colors.secondary}
          />
        }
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
              key={p.label}
              style={[styles.periodBtn, period.label === p.label && styles.periodBtnActive]}
              onPress={() => setPeriod(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.periodText, period.label === p.label && styles.periodTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Loading */}
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={Colors.secondary} />
            <Text style={styles.loadingText}>Loading analytics…</Text>
          </View>
        ) : error ? (
          <View style={styles.centered}>
            <View style={styles.errorIcon}>
              <Ionicons name="wifi-outline" size={28} color={Colors.danger} />
            </View>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => fetchAnalytics(period.days)} activeOpacity={0.85}>
              <Ionicons name="refresh-outline" size={15} color={Colors.primaryFg} />
              <Text style={styles.retryBtnText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* KPI cards */}
            <View style={styles.kpiRow}>
              <KpiCard label="Conversations" value={String(conversations)} icon="chatbubbles-outline" />
              <KpiCard label="Leads" value={String(leads)} icon="people-outline" />
            </View>
            <View style={[styles.kpiRow, { marginBottom: 16 }]}>
              <KpiCard label="Conversion" value={`${conversion}%`} icon="trending-up-outline" />
              <KpiCard label="Avg. Messages" value={String(avgMessages)} icon="chatbox-outline" />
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
                {dailySeries.slice(-7).map((d, i) => {
                  const height = Math.max((d.conversations / maxConv) * 72, 4);
                  const leadsHeight = Math.max((d.leads / maxConv) * 36, 2);
                  return (
                    <View key={i} style={styles.barCol}>
                      <View style={styles.barStack}>
                        <View style={[styles.barSegment, { backgroundColor: Colors.secondaryLight, height: leadsHeight }]} />
                        <View style={[styles.barSegment, { backgroundColor: Colors.secondary, height }]} />
                      </View>
                      <Text style={styles.barDay}>
                        {new Date(d.date).toLocaleDateString('en', { weekday: 'short' })}
                      </Text>
                    </View>
                  );
                })}
                {dailySeries.length === 0 && ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((day) => (
                  <View key={day} style={styles.barCol}>
                    <View style={styles.barStack}>
                      <View style={[styles.barSegment, { backgroundColor: Colors.secondaryLight, height: 4, opacity: 0.3 }]} />
                    </View>
                    <Text style={styles.barDay}>{day}</Text>
                  </View>
                ))}
              </View>

              {dailySeries.length === 0 && (
                <View style={styles.emptyChartNote}>
                  <Text style={styles.emptyChartText}>No activity yet — data will appear once chatbots are live.</Text>
                </View>
              )}
            </View>

            {/* Per chatbot performance */}
            <View style={[styles.chartCard, { marginBottom: 28 }]}>
              <Text style={styles.chartTitle}>Chatbot performance</Text>
              {perChatbot.length > 0 ? (
                perChatbot.map((bot) => (
                  <View key={bot.id} style={styles.botRow}>
                    <View style={styles.botIcon}>
                      <Ionicons name="chatbubble-ellipses-outline" size={15} color={Colors.secondary} />
                    </View>
                    <View style={styles.botInfo}>
                      <Text style={styles.botName}>{bot.name}</Text>
                      <Text style={styles.botStats}>{bot.conversations} chats · {bot.leads} leads</Text>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyPerf}>
                  <View style={styles.emptyPerfIcon}>
                    <Ionicons name="bar-chart-outline" size={26} color={Colors.secondary} />
                  </View>
                  <Text style={styles.emptyPerfTitle}>No activity yet</Text>
                  <Text style={styles.emptyPerfText}>
                    Performance data will appear here once your chatbots start receiving conversations.
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
}

function KpiCard({
  label, value, icon,
}: {
  label: string; value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}) {
  return (
    <View style={styles.kpiCard}>
      <View style={styles.kpiTop}>
        <View style={styles.kpiIconWrap}>
          <Ionicons name={icon} size={16} color={Colors.secondary} />
        </View>
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },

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

  centered: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 10,
  },

  loadingText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
  },

  errorIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
  },

  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },

  retryBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.primaryFg,
  },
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

  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 12,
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

  barsArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 70,
    marginBottom: 4,
    overflow: 'hidden',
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
    justifyContent: 'flex-end',
    gap: 2,
  },
  barSegment: {
    width: '100%',
    borderRadius: 3,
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

  botRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  botIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botInfo: {
    flex: 1,
  },

  botName: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },

  botStats: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },

  // Empty performance
  emptyPerf: {
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingHorizontal: 20,
  },
});