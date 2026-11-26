import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { DashboardData, getDashboard } from '@/services/dashboard';
import { createPortalLink } from '@/services/auth';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Linking } from 'react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function OverviewScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [userName, setUserName] = useState('');
  const [creatingChatbot, setCreatingChatbot] = useState(false);

  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const token = await SecureStore.getItemAsync('auth_token');
      const userStr = await SecureStore.getItemAsync('auth_user');

      if (!token) {
        router.replace('/login');
        return;
      }

      // Get username
      if (userStr) {
        const user = JSON.parse(userStr);
        setUserName(user?.name || user?.email || '');
      }

      const result = await getDashboard(token);

      // console.log('Dashboard API response:', JSON.stringify(result, null, 2));

      if (result.success) {
        // console.log('Setting data:', result.data.counts);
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

  const handleCreateChatbot = async () => {
    try {
      setCreatingChatbot(true);
      const token = await SecureStore.getItemAsync('auth_token');
      //console.log('Token:', it token ? `${token.substring(0, 20)}...` : 'NULL'); //
      if (!token) {
        router.replace('/login');
        return;
      }

      const result = await createPortalLink(token);
      //   console.log('Portal link result:', JSON.stringify(result, null, 2));
      if (result.success) {
        //   console.log('Redirect URL:', result.redirect_url);
        Linking.openURL(result.redirect_url);
      } else {
        // console.log('Error:', result.error);
        if (result.error.status === 401) {
          await SecureStore.deleteItemAsync('auth_token');
          router.replace('/login');
          return;
        }
        Alert.alert('Error', result.error.message);
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setCreatingChatbot(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Loading state
  if (loading) {
    return (
      <ScreenWrapper activeNav="Overview">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.secondary} />
          <Text style={styles.loadingText}>Loading dashboard…</Text>
        </View>
      </ScreenWrapper>
    );
  }

  // Error state
  if (error && !data) {
    return (
      <ScreenWrapper activeNav="Overview">
        <View style={styles.centered}>
          <View style={styles.errorIcon}>
            <Ionicons name="wifi-outline" size={32} color={Colors.danger} />
          </View>
          <Text style={styles.errorTitle}>Could not load dashboard</Text>
          <Text style={styles.errorSub}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchDashboard()} activeOpacity={0.85}>
            <Ionicons name="refresh-outline" size={16} color={Colors.primaryFg} />
            <Text style={styles.retryBtnText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  const chatbots = data?.counts?.chatbots ?? 0;
  const leads = data?.counts?.leads ?? 0;
  const messages = data?.usage?.messages ?? 0;
  const plan = data?.subscription?.plan?.name ?? 'Free';
  const planStatus = data?.subscription?.status ?? 'active';
  const renewsAt = data?.subscription?.current_period_ends_at ?? '';

  return (
    <ScreenWrapper activeNav="Overview">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchDashboard(true)}
            colors={[Colors.secondary]}
            tintColor={Colors.secondary}
          />
        }
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={styles.greeting}>
              Good to see you{userName ? `, ${userName.split(' ')[0]}` : ''}
            </Text>
            <Text style={styles.greetingSub}>
              Here's what's happening across your chatbots.
            </Text>
          </View>
        </View>

        {/* Create chatbot button */}
        <TouchableOpacity
          style={styles.createBtn}
          activeOpacity={0.85}
          onPress={handleCreateChatbot}
          disabled={creatingChatbot}
        >
          <View style={styles.createBtnIcon}>
            {creatingChatbot ? (
              <ActivityIndicator size="small" color={Colors.secondary} />
            ) : (
              <Ionicons name="add" size={16} color={Colors.secondary} />
            )}
          </View>
          <Text style={styles.createBtnText}>
            {creatingChatbot ? 'Please wait…' : 'Create chatbot'}
          </Text>
        </TouchableOpacity>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="Chatbots" value={String(chatbots)} icon="chatbubble-ellipses" robotIcon />
          <StatCard label="Leads" value={String(leads)} icon="people" note="This month" />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="AI Messages" value={String(messages)} icon="sparkles" note=" " style={{ flex: 1, maxWidth: '48%' }} aiIcon />
        </View>

        {/* Subscription card */}
        <View style={styles.subCard}>
          <View style={styles.subCardLeft}>
            <Text style={styles.subCardLabel}>Current Plan</Text>
            <Text style={styles.subCardPlan}>{plan}</Text>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>
                {planStatus.charAt(0).toUpperCase() + planStatus.slice(1)}
              </Text>
            </View>
            {!!renewsAt && (
              <Text style={styles.renewsText}>
                Renews {new Date(renewsAt).toLocaleDateString()}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.upgradeBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/(tabs)/subscription')}
          >
            <Text style={styles.upgradeBtnText}>Upgrade</Text>
          </TouchableOpacity>
        </View>

        {/* Recent chatbots */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your chatbots</Text>
            <TouchableOpacity style={styles.viewAllBtn}>
              <Text style={styles.viewAll}>View all</Text>
              <Ionicons
                name="arrow-forward"
                size={13}
                color={Colors.secondary}
                style={{ marginTop: 4 }}
              />
            </TouchableOpacity>
          </View>

          {data?.recent_chatbots && data.recent_chatbots.length > 0 ? (
            data.recent_chatbots.map((bot) => (
              <View key={bot.id} style={styles.chatbotRow}>
                <View style={styles.chatbotIcon}>
                  <Ionicons name="chatbubble-ellipses-outline" size={16} color={Colors.secondary} />
                </View>
                <Text style={styles.chatbotName}>{bot.name}</Text>
                <View style={[
                  styles.statusBadge,
                  bot.status === 'published' ? styles.statusPublished : styles.statusDraft,
                ]}>
                  <Text style={[
                    styles.statusText,
                    bot.status === 'published' ? styles.statusTextPublished : styles.statusTextDraft,
                  ]}>
                    {bot.status}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="chatbubble-ellipses-outline" size={26} color={Colors.secondary} />
              </View>
              <Text style={styles.emptyTitle}>No chatbots yet</Text>
              <Text style={styles.emptySubtitle}>
                Create your first AI chatbot and start collecting qualified leads.
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                activeOpacity={0.85}
                onPress={handleCreateChatbot}
                disabled={creatingChatbot}
              >
                {creatingChatbot ? (
                  <ActivityIndicator size="small" color={Colors.primaryFg} />
                ) : (
                  <Ionicons name="add" size={16} color={Colors.primaryFg} />
                )}
                <Text style={styles.emptyBtnText}>
                  {creatingChatbot ? 'Please wait…' : 'Create chatbot'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Recent leads */}
        <View style={[styles.sectionCard, { marginBottom: 28 }]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent leads</Text>
            <TouchableOpacity style={styles.viewAllBtn} onPress={() => router.push('/(tabs)/leads')}>
              <Text style={styles.viewAll}>View all</Text>
              <Ionicons
                name="arrow-forward"
                size={13}
                color={Colors.secondary}
                style={{ marginTop: 4 }}
              />
            </TouchableOpacity>
          </View>

          {data?.recent_leads && data.recent_leads.length > 0 ? (
            data.recent_leads.map((lead) => (
              <View key={lead.id} style={styles.leadRow}>
                <View style={styles.leadAvatar}>
                  <Text style={styles.leadAvatarText}>
                    {lead.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.leadInfo}>
                  <Text style={styles.leadName}>{lead.name}</Text>
                  <Text style={styles.leadEmail}>{lead.email}</Text>
                </View>
                <Text style={styles.leadDate}>
                  {new Date(lead.created_at).toLocaleDateString()}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyLeads}>
              <Ionicons name="people-outline" size={32} color={Colors.neutralLight} />
              <Text style={styles.emptyLeadsText}>New leads will appear here.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

function StatCard({
  label, value, icon, note, style, robotIcon, aiIcon,
}: {
  label: string; value: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  note?: string;
  style?: object;
  robotIcon?: boolean;
  aiIcon?: boolean;
}) {
  return (
    <View style={[styles.statCard, style]}>
      <View style={styles.statIconWrap}>
        {robotIcon
          ? <MaterialCommunityIcons name="robot" size={16} color={Colors.secondary} />
          : aiIcon
            ? <MaterialCommunityIcons name="forum" size={16} color={Colors.secondary} />
            : <Ionicons name={icon} size={16} color={Colors.secondary} />
        }
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {note ? <Text style={styles.statNote}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },

  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },

  loadingText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.textSub,
    marginTop: 8,
  },

  errorIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  errorTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 17,
    color: Colors.text,
    textAlign: 'center',
  },

  errorSub: {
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
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 8,
  },

  retryBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.primaryFg,
  },

  greetingRow: {
    marginBottom: 16,
  },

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

  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
    minHeight: 110,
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

  statCardPlaceholder: {
    flex: 1,
  },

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

  subCardLeft: {
    gap: 4,
    flex: 1,
  },
  subCardLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
  subCardPlan: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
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

  renewsText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10.5,
    paddingTop: 3,
    color: 'rgba(255,255,255,0.5)',
  },

  upgradeBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: Radius.pill,
    paddingVertical: 10,
    marginTop: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.primaryFg,
  },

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

  // Chatbot row
  chatbotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  chatbotIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  chatbotName: {
    flex: 1,
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.text,
  },

  statusBadge: {
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },

  statusPublished: {
    backgroundColor: Colors.secondaryLight,
  },

  statusDraft: {
    backgroundColor: Colors.neutralBgAlt,
  },

  statusText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
  },

  statusTextPublished: {
    color: Colors.secondaryDark,
  },

  statusTextDraft: {
    color: Colors.textMuted,
  },

  // Lead row
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  leadAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  leadAvatarText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.secondaryDark,
  },

  leadInfo: {
    flex: 1,
  },

  leadName: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },

  leadEmail: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },

  leadDate: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },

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
    paddingHorizontal: 20,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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

  emptyLeads: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  emptyLeadsText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});