
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { getSubscription, Plan, Subscription } from '@/services/subscription'; // adjust path to wherever your api file lives
import { useAuth } from '@/context/AuthContext';

type Billing = 'Monthly' | 'Yearly';

export default function SubscriptionScreen() {
  const { token } = useAuth(); // replace with your actual token source (context/async-storage/etc.)

  const [billing, setBilling] = useState<Billing>('Monthly');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!token) {
      setError('Unauthenticated.');
      setLoading(false);
      return;
    }

    const result = await getSubscription(token);

    if (!result.success) {
      setError(result.error.message);
    } else {
      //console.log('SUBSCRIPTION:', JSON.stringify(result.data.subscription, null, 2));//
      // console.log('PLANS:', JSON.stringify(result.data.plans, null, 2));//
      // console.log('FIRST PLAN FEATURES:', JSON.stringify(result.data.plans?.[0]?.features, null, 2));//
      setError(null);
      setSubscription(result.data.subscription);
      setPlans(result.data.plans);
      if (result.data.subscription?.billing_cycle) {
        setBilling(
          result.data.subscription.billing_cycle.toLowerCase() === 'yearly' ? 'Yearly' : 'Monthly'
        );
      }
    }
  }, [token]);

  useEffect(() => {
    setLoading(true);
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const handleChoose = (plan: Plan, billingType: Billing) => {
    if (subscription && plan.id === subscription.plan.id) return;
    const cycle = billingType.toLowerCase();
    Linking.openURL(`https://web.wapply.ai/register?plan=${plan.slug}&billing_cycle=${cycle}`);
  };

  if (loading) {
    return (
      <ScreenWrapper activeNav="Subscription">
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={Colors.secondary} />
        </View>
      </ScreenWrapper>
    );
  }

  if (error) {
    return (
      <ScreenWrapper activeNav="Subscription">
        <View style={styles.centerState}>
          <Ionicons name="alert-circle-outline" size={32} color={Colors.text} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setLoading(true); fetchData().finally(() => setLoading(false)); }}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper activeNav="Subscription">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* ── Page heading ── */}
        <Text style={styles.sectionTag}>BILLING & PLANS</Text>
        <Text style={styles.pageTitle}>Choose the plan that fits{'\n'}your business</Text>
        <Text style={styles.pageSubtitle}>
          Compare monthly and yearly pricing in one place.{'\n'}
          Your plan is clearly marked.
        </Text>

        {/* ── Current plan pill ── */}
        {subscription && (
          <View style={styles.currentPlanCard}>
            <View style={styles.currentPlanLeft}>
              <Text style={styles.currentPlanLabel}>Current plan</Text>
              <Text style={styles.currentPlanName}>{subscription.plan.name}</Text>
              <Text style={styles.currentPlanRenew}>
                {capitalize(subscription.billing_cycle)} billing · renews{' '}
                {formatDate(subscription.current_period_ends_at)}
              </Text>
            </View>
            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>{capitalize(subscription.status)}</Text>
            </View>
          </View>
        )}

        {/* ── Billing toggle ── */}
        <View style={styles.billingRow}>
          <Text style={styles.allPlansTitle}>All plans</Text>
          <Text style={styles.allPlansSub}>Consistent features and flexible billing for every stage.</Text>
          <View style={styles.billingToggle}>
            {(['Monthly', 'Yearly'] as Billing[]).map((b) => (
              <TouchableOpacity
                key={b}
                style={[styles.billingBtn, billing === b && styles.billingBtnActive]}
                onPress={() => setBilling(b)}
                activeOpacity={0.8}
              >
                <Text style={[styles.billingText, billing === b && styles.billingTextActive]}>
                  {b}
                </Text>
                {b === 'Yearly' && (
                  <View style={styles.saveBadge}>
                    <Text style={styles.saveText}>-20%</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Plan cards (from API) ── */}
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            billing={billing}
            isCurrent={subscription?.plan.id === plan.id}
            onChooseMonthly={() => handleChoose(plan, 'Monthly')}
            onChooseYearly={() => handleChoose(plan, 'Yearly')}
          />
        ))}

        {/* ── Enterprise Card ── */}
        <EnterpriseCard />
      </ScrollView>
    </ScreenWrapper>
  );
}

// ─── helpers ──────────────────────────────────────────────────────────────

