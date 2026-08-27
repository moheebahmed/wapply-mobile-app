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

const TEMPLATES = [
  { label: 'Lead Generation',  icon: 'people',        color: Colors.secondaryLight, iconColor: Colors.secondary },
  { label: 'Customer Support', icon: 'headset',        color: '#DBEAFE',             iconColor: '#2563EB' },
  { label: 'E-commerce',       icon: 'cart',           color: '#FEF3C7',             iconColor: '#D97706' },
  { label: 'Booking',          icon: 'calendar',       color: '#EDE9FE',             iconColor: '#7C3AED' },
];

export default function ChatbotsScreen() {
  return (
    <ScreenWrapper activeNav="Chatbots">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <Text style={styles.pageTitle}>Your chatbots</Text>
        <Text style={styles.pageSubtitle}>Build, publish and monitor every assistant.</Text>

        {/* Create button */}
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85} onPress={() => router.push('/create-chatbot')}>
          <View style={styles.createBtnIcon}>
            <Ionicons name="add" size={16} color={Colors.secondary} />
          </View>
          <Text style={styles.createBtnText}>Create chatbot</Text>
        </TouchableOpacity>

        {/* Empty state */}
        <View style={styles.emptyCard}>
          <View style={styles.emptyTop}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="chatbubble-ellipses-outline" size={30} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyTitle}>Create your first chatbot</Text>
            <Text style={styles.emptySubtitle}>
              Choose an industry template and make it yours in minutes.
            </Text>
          </View>

          {/* Template grid */}
          <View style={styles.templateGrid}>
            {TEMPLATES.map((t) => (
              <TouchableOpacity key={t.label} style={styles.templateCard} activeOpacity={0.75}>
                <View style={[styles.templateIcon, { backgroundColor: t.color }]}>
                  <Ionicons name={t.icon as any} size={20} color={t.iconColor} />
                </View>
                <Text style={styles.templateLabel}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.getStartedBtn} activeOpacity={0.85} onPress={() => router.push('/create-chatbot')}>
            <Text style={styles.getStartedText}>Get started</Text>
            <Ionicons name="arrow-forward" size={15} color={Colors.primaryFg} style={{ marginTop: 3 }}/>
          </TouchableOpacity>
        </View>

        {/* Tips card */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsIconWrap}>
            <Ionicons name="bulb-outline" size={18} color={Colors.secondary} />
          </View>
          <View style={styles.tipsText}>
            <Text style={styles.tipTitle}>Pro tip</Text>
            <Text style={styles.tipBody}>
              Chatbots with clear greetings and quick responses generate 3× more qualified leads.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: 16, paddingBottom: 28 },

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

  // Empty card
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
    ...Shadow.card,
  },
  emptyTop: { alignItems: 'center', marginBottom: 20 },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Template grid
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 20,
    width: '100%',
  },
  templateCard: {
    width: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 12,
    backgroundColor: Colors.surface,
  },
  templateIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.text,
    flex: 1,
  },

  getStartedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 13,
    paddingHorizontal: 30,
  },
  getStartedText: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.primaryFg,
    fontSize: 14,
  },

  // Tips
  tipsCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.md,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
  },
  tipsIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  tipsText: { flex: 1 },
  tipTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 4,
  },
  tipBody: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    lineHeight: 18,
  },
});
