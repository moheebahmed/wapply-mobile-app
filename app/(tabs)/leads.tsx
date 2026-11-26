import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getLeadDetail, getLeads, updateLeadStatus, type Lead } from '@/services/leads';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const STATUS_OPTIONS = ['All statuses', 'new', 'contacted', 'qualified', 'converted', 'lost'];

const STATUS_DISPLAY: Record<string, string> = {
  'All statuses': 'All statuses',
  'new': 'New',
  'contacted': 'Contacted',
  'qualified': 'Qualified',
  'converted': 'Converted',
  'lost': 'Lost',
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  'new': { bg: Colors.secondaryLight, text: Colors.secondaryDark },
  'contacted': { bg: '#FEF3C7', text: '#D97706' },
  'qualified': { bg: '#DBEAFE', text: '#1D4ED8' },
  'converted': { bg: '#F0FDF4', text: '#15803D' },
  'lost': { bg: Colors.dangerLight, text: Colors.danger },
};

export default function LeadsScreen() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  // Modal state
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [leadDetailLoading, setLeadDetailLoading] = useState(false);

  // Fetch leads when token, status, or search changes
  useEffect(() => {
    if (!token) return;
    fetchLeads();
  }, [token, status, search]);

  const fetchLeads = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const statusFilter = status === 'All statuses' ? undefined : status;
      const result = await getLeads(token, {
        status: statusFilter,
        q: search || undefined,
        per_page: 50,
      });

      if (result.success) {
        const leadsArray = Array.isArray(result.data) ? result.data : [];
        setLeads(leadsArray);
      } else {
        Alert.alert('Error', result.error.message);
        setLeads([]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to fetch leads');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (leadId: number, newStatus: string) => {
    if (!token) return;
    
    try {
      const result = await updateLeadStatus(
        token,
        leadId,
        newStatus as 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
      );

      if (result.success) {
        // Update local state
        setLeads(leads.map(lead =>
          lead.id === leadId ? { ...lead, status: newStatus as any } : lead
        ));
        Alert.alert('Success', 'Lead status updated');
      } else {
        Alert.alert('Error', result.error.message);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to update lead status');
    }
  };

  const openLeadDetail = async (lead: Lead) => {
    if (!token) return;
    setLeadDetailLoading(true);
    try {
      const result = await getLeadDetail(token, lead.id);
      if (result.success) {
        setSelectedLead(result.data);
        setModalVisible(true);
      } else {
        Alert.alert('Error', 'Failed to fetch lead details');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to load lead details');
    } finally {
      setLeadDetailLoading(false);
    }
  };

  const renderLeadItem = (lead: Lead) => (
    <View key={lead.id} style={styles.leadCard}>
      <TouchableOpacity
        style={styles.leadHeader}
        onPress={() => openLeadDetail(lead)}
        activeOpacity={0.7}
      >
        <View style={styles.leadInfo}>
          <Text style={styles.leadName}>Lead #{lead.id}</Text>
          <Text style={styles.leadMeta}>Chatbot: {lead.chatbot_id}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.statusBadge,
            { backgroundColor: STATUS_COLORS[lead.status]?.bg || Colors.border }
          ]}
          onPress={() => {
            // Show status options
            const options = ['new', 'contacted', 'qualified', 'converted', 'lost']
              .filter(s => s !== lead.status)
              .map(s => ({
                text: STATUS_DISPLAY[s],
                onPress: () => handleStatusChange(lead.id, s),
              }));
            options.push({ text: 'Cancel', onPress: async () => { } });
            Alert.alert('Change Status', 'Select new status:', options);
          }}
        >
          <Text style={[
            styles.statusBadgeText,
            { color: STATUS_COLORS[lead.status]?.text || Colors.text }
          ]}>
            {STATUS_DISPLAY[lead.status]}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );

  const filteredLeads = (Array.isArray(leads) ? leads : []).filter(lead => {
    const matchesStatus = status === 'All statuses' || lead.status === status;
    const matchesSearch = !search ||
      lead.id.toString().includes(search) ||
      lead.chatbot_id.toString().includes(search);
    return matchesStatus && matchesSearch;
  });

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
              <Text style={styles.dropdownText}>{STATUS_DISPLAY[status] || status}</Text>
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
                      {STATUS_DISPLAY[opt]}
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
              <Text style={[styles.chipText, status === s && styles.chipTextActive]}>{STATUS_DISPLAY[s]}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Loading indicator */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.secondary} />
          </View>
        )}

        {/* Leads list or empty state */}
        {!loading && filteredLeads.length > 0 ? (
          <View style={styles.leadsList}>
            {filteredLeads.map(renderLeadItem)}
          </View>
        ) : !loading ? (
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
        ) : null}
      </ScrollView>

      {/* Lead Detail Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Lead Details</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            {leadDetailLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.secondary} />
              </View>
            ) : selectedLead ? (
              <ScrollView style={styles.modalScrollContent} showsVerticalScrollIndicator={false}>
                {/* Lead ID */}
                <View style={styles.detailCard}>
                  <View style={styles.detailRow}>
                    <Ionicons name="person-circle-outline" size={20} color={Colors.secondary} />
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>Lead ID</Text>
                      <Text style={styles.detailValue}>#{selectedLead.id}</Text>
                    </View>
                  </View>
                </View>

                {/* Chatbot */}
                {selectedLead.chatbot && (
                  <View style={styles.detailCard}>
                    <View style={styles.detailRow}>
                      <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.secondary} />
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>Chatbot</Text>
                        <Text style={styles.detailValue}>{selectedLead.chatbot.name}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Email */}
                {selectedLead.email && (
                  <View style={styles.detailCard}>
                    <View style={styles.detailRow}>
                      <Ionicons name="mail-outline" size={20} color={Colors.secondary} />
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>Email</Text>
                        <Text style={styles.detailValue}>{selectedLead.email}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Phone */}
                {selectedLead.phone && (
                  <View style={styles.detailCard}>
                    <View style={styles.detailRow}>
                      <Ionicons name="call-outline" size={20} color={Colors.secondary} />
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>Phone</Text>
                        <Text style={styles.detailValue}>{selectedLead.phone}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Name */}
                {selectedLead.name && (
                  <View style={styles.detailCard}>
                    <View style={styles.detailRow}>
                      <Ionicons name="person-outline" size={20} color={Colors.secondary} />
                      <View style={styles.detailContent}>
                        <Text style={styles.detailLabel}>Name</Text>
                        <Text style={styles.detailValue}>{selectedLead.name}</Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Status */}
                <View style={styles.detailCard}>
                  <View style={styles.detailRow}>
                    <Ionicons name="flag-outline" size={20} color={Colors.secondary} />
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>Status</Text>
                      <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[selectedLead.status]?.bg }]}>
                        <Text style={[styles.statusPillText, { color: STATUS_COLORS[selectedLead.status]?.text }]}>
                          {STATUS_DISPLAY[selectedLead.status]}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Change Status Button */}
                <TouchableOpacity
                  style={styles.changeStatusBtn}
                  onPress={() => {
                    const options = ['new', 'contacted', 'qualified', 'converted', 'lost']
                      .filter(s => s !== selectedLead.status)
                      .map(s => ({
                        text: STATUS_DISPLAY[s],
                        onPress: () => handleStatusChange(selectedLead.id, s),
                      }));
                    options.push({ text: 'Cancel', onPress: async () => { } });
                    Alert.alert('Change Status', 'Select new status:', options);
                  }}
                >
                  <Ionicons name="pencil-outline" size={16} color={Colors.primaryFg} />
                  <Text style={styles.changeStatusBtnText}>Change Status</Text>
                </TouchableOpacity>

                <View style={{ height: 20 }} />
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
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

  // Loading
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Leads list
  leadsList: {
    gap: 10,
  },
  leadCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  leadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leadInfo: {
    flex: 1,
  },
  leadName: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 4,
  },
  leadMeta: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
  },
  statusBadge: {
    borderRadius: Radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  statusBadgeText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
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

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    maxHeight: '90%',
    paddingTop: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 18,
    color: Colors.text,
  },
  modalScrollContent: {
    padding: 16,
  },

  // Detail Card
  detailCard: {
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 14,
    color: Colors.text,
  },

  // Status Pill
  statusPill: {
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  statusPillText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
  },

  // Change Status Button
  changeStatusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 12,
    marginTop: 14,
  },
  changeStatusBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.primaryFg,
  },
});