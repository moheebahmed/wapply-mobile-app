import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';

const STATUS_OPTIONS = ['All statuses', 'New', 'Qualified', 'Converted', 'Lost'];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  New:       { bg: Colors.secondaryLight,  text: Colors.secondaryDark },
  Qualified: { bg: '#DBEAFE',              text: '#1D4ED8' },
  Converted: { bg: '#F0FDF4',              text: '#15803D' },
  Lost:      { bg: Colors.dangerLight,     text: Colors.danger },
};

export default function LeadsScreen() {
  const [search, setSearch]           = useState('');
  const [status, setStatus]           = useState('All statuses');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <ScreenWrapper activeNav="Leads">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Page heading */}
        <Text style={styles.pageTitle}>Leads</Text>
        <Text style={styles.pageSubtitle}>
          Search, qualify and convert chatbot opportunities.
        </Text>

        {/* Search bar */}
        <View style={styles.searchCard}>
          <View style={styles.searchRow}>
            <View style={styles.searchIconWrap}>
              <Ionicons name="search-outline" size={16} color={Colors.neutral} />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or email…"
              placeholderTextColor={Colors.textMuted}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color={Colors.neutralLight} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filter row */}
        <View style={styles.filterRow}>
          {/* Status dropdown */}
          <View style={styles.dropdownWrapper}>
            <TouchableOpacity
              style={[styles.dropdown, dropdownOpen && styles.dropdownOpen]}
              activeOpacity={0.8}
              onPress={() => setDropdownOpen(v => !v)}
            >
              <Ionicons name="funnel-outline" size={14} color={Colors.neutral} />
              <Text style={styles.dropdownText}>{status}</Text>
              <Ionicons
                name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={Colors.neutral}
              />
            </TouchableOpacity>

            {dropdownOpen && (
              <View style={styles.dropdownList}>
                {STATUS_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.dropdownItem, opt === status && styles.dropdownItemActive]}
                    activeOpacity={0.7}
                    onPress={() => { setStatus(opt); setDropdownOpen(false); }}
                  >
                    {opt !== 'All statuses' && (
                      <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[opt]?.bg ?? Colors.border }]} />
                    )}
                    <Text style={[styles.dropdownItemText, opt === status && styles.dropdownItemTextActive]}>
                      {opt}
                    </Text>
                    {opt === status && (
                      <Ionicons name="checkmark" size={14} color={Colors.secondary} style={{ marginLeft: 'auto' }} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Export button */}
          <TouchableOpacity style={styles.exportBtn} activeOpacity={0.85}>
            <Ionicons name="download-outline" size={15} color={Colors.text} />
            <Text style={styles.exportBtnText}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Status chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {STATUS_OPTIONS.slice(1).map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.chip,
                status === s && styles.chipActive,
              ]}
              onPress={() => setStatus(status === s ? 'All statuses' : s)}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, status === s && styles.chipTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Empty state */}
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconOuter}>
            <View style={styles.emptyIconInner}>
              <Ionicons name="people-outline" size={28} color={Colors.secondary} />
            </View>
            <View style={styles.searchBadge}>
              <Ionicons name="search-outline" size={12} color={Colors.neutral} />
            </View>
          </View>
          <Text style={styles.emptyTitle}>No leads found</Text>
          <Text style={styles.emptySubtitle}>
            Published chatbots will capture qualified{'\n'}leads here automatically.
          </Text>
        </View>
      </ScrollView>
    </ScreenWrapper>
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

  // Search
  searchCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 10,
    ...Shadow.card,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },

  // Filter row
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    zIndex: 100,
  },
  dropdownWrapper: {
    flex: 1,
    position: 'relative',
    zIndex: 100,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
  },
  dropdownOpen: {
    borderColor: Colors.secondary,
  },
  dropdownText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 13,
    color: Colors.text,
    flex: 1,
  },
  dropdownList: {
    position: 'absolute',
    top: 46,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.dropdown,
    zIndex: 200,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  dropdownItemActive: {
    backgroundColor: Colors.tertiary,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dropdownItemText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.textSub,
  },
  dropdownItemTextActive: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.text,
  },

  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: Colors.surface,
  },
  exportBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 13,
    color: Colors.text,
  },

  // Chips
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    backgroundColor: Colors.secondaryLight,
    borderColor: Colors.secondary,
  },
  chipText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 12,
    color: Colors.textSub,
  },
  chipTextActive: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.secondaryDark,
  },

  // Empty state
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: 56,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  emptyIconOuter: {
    position: 'relative',
    marginBottom: 18,
  },
  emptyIconInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBadge: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.neutralBgAlt,
    borderWidth: 2,
    borderColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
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
});
