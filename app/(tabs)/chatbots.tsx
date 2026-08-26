import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';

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

        {/* Create chatbot button */}
        <TouchableOpacity style={styles.createBtn} activeOpacity={0.85}>
          <Ionicons name="add" size={18} color="#ffffff" />
          <Text style={styles.createBtnText}>Create chatbot</Text>
        </TouchableOpacity>

        {/* Empty state card */}
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Create your first chatbot</Text>
          <Text style={styles.emptySubtitle}>
            Choose an industry template and make it yours.
          </Text>
          <TouchableOpacity style={styles.getStartedBtn} activeOpacity={0.85}>
            <Text style={styles.getStartedText}>Get started</Text>
          </TouchableOpacity>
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
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: 999,
    paddingVertical: 11,
    paddingHorizontal: 18,
    alignSelf: 'flex-start',
    marginBottom: 24,
    gap: 6,
  },
  createBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },

  // Empty state card
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111111',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: 'gray',
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 20,
  },
  getStartedBtn: {
    backgroundColor: '#111111',
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 30,
  },
  getStartedText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});
