import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, Shadow } from '@/constants/theme';
import ScreenWrapper from '@/components/screen-wrapper';

// ─── Step definitions ────────────────────────────────────────────────────────

const STEPS = ['Industry', 'Business', 'Lead goal', 'Knowledge', 'Generate'];

const INDUSTRIES = [
  'Real Estate',
  'Healthcare',
  'E-commerce',
  'SaaS / Software',
  'Education',
  'Finance',
  'Legal',
  'Travel & Hospitality',
  'Fitness & Wellness',
  'Other',
];

const LEAD_GOALS = [
  { label: 'Collect contact info',    icon: 'person-add-outline' as const,   desc: 'Name, email, phone number' },
  { label: 'Book a meeting',           icon: 'calendar-outline' as const,     desc: 'Schedule calls or appointments' },
  { label: 'Qualify prospects',        icon: 'checkmark-circle-outline' as const, desc: 'Budget, timeline, needs' },
  { label: 'Provide a quote',          icon: 'pricetag-outline' as const,     desc: 'Estimate based on answers' },
  { label: 'Answer FAQs',              icon: 'help-circle-outline' as const,  desc: 'Instant support questions' },
];

// ─── Main component ──────────────────────────────────────────────────────────

export default function CreateChatbotScreen() {
  const [step, setStep]               = useState(0);

  // Step 1 — Industry
  const [industry, setIndustry]       = useState('');
  const [industryOpen, setIndustryOpen] = useState(false);

  // Step 2 — Business
  const [bizName, setBizName]         = useState('');
  const [bizDesc, setBizDesc]         = useState('');
  const [website, setWebsite]         = useState('');

  // Step 3 — Lead goal
  const [leadGoal, setLeadGoal]       = useState('');

  // Step 4 — Knowledge
  const [knowledgeText, setKnowledge] = useState('');

  const canContinue = () => {
    if (step === 0) return industry.length > 0;
    if (step === 1) return bizName.trim().length > 0;
    if (step === 2) return leadGoal.length > 0;
    return true;
  };

  const handleContinue = () => {
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    }
  };

  const handleBack = () => {
    if (step === 0) router.back();
    else setStep(s => s - 1);
  };

  return (
    <ScreenWrapper activeNav="Chatbots">
      {/* ── Page title + back button ── */}
      <View style={styles.pageHeader}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="arrow-back" size={18} color={Colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.pageTitle}>Create a business-specific chatbot</Text>
          <Text style={styles.pageSubtitleHeader}>
            Your industry and business details generate the Knowledge Center, branches, qualification steps, and lead fields.
          </Text>
        </View>
      </View>

      {/* ── Step pills ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.stepsRow}
      >
        {STEPS.map((s, i) => (
          <View key={s} style={styles.stepPillWrap}>
            <TouchableOpacity
              style={[
                styles.stepPill,
                i === step && styles.stepPillActive,
                i < step && styles.stepPillDone,
              ]}
              onPress={() => { if (i < step) setStep(i); }}
              activeOpacity={i < step ? 0.7 : 1}
            >
              {i < step ? (
                <Ionicons name="checkmark" size={12} color={Colors.primaryFg} />
              ) : (
                <Text style={[styles.stepNum, i === step && styles.stepNumActive]}>
                  {i + 1}
                </Text>
              )}
              <Text style={[styles.stepLabel, i === step && styles.stepLabelActive, i < step && styles.stepLabelDone]}>
                {s}
              </Text>
            </TouchableOpacity>
            {i < STEPS.length - 1 && (
              <View style={[styles.stepLine, i < step && styles.stepLineDone]} />
            )}
          </View>
        ))}
      </ScrollView>

      {/* ── Step content ── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 0 && (
          <StepIndustry
            industry={industry}
            setIndustry={setIndustry}
            dropdownOpen={industryOpen}
            setDropdownOpen={setIndustryOpen}
          />
        )}
        {step === 1 && (
          <StepBusiness
            bizName={bizName}
            setBizName={setBizName}
            bizDesc={bizDesc}
            setBizDesc={setBizDesc}
            website={website}
            setWebsite={setWebsite}
          />
        )}
        {step === 2 && (
          <StepLeadGoal leadGoal={leadGoal} setLeadGoal={setLeadGoal} />
        )}
        {step === 3 && (
          <StepKnowledge knowledge={knowledgeText} setKnowledge={setKnowledge} />
        )}
        {step === 4 && (
          <StepGenerate
            industry={industry}
            bizName={bizName}
            leadGoal={leadGoal}
          />
        )}
      </ScrollView>

      {/* ── Footer button ── */}
      {step < 4 && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.continueBtn, !canContinue() && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!canContinue()}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primaryFg} />
          </TouchableOpacity>
        </View>
      )}
    </ScreenWrapper>
  );
}

