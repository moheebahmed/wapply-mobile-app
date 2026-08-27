import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';

type Billing = 'Monthly' | 'Yearly';

const CURRENT_PLAN = 'Free';

const PLANS = [
  {
    name: 'Free',
    tag: 'Free plan for growing teams.',
    monthly: 0,
    yearly: 0,
    stats: { chatbots: 1, leads: 100, messages: 250 },
    features: ['Analytics', 'Custom Branding'],
    cta: 'Current monthly plan',
    isCurrent: true,
  },
  {
    name: 'Starter',
    tag: 'Starter plan for growing teams.',
    monthly: 29,
    yearly: 290,
    stats: { chatbots: 3, leads: 1000, messages: 5000 },
    features: ['Analytics', 'Custom Branding', 'Remove Branding', 'Export Leads'],
    cta: 'Choose',
    isCurrent: false,
  },
  {
    name: 'Growth',
    tag: 'Growth plan for growing teams.',
    monthly: 79,
    yearly: 790,
    stats: { chatbots: 10, leads: 5000, messages: 20000 },
    features: [
      'Analytics',
      'Custom Branding',
      'Remove Branding',
      'Export Leads',
      'API Access',
    ],
    cta: 'Choose',
    isCurrent: false,
  },
];

export default function SubscriptionScreen() {
  const [billing, setBilling] = useState<Billing>('Monthly');

  const handleChoose = (planName: string, billingType: Billing) => {
    if (planName === CURRENT_PLAN) return;
    Alert.alert(
      `Upgrade to ${planName}`,
      `You selected the ${planName} plan (${billingType}). This would redirect to Stripe Checkout.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <ScreenWrapper activeNav="Subscription">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Page heading ── */}
        <Text style={styles.sectionTag}>BILLING & PLANS</Text>
        <Text style={styles.pageTitle}>Choose the plan that fits{'\n'}your business</Text>
        <Text style={styles.pageSubtitle}>
          Compare monthly and yearly pricing in one place.{'\n'}
          Your plan is clearly marked.
        </Text>

        {/* ── Current plan pill ── */}
        <View style={styles.currentPlanCard}>
          <View style={styles.currentPlanLeft}>
            <Text style={styles.currentPlanLabel}>Current plan</Text>
            <Text style={styles.currentPlanName}>Free</Text>
            <Text style={styles.currentPlanRenew}>
              Monthly billing · renews Sep 26, 2026
            </Text>
          </View>
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeBadgeText}>Active</Text>
          </View>
        </View>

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

        {/* ── Plan cards ── */}
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.name}
            plan={plan}
            billing={billing}
            onChooseMonthly={() => handleChoose(plan.name, 'Monthly')}
            onChooseYearly={() => handleChoose(plan.name, 'Yearly')}
          />
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}

// ─── Plan Card ───────────────────────────────────────────────────────────────

function PlanCard({
  plan,
  billing,
  onChooseMonthly,
  onChooseYearly,
}: {
  plan: typeof PLANS[0];
  billing: Billing;
  onChooseMonthly: () => void;
  onChooseYearly: () => void;
}) {
  const isFree    = plan.name === 'Free';
  const isCurrent = plan.isCurrent;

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
      <Text style={styles.planTag}>{plan.tag}</Text>

      {/* Pricing */}
      <View style={styles.pricingBlock}>
        {/* Monthly row */}
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Monthly</Text>
          <View style={styles.priceRight}>
            <Text style={[styles.priceAmount, billing === 'Monthly' && styles.priceAmountActive]}>
              USD {plan.monthly.toFixed(2)}
            </Text>
            <Text style={styles.pricePer}>/month</Text>
          </View>
        </View>

        {/* Yearly row */}
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Yearly</Text>
          <View style={styles.priceRight}>
            <Text style={[styles.priceAmount, billing === 'Yearly' && styles.priceAmountActive]}>
              USD {plan.yearly.toFixed(2)}
            </Text>
            <Text style={styles.pricePer}>/year</Text>
          </View>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatItem value={plan.stats.chatbots.toString()} label="Chatbots" />
        <View style={styles.statsDivider} />
        <StatItem value={plan.stats.leads >= 1000 ? `${plan.stats.leads / 1000}k` : plan.stats.leads.toString()} label="Leads" />
        <View style={styles.statsDivider} />
        <StatItem
          value={plan.stats.messages >= 1000 ? `${plan.stats.messages / 1000}k` : plan.stats.messages.toString()}
          label="Messages"
        />
      </View>

      {/* Features */}
      <View style={styles.featuresBlock}>
        {plan.features.map((f) => (
          <View key={f} style={styles.featureRow}>
            <Ionicons name="checkmark" size={14} color={Colors.secondary} />
            <Text style={styles.featureText}>{f}</Text>
          </View>
        ))}
      </View>

      {/* CTA buttons */}
      {isCurrent ? (
        <View style={styles.currentPlanBtn}>
          <Text style={styles.currentPlanBtnText}>Current monthly plan</Text>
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
  },
});
