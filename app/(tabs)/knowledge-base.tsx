import React, { useState } from 'react';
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

// Mock data — jab chatbots hote hain tab dikhega
const CHATBOTS: { id: string; name: string; industry: string; entries: number }[] = [];

export default function KnowledgeBaseScreen() {
  const [activeBot, setActiveBot] = useState<string | null>(null);

  const hasBots = CHATBOTS.length > 0;

  return (
    <ScreenWrapper activeNav="Knowledge base">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Page heading ── */}
        <Text style={styles.pageTitle}>Knowledge base</Text>
        <Text style={styles.pageSubtitle}>
          Manage approved business information separately for every chatbot.
        </Text>

        {/* ── Open chatbots button ── */}
        <TouchableOpacity
          style={styles.openBotsBtn}
          activeOpacity={0.85}
          onPress={() => router.push('/(tabs)/chatbots')}
        >
          <Ionicons name="chatbubble-ellipses" size={15} color={Colors.primaryFg} />
          <Text style={styles.openBotsBtnText}>Open chatbots</Text>
        </TouchableOpacity>

        {/* ── Chatbot selector (when bots exist) ── */}
        {hasBots && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.botChipsRow}
          >
            {CHATBOTS.map((bot) => (
              <TouchableOpacity
                key={bot.id}
                style={[styles.botChip, activeBot === bot.id && styles.botChipActive]}
                onPress={() => setActiveBot(bot.id)}
                activeOpacity={0.75}
              >
                <View style={[styles.botChipIcon, activeBot === bot.id && styles.botChipIconActive]}>
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={14}
                    color={activeBot === bot.id ? Colors.secondary : Colors.neutral}
                  />
                </View>
                <Text style={[styles.botChipText, activeBot === bot.id && styles.botChipTextActive]}>
                  {bot.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* ── Empty state ── */}
        {!hasBots && (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="book-outline" size={30} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyTitle}>No chatbots yet</Text>
            <Text style={styles.emptySubtitle}>
              Create a chatbot first. Its knowledge base will appear here so you can manage
              approved business information.
            </Text>
            <TouchableOpacity
              style={styles.createBtn}
              activeOpacity={0.85}
              onPress={() => router.push('/create-chatbot')}
            >
              <Ionicons name="add" size={16} color={Colors.primaryFg} />
              <Text style={styles.createBtnText}>Create chatbot</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Knowledge entries (when bot selected) ── */}
        {hasBots && activeBot && (
          <>
            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <View style={styles.statIconWrap}>
                  <Ionicons name="document-text-outline" size={16} color={Colors.secondary} />
                </View>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Entries</Text>
              </View>
              <View style={styles.statCard}>
                <View style={styles.statIconWrap}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={Colors.secondary} />
                </View>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Approved</Text>
              </View>
              <View style={styles.statCard}>
                <View style={styles.statIconWrap}>
                  <Ionicons name="time-outline" size={16} color={Colors.secondary} />
                </View>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>

            {/* Add entry button */}
            <TouchableOpacity style={styles.addEntryBtn} activeOpacity={0.85}>
              <Ionicons name="add-circle-outline" size={16} color={Colors.secondary} />
              <Text style={styles.addEntryText}>Add knowledge entry</Text>
            </TouchableOpacity>

            {/* Empty entries */}
            <View style={styles.entriesEmpty}>
              <Ionicons name="document-outline" size={28} color={Colors.neutralLight} />
              <Text style={styles.entriesEmptyText}>
                No entries yet. Add FAQs, pricing, or product info.
              </Text>
            </View>
          </>
        )}

        {/* ── Info card ── */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconWrap}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.secondary} />
          </View>
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>What is the knowledge base?</Text>
            <Text style={styles.infoBody}>
              Each chatbot has its own knowledge base. Add FAQs, pricing details, policies,
              or any business info you want the AI to reference during conversations.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },

  // Heading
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
    lineHeight: 19,
    marginBottom: 16,
  },

  // Open chatbots button
  openBotsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 11,
    paddingHorizontal: 20,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  openBotsBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.primaryFg,
  },

  // Bot chips
  botChipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
    marginBottom: 16,
  },
  botChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: Colors.surface,
  },
  botChipActive: {
    backgroundColor: Colors.tertiary,
    borderColor: Colors.secondary,
  },
  botChipIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botChipIconActive: {
    backgroundColor: Colors.secondaryLight,
  },
  botChipText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.textSub,
  },
  botChipTextActive: {
    fontFamily: 'Manrope_700Bold',
    color: Colors.text,
  },

  // Empty card
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
    ...Shadow.card,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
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
    marginBottom: 24,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  createBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.primaryFg,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  statIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textSub,
  },

  // Add entry
  addEntryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.secondary,
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    paddingVertical: 14,
    backgroundColor: Colors.tertiary,
    marginBottom: 12,
  },
  addEntryText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.secondary,
  },

  // Entries empty
  entriesEmpty: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  entriesEmptyText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 18,
  },

  // Info card
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.md,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
  },
  infoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  infoText: { flex: 1 },
  infoTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 13,
    color: Colors.text,
    marginBottom: 4,
  },
  infoBody: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
    lineHeight: 18,
  },
});