// ─── Step 1: Industry ────────────────────────────────────────────────────────

function StepIndustry({
  industry,
  setIndustry,
  dropdownOpen,
  setDropdownOpen,
}: {
  industry: string;
  setIndustry: (v: string) => void;
  dropdownOpen: boolean;
  setDropdownOpen: (v: boolean) => void;
}) {
  const hint = industry
    ? `Great choice! We'll tailor the chatbot flow for ${industry}.`
    : 'Which option best describes what you need? The generated flow will then ask: What is your expected budget or scope?';

  return (
    <View style={styles.stepCard}>
      <Text style={styles.stepTitle}>Select your industry</Text>
      <Text style={styles.stepSubtitle}>
        Your industry and business details generate the Knowledge Center, branches,
        qualification steps, and lead fields.
      </Text>

      <Text style={styles.fieldLabel}>Industry</Text>

      {/* Dropdown trigger */}
      <TouchableOpacity
        style={[styles.dropdownTrigger, dropdownOpen && styles.dropdownTriggerOpen]}
        onPress={() => setDropdownOpen(!dropdownOpen)}
        activeOpacity={0.8}
      >
        <Text style={[styles.dropdownTriggerText, !industry && styles.placeholderText]}>
          {industry || 'Choose an industry…'}
        </Text>
        <Ionicons
          name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={Colors.neutral}
        />
      </TouchableOpacity>

      {/* Dropdown list */}
      {dropdownOpen && (
        <View style={styles.dropdownList}>
          {INDUSTRIES.map((ind) => (
            <TouchableOpacity
              key={ind}
              style={[styles.dropdownItem, industry === ind && styles.dropdownItemActive]}
              onPress={() => { setIndustry(ind); setDropdownOpen(false); }}
              activeOpacity={0.7}
            >
              <Text style={[styles.dropdownItemText, industry === ind && styles.dropdownItemTextActive]}>
                {ind}
              </Text>
              {industry === ind && (
                <Ionicons name="checkmark" size={15} color={Colors.secondary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Hint box */}
      <View style={styles.hintBox}>
        <Ionicons name="information-circle-outline" size={16} color={Colors.secondary} style={{ marginTop: 1 }} />
        <Text style={styles.hintText}>{hint}</Text>
      </View>
    </View>
  );
}

// ─── Step 2: Business ────────────────────────────────────────────────────────

function StepBusiness({
  bizName, setBizName,
  bizDesc, setBizDesc,
  website, setWebsite,
}: {
  bizName: string; setBizName: (v: string) => void;
  bizDesc: string; setBizDesc: (v: string) => void;
  website: string; setWebsite: (v: string) => void;
}) {
  return (
    <View style={styles.stepCard}>
      <Text style={styles.stepTitle}>Tell us about your business</Text>
      <Text style={styles.stepSubtitle}>
        This helps the AI introduce your brand correctly and answer product questions.
      </Text>

      <Text style={styles.fieldLabel}>Business name *</Text>
      <TextInput
        style={styles.textInput}
        value={bizName}
        onChangeText={setBizName}
        placeholder="e.g. Wapply Solutions"
        placeholderTextColor={Colors.textMuted}
        autoCorrect={false}
      />

      <Text style={styles.fieldLabel}>Short description</Text>
      <TextInput
        style={[styles.textInput, styles.textArea]}
        value={bizDesc}
        onChangeText={setBizDesc}
        placeholder="What does your business do? (2–3 sentences)"
        placeholderTextColor={Colors.textMuted}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Text style={styles.fieldLabel}>Website (optional)</Text>
      <TextInput
        style={styles.textInput}
        value={website}
        onChangeText={setWebsite}
        placeholder="https://yourwebsite.com"
        placeholderTextColor={Colors.textMuted}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <View style={styles.hintBox}>
        <Ionicons name="bulb-outline" size={16} color={Colors.secondary} style={{ marginTop: 1 }} />
        <Text style={styles.hintText}>
          A clear description helps the chatbot answer visitor questions more accurately.
        </Text>
      </View>
    </View>
  );
}

// ─── Step 3: Lead goal ───────────────────────────────────────────────────────

function StepLeadGoal({
  leadGoal,
  setLeadGoal,
}: {
  leadGoal: string;
  setLeadGoal: (v: string) => void;
}) {
  return (
    <View style={styles.stepCard}>
      <Text style={styles.stepTitle}>What's your primary lead goal?</Text>
      <Text style={styles.stepSubtitle}>
        Choose what you want this chatbot to accomplish with visitors.
      </Text>

      {LEAD_GOALS.map((g) => (
        <TouchableOpacity
          key={g.label}
          style={[styles.goalCard, leadGoal === g.label && styles.goalCardActive]}
          onPress={() => setLeadGoal(g.label)}
          activeOpacity={0.75}
        >
          <View style={[styles.goalIcon, leadGoal === g.label && styles.goalIconActive]}>
            <Ionicons
              name={g.icon}
              size={20}
              color={leadGoal === g.label ? Colors.secondary : Colors.neutral}
            />
          </View>
          <View style={styles.goalText}>
            <Text style={[styles.goalLabel, leadGoal === g.label && styles.goalLabelActive]}>
              {g.label}
            </Text>
            <Text style={styles.goalDesc}>{g.desc}</Text>
          </View>
          <View style={[styles.radioOuter, leadGoal === g.label && styles.radioOuterActive]}>
            {leadGoal === g.label && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Step 4: Knowledge ───────────────────────────────────────────────────────

function StepKnowledge({
  knowledge,
  setKnowledge,
}: {
  knowledge: string;
  setKnowledge: (v: string) => void;
}) {
  return (
    <View style={styles.stepCard}>
      <Text style={styles.stepTitle}>Add knowledge (optional)</Text>
      <Text style={styles.stepSubtitle}>
        Paste FAQs, product info, pricing, or any content you want the chatbot to reference.
      </Text>

      <TextInput
        style={[styles.textInput, styles.knowledgeInput]}
        value={knowledge}
        onChangeText={setKnowledge}
        placeholder={`Example:\n• We offer 3 plans: Free, Starter, Growth\n• Office hours: Mon–Fri 9am–6pm\n• We serve clients across Europe and MENA`}
        placeholderTextColor={Colors.textMuted}
        multiline
        numberOfLines={10}
        textAlignVertical="top"
      />

      <View style={styles.uploadRow}>
        <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8}>
          <Ionicons name="document-attach-outline" size={16} color={Colors.neutral} />
          <Text style={styles.uploadBtnText}>Upload file</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8}>
          <Ionicons name="link-outline" size={16} color={Colors.neutral} />
          <Text style={styles.uploadBtnText}>Import URL</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hintBox}>
        <Ionicons name="information-circle-outline" size={16} color={Colors.secondary} style={{ marginTop: 1 }} />
        <Text style={styles.hintText}>
          You can always add or edit knowledge after the chatbot is created.
        </Text>
      </View>
    </View>
  );
}

// ─── Step 5: Generate ────────────────────────────────────────────────────────

function StepGenerate({
  industry,
  bizName,
  leadGoal,
}: {
  industry: string;
  bizName: string;
  leadGoal: string;
}) {
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading]     = useState(false);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setGenerated(true);
    }, 2000);
  };

  return (
    <View style={styles.stepCard}>
      <Text style={styles.stepTitle}>Ready to generate</Text>
      <Text style={styles.stepSubtitle}>
        Review your selections, then let the AI build your chatbot.
      </Text>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <SummaryRow icon="business-outline" label="Industry" value={industry || '—'} />
        <View style={styles.summaryDivider} />
        <SummaryRow icon="storefront-outline" label="Business" value={bizName || '—'} />
        <View style={styles.summaryDivider} />
        <SummaryRow icon="flag-outline" label="Lead goal" value={leadGoal || '—'} />
      </View>

      {!generated ? (
        <>
          <View style={styles.hintBox}>
            <Ionicons name="sparkles-outline" size={16} color={Colors.secondary} style={{ marginTop: 1 }} />
            <Text style={styles.hintText}>
              The AI will create a full conversation flow, lead qualification branches,
              and knowledge base entries tailored to your inputs.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.generateBtn, loading && styles.generateBtnLoading]}
            onPress={handleGenerate}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <>
                <Ionicons name="reload-outline" size={18} color={Colors.primaryFg} />
                <Text style={styles.generateBtnText}>Generating…</Text>
              </>
            ) : (
              <>
                <Ionicons name="sparkles" size={18} color={Colors.primaryFg} />
                <Text style={styles.generateBtnText}>Generate chatbot</Text>
              </>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={40} color={Colors.secondary} />
          </View>
          <Text style={styles.successTitle}>Chatbot created!</Text>
          <Text style={styles.successSub}>
            Your chatbot has been generated and is ready to customize.
          </Text>
          <TouchableOpacity
            style={styles.viewChatbotBtn}
            onPress={() => router.replace('/(tabs)/chatbots')}
            activeOpacity={0.85}
          >
            <Text style={styles.viewChatbotBtnText}>View chatbots</Text>
            <Ionicons name="arrow-forward" size={15} color={Colors.primaryFg} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryIcon}>
        <Ionicons name={icon} size={16} color={Colors.secondary} />
      </View>
      <View style={styles.summaryTexts}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={styles.summaryValue}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({

  // Page header (inside ScreenWrapper)
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    flexShrink: 0,
  },
  pageTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: Colors.text,
    marginBottom: 3,
    flexShrink: 1,
  },
  pageSubtitleHeader: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    lineHeight: 17,
    flexShrink: 1,
  },

  // Step pills
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 0,
  },
  stepPillWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.neutralBgAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepPillDone: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  stepNum: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 11,
    color: Colors.textSub,
  },
  stepNumActive: {
    color: Colors.primaryFg,
  },
  stepLabel: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.textSub,
  },
  stepLabelActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
  },
  stepLabelDone: {
    color: Colors.primaryFg,
  },
  stepLine: {
    width: 16,
    height: 1.5,
    backgroundColor: Colors.border,
    marginHorizontal: 2,
  },
  stepLineDone: {
    backgroundColor: Colors.secondary,
  },

  // Scroll content
  scrollContent: { padding: 16, paddingBottom: 32 },

  // Step card
  stepCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  stepTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 19,
    color: Colors.text,
    marginBottom: 6,
  },
  stepSubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    lineHeight: 19,
    marginBottom: 20,
  },

  // Field label
  fieldLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 8,
  },

  // Dropdown
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    backgroundColor: Colors.surface,
    marginBottom: 4,
  },
  dropdownTriggerOpen: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  dropdownTriggerText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.text,
  },
  placeholderText: {
    color: Colors.textMuted,
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    overflow: 'hidden',
    marginBottom: 14,
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dropdownItemActive: {
    backgroundColor: Colors.tertiary,
  },
  dropdownItemText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },
  dropdownItemTextActive: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.secondary,
  },

  // Hint box
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.sm,
    padding: 12,
    marginTop: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
  },
  hintText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    flex: 1,
    lineHeight: 18,
  },

  // Text inputs
  textInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: 14,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  knowledgeInput: {
    height: 200,
    textAlignVertical: 'top',
    paddingTop: 12,
    marginBottom: 14,
  },

  // Upload buttons
  uploadRow: {
    flexDirection: 'row',
    gap: 10,
  },
  uploadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    borderStyle: 'dashed',
    paddingVertical: 12,
    backgroundColor: Colors.neutralBgAlt,
  },
  uploadBtnText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.neutral,
  },

  // Lead goal cards
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 10,
    backgroundColor: Colors.surface,
    gap: 12,
  },
  goalCardActive: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  goalIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalIconActive: {
    backgroundColor: Colors.secondaryLight,
  },
  goalText: { flex: 1 },
  goalLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  goalLabelActive: {
    color: Colors.text,
  },
  goalDesc: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.secondary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.secondary,
  },

  // Summary card
  summaryCard: {
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTexts: { flex: 1 },
  summaryLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  summaryValue: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },

  // Generate button
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 15,
    marginTop: 4,
  },
  generateBtnLoading: {
    opacity: 0.7,
  },
  generateBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.primaryFg,
  },

  // Success state
  successCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.text,
    marginBottom: 8,
  },
  successSub: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 19,
  },
  viewChatbotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.secondary,
    borderRadius: Radius.pill,
    paddingVertical: 13,
    paddingHorizontal: 30,
  },
  viewChatbotBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.primaryFg,
  },

  // Footer
  footer: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 8 : 16,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 15,
  },
  continueBtnDisabled: {
    opacity: 0.4,
  },
  continueBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.primaryFg,
  },
});
