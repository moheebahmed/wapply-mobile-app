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

const STATUS_OPTIONS = ['All statuses', 'New', 'Qualified', 'Converted', 'Lost'];

export default function LeadsScreen() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All statuses');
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

        {/* Search + Filter card */}
        <View style={styles.filterCard}>
          {/* Search input */}
          <View style={styles.searchRow}>
            <Ionicons name="search-outline" size={17} color="#9ca3af" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search name or email"
              placeholderTextColor="#9ca3af"
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Status dropdown + Filter button */}
          <View style={styles.filterRow}>
            {/* Dropdown */}
            <View style={styles.dropdownWrapper}>
              <TouchableOpacity
                style={styles.dropdown}
                activeOpacity={0.8}
                onPress={() => setDropdownOpen(v => !v)}
              >
                <Text style={styles.dropdownText}>{status}</Text>
                <Ionicons name="chevron-down" size={16} color="#374151" />
              </TouchableOpacity>

              {dropdownOpen && (
                <View style={styles.dropdownList}>
                  {STATUS_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.dropdownItem,
                        opt === status && styles.dropdownItemActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        setStatus(opt);
                        setDropdownOpen(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownItemText,
                          opt === status && styles.dropdownItemTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Filter button */}
            <TouchableOpacity style={styles.filterBtn} activeOpacity={0.85}>
              <Text style={styles.filterBtnText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Empty state card */}
        <View style={styles.emptyCard}>
          {/* Icon circle */}
          <View style={styles.emptyIconCircle}>
            <Ionicons name="people-outline" size={30} color="#6b7280" />
            <View style={styles.searchBadge}>
              <Ionicons name="search-outline" size={13} color="#6b7280" />
            </View>
          </View>

          <Text style={styles.emptyTitle}>No leads found</Text>
          <Text style={styles.emptySubtitle}>
            Published chatbots will capture qualified{'\n'}leads here.
          </Text>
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

  // Filter card
  filterCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  // Search row
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 10,
    backgroundColor: '#ffffff',
  },
  searchIcon: {
    marginRight: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111111',
  },

  // Filter row
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // Dropdown
  dropdownWrapper: {
    flex: 1,
    position: 'relative',
    zIndex: 100,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
  },
  dropdownText: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownList: {
    position: 'absolute',
    top: 44,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    zIndex: 200,
  },
  dropdownItem: {
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  dropdownItemActive: {
    backgroundColor: '#f3f4f6',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownItemTextActive: {
    fontWeight: '700',
    color: '#111111',
  },

  // Filter button
  filterBtn: {
    borderWidth: 1.5,
    borderColor: '#111111',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
  },
  filterBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111111',
  },

  // Empty state card
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  searchBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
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
});