function capitalize(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatDate(dateString: string) {
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Backend fields sometimes come back as strings (e.g. Laravel decimal casts
// return "29.00") or can be missing. These keep rendering crash-proof.
function formatPrice(value: number | string | undefined | null) {
  const num = Number(value);
  return isNaN(num) ? '0.00' : num.toFixed(2);
}

function formatCount(value: number | string | undefined | null) {
  const num = Number(value);
  if (isNaN(num)) return '0';
  return num >= 1000 ? `${num / 1000}k` : num.toString();
}

// Turns a raw feature key like "custom_branding" into "Custom Branding".
// Only used as a fallback if the backend doesn't send a readable label.
function humanizeKey(key: string) {
  if (!key) return '';
  return key
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// Picks the best display text for a feature object coming from the API.
// The API returns objects like:
// { id, plan_id, key, enabled, value, created_at, updated_at }
// — not plain strings — so we can't render the object directly.
function featureLabel(feature: PlanFeature) {
  if (feature.value && typeof feature.value === 'string') return feature.value;
  return humanizeKey(feature.key);
}

// ─── types ────────────────────────────────────────────────────────────────
// If these already live in your services/subscription.ts, remove this block
// and just make sure Plan['features'] is typed as PlanFeature[] there.

export interface PlanFeature {
  id: number;
  plan_id: number;
  key: string;
  enabled: boolean;
  value?: string | number | null;
  created_at?: string;
  updated_at?: string;
}

// ─── Plan Card ───────────────────────────────────────────────────────────────

function PlanCard({
  plan,
  billing,
  isCurrent,
  onChooseMonthly,
  onChooseYearly,
}: {
  plan: Plan;
  billing: Billing;
  isCurrent: boolean;
  onChooseMonthly: () => void;
  onChooseYearly: () => void;
}) {
  // Only show features that are actually enabled for this plan
  const visibleFeatures = ((plan.features ?? []) as unknown as PlanFeature[]).filter(
    (f) => f.enabled
  );

  return (
    <View style={[styles.planCard, isCurrent && styles.planCardCurrent]}>
      {/* Plan tag */}
      <View style={styles.planTagRow}>
        <View style={styles.planTagBadge}>
          <Text style={styles.planTagBadgeText}>
            {isCurrent ? 'CURRENT PLAN' : 'AVAILABLE PLAN'}
          </Text>
        </View>
        {isCurrent && (
          <View style={styles.planActiveBadge}>
            <Ionicons name="checkmark-circle" size={13} color={Colors.secondary} />
            <Text style={styles.planActiveBadgeText}>Active</Text>
          </View>
        )}
      </View>

      {/* Plan name + desc */}
      <Text style={styles.planName}>{plan.name}</Text>
      <Text style={styles.planTag}>
        {plan.name === 'Free'
          ? 'Free plan for growing businesses.'
          : plan.name === 'Starter'
            ? 'Starter plan for growing teams efficiently.'
            : plan.name === 'Teams'
              ? 'Pro plan for generating more leads.'
              : ''}
      </Text>

      {/* Pricing */}
      <View style={styles.pricingBlock}>
        {/* Monthly row */}
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Monthly</Text>
          <View style={styles.priceRight}>
            <Text style={[styles.priceAmount, billing === 'Monthly' && styles.priceAmountActive]}>
              USD {formatPrice(plan.monthly_price)}
            </Text>
            <Text style={styles.pricePer}>/month</Text>
          </View>
        </View>

        {/* Yearly row */}
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Yearly</Text>
          <View style={styles.priceRight}>
            <Text style={[styles.priceAmount, billing === 'Yearly' && styles.priceAmountActive]}>
              USD {formatPrice(plan.yearly_price)}
            </Text>
            <Text style={styles.pricePer}>/year</Text>
          </View>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatItem value={formatCount(plan.limits?.chatbots)} label="Chatbots" />
        <View style={styles.statsDivider} />
        <StatItem value={formatCount(plan.limits?.leads)} label="Leads" />
        <View style={styles.statsDivider} />
        <StatItem value={formatCount(plan.limits?.messages)} label="Messages" />
      </View>

      {/* Features */}
      <View style={styles.featuresBlock}>
        {visibleFeatures.map((f) => (
          <View key={f.id} style={styles.featureRow}>
            <Ionicons name="checkmark" size={14} color={Colors.secondary} />
            <Text style={styles.featureText}>{featureLabel(f)}</Text>
          </View>
        ))}
      </View>

      {/* CTA buttons */}
      {isCurrent ? (
        <View style={styles.currentPlanBtn}>
          <Text style={styles.currentPlanBtnText}>Current {billing.toLowerCase()} plan</Text>
        </View>
      ) : (
        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.chooseMonthlyBtn}
            onPress={onChooseMonthly}
            activeOpacity={0.85}
          >
            <Text style={styles.chooseMonthlyText}>Choose monthly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.chooseYearlyBtn}
            onPress={onChooseYearly}
            activeOpacity={0.85}
          >
            <Text style={styles.chooseYearlyText}>Choose yearly</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── Enterprise Card (static — no API-driven data for this tier) ────────────

function EnterpriseCard() {
  return (
    <View style={[styles.planCard, { marginBottom: 28 }]}>
      {/* Tag */}
      <View style={styles.planTagRow}>
        <View style={styles.planTagBadge}>
          <Text style={styles.planTagBadgeText}>FOR LARGER ORGANIZATIONS</Text>
        </View>
      </View>

      {/* Name + desc */}
      <Text style={styles.planName}>Enterprise</Text>
      <Text style={styles.planTag}>
        Tailored capacity, implementation, and support for your organization.
      </Text>

      {/* Custom pricing block */}
      <View style={styles.pricingBlock}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Pricing</Text>
          <View style={styles.priceRight}>
            <View>
              <Text style={[styles.priceAmount, { color: Colors.text, fontSize: 18 }]}>Custom</Text>
              <Text style={[styles.pricePer, { textAlign: 'right' }]}>Talk to our team</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>Custom</Text>
          <Text style={styles.statLabel}>Chatbots</Text>
        </View>
        <View style={styles.statsDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: Colors.secondary }]}>Custom</Text>
          <Text style={styles.statLabel}>Leads</Text>
        </View>
        <View style={styles.statsDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>Custom</Text>
          <Text style={styles.statLabel}>Messages</Text>
        </View>
      </View>

      {/* Features */}
      <View style={styles.featuresBlock}>
        {['Custom usage limits', 'Enterprise onboarding', 'Dedicated support'].map((f) => (
          <View key={f} style={styles.featureRow}>
            <Ionicons name="checkmark" size={14} color={Colors.secondary} />
            <Text style={styles.featureText}>{f}</Text>
          </View>
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.chooseMonthlyBtn}
        activeOpacity={0.85}
        onPress={() => Linking.openURL('https://wapply.ai/contact-us/')}
      >
        <Text style={styles.chooseMonthlyText}>Contact sales</Text>
      </TouchableOpacity>
    </View>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },

  // Heading
  sectionTag: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
    color: Colors.secondary,
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  pageTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    lineHeight: 30,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    lineHeight: 19,
    marginBottom: 16,
  },

  // Current plan pill
  currentPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  currentPlanLeft: { gap: 3 },
  currentPlanLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  currentPlanName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.text,
  },
  currentPlanRenew: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
  },
  activeBadgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.secondaryDark,
  },

  // All plans header + toggle
  billingRow: {
    marginBottom: 16,
  },
  allPlansTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 17,
    color: Colors.text,
    marginBottom: 3,
  },
  allPlansSub: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    marginBottom: 12,
  },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.pill,
    padding: 3,
    alignSelf: 'flex-start',
    gap: 2,
  },
  billingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: Radius.pill,
  },
  billingBtnActive: {
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  billingText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.textSub,
  },
  billingTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },
  saveBadge: {
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  saveText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 10,
    color: Colors.secondaryDark,
  },

  // Plan card
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  planCardCurrent: {
    borderColor: Colors.secondary,
    borderWidth: 2,
  },

  planTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  planTagBadge: {
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  planTagBadgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 9,
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  planActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  planActiveBadgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.secondaryDark,
  },

  planName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 22,
    color: Colors.text,
    marginBottom: 3,
  },
  planTag: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.secondary,
    marginBottom: 14,
  },

  // Pricing
  pricingBlock: {
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.md,
    padding: 12,
    marginBottom: 14,
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.textSub,
  },
  priceRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  priceAmount: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: Colors.textSub,
  },
  priceAmountActive: {
    color: Colors.secondary,
    fontSize: 18,
  },
  pricePer: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.md,
    padding: 12,
    marginBottom: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
  },
  statsDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },

  // Features
  featuresBlock: {
    gap: 7,
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.text,
  },

  // CTA buttons
  currentPlanBtn: {
    borderRadius: Radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  currentPlanBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.secondaryDark,
  },
  ctaRow: {
    gap: 8,
  },
  chooseMonthlyBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
  },
  chooseMonthlyText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.primaryFg,
  },
  chooseYearlyBtn: {
    borderRadius: Radius.pill,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chooseYearlyText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.text,
  }, centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  errorText: {
    color: Colors.text,
    fontSize: 14,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius?.md ?? 10,
    backgroundColor: Colors.secondary,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});