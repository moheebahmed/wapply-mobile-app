import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';

const INTEGRATION_TYPES = ['Webhook', 'Zapier', 'Make (Integromat)', 'Slack', 'Custom API'];

const EVENT_OPTIONS = [
  { key: 'lead_created',           label: 'Lead created' },
  { key: 'conversation_started',   label: 'Conversation started' },
  { key: 'conversation_completed', label: 'Conversation completed' },
];

type Integration = {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  active: boolean;
  events: string[];
};

export default function IntegrationsScreen() {
  // Form state
  const [name, setName]           = useState('');
  const [type, setType]           = useState('Webhook');
  const [typeOpen, setTypeOpen]   = useState(false);
  const [endpoint, setEndpoint]   = useState('');
  const [secret, setSecret]       = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [events, setEvents]       = useState<string[]>(['lead_created']);
  const [active, setActive]       = useState(true);
  const [focused, setFocused]     = useState<string | null>(null);

  // Connected integrations list
  const [integrations, setIntegrations] = useState<Integration[]>([]);

  const toggleEvent = (key: string) => {
    setEvents(prev =>
      prev.includes(key) ? prev.filter(e => e !== key) : [...prev, key]
    );
  };

  const handleConnect = () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Please enter a name for this integration.');
      return;
    }
    if (!endpoint.trim()) {
      Alert.alert('Missing endpoint', 'Please enter an endpoint URL.');
      return;
    }

    const newIntegration: Integration = {
      id: Date.now().toString(),
      name: name.trim(),
      type,
      endpoint: endpoint.trim(),
      active,
      events,
    };

    setIntegrations(prev => [newIntegration, ...prev]);

    // Reset form
    setName('');
    setEndpoint('');
    setSecret('');
    setEvents(['lead_created']);
    setActive(true);

    Alert.alert('Connected!', `"${newIntegration.name}" has been connected successfully.`);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Remove integration?',
      'This integration will stop receiving events.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setIntegrations(prev => prev.filter(i => i.id !== id)),
        },
      ]
    );
  };

  const toggleIntegrationActive = (id: string) => {
    setIntegrations(prev =>
      prev.map(i => i.id === id ? { ...i, active: !i.active } : i)
    );
  };

  return (
    <ScreenWrapper activeNav="Integrations">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Page heading ── */}
        <Text style={styles.pageTitle}>Integrations</Text>
        <Text style={styles.pageSubtitle}>
          Send lead and conversation events to your external systems.
        </Text>

        {/* ── Connect form card ── */}
        <View style={styles.formCard}>
          <View style={styles.formCardHeader}>
            <View style={styles.formCardIconWrap}>
              <Ionicons name="git-network-outline" size={18} color={Colors.secondary} />
            </View>
            <Text style={styles.formCardTitle}>Connect integration</Text>
          </View>

          {/* Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Name</Text>
            <View style={[styles.inputWrap, focused === 'name' && styles.inputFocused]}>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="CRM webhook"
                placeholderTextColor={Colors.textMuted}
                autoCorrect={false}
                onFocus={() => setFocused('name')}
                onBlur={() => setFocused(null)}
              />
            </View>
          </View>

          {/* Type dropdown */}
          <View style={[styles.fieldGroup, { zIndex: 200 }]}>
            <Text style={styles.fieldLabel}>Type</Text>
            <TouchableOpacity
              style={[styles.inputWrap, styles.dropdownTrigger, typeOpen && styles.inputFocused]}
              onPress={() => setTypeOpen(v => !v)}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownValue}>{type}</Text>
              <Ionicons
                name={typeOpen ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={Colors.neutral}
              />
            </TouchableOpacity>

            {typeOpen && (
              <View style={styles.dropdownList}>
                {INTEGRATION_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.dropdownItem, type === t && styles.dropdownItemActive]}
                    onPress={() => { setType(t); setTypeOpen(false); }}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      type === t && styles.dropdownItemTextActive,
                    ]}>
                      {t}
                    </Text>
                    {type === t && (
                      <Ionicons name="checkmark" size={14} color={Colors.secondary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Endpoint URL */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Endpoint URL</Text>
            <View style={[styles.inputWrap, focused === 'endpoint' && styles.inputFocused]}>
              <TextInput
                style={styles.input}
                value={endpoint}
                onChangeText={setEndpoint}
                placeholder="https://..."
                placeholderTextColor={Colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocused('endpoint')}
                onBlur={() => setFocused(null)}
              />
            </View>
          </View>

          {/* Signing secret */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Signing secret</Text>
            <View style={[styles.inputWrap, focused === 'secret' && styles.inputFocused]}>
              <TextInput
                style={styles.input}
                value={secret}
                onChangeText={setSecret}
                placeholder="Optional — used to verify webhook calls"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry={!showSecret}
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocused('secret')}
                onBlur={() => setFocused(null)}
              />
              <TouchableOpacity
                onPress={() => setShowSecret(v => !v)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showSecret ? 'eye-outline' : 'eye-off-outline'}
                  size={16}
                  color={Colors.neutralLight}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Events checkboxes */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Events to send</Text>
            <View style={styles.checkboxGroup}>
              {EVENT_OPTIONS.map((ev) => (
                <TouchableOpacity
                  key={ev.key}
                  style={styles.checkboxRow}
                  onPress={() => toggleEvent(ev.key)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, events.includes(ev.key) && styles.checkboxChecked]}>
                    {events.includes(ev.key) && (
                      <Ionicons name="checkmark" size={12} color={Colors.primaryFg} />
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>{ev.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Active toggle */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => setActive(v => !v)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, active && styles.checkboxChecked]}>
              {active && <Ionicons name="checkmark" size={12} color={Colors.primaryFg} />}
            </View>
            <Text style={[styles.checkboxLabel, { fontFamily: 'Manrope_600SemiBold' }]}>Active</Text>
            {active && (
              <View style={styles.activePill}>
                <View style={styles.activeDot} />
                <Text style={styles.activePillText}>Enabled</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Connect button */}
          <TouchableOpacity
            style={styles.connectBtn}
            onPress={handleConnect}
            activeOpacity={0.85}
          >
            <Ionicons name="link" size={16} color={Colors.primaryFg} />
            <Text style={styles.connectBtnText}>Connect</Text>
          </TouchableOpacity>
        </View>

        {/* ── Connected integrations list ── */}
        {integrations.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="git-network-outline" size={28} color={Colors.secondary} />
            </View>
            <Text style={styles.emptyTitle}>No integrations connected</Text>
            <Text style={styles.emptySubtitle}>
              Use the form above to connect your first webhook.
            </Text>
          </View>
        ) : (
          <View style={styles.integrationsSection}>
            <Text style={styles.sectionLabel}>Connected ({integrations.length})</Text>
            {integrations.map((item) => (
              <View key={item.id} style={styles.integrationCard}>
                <View style={styles.integrationCardTop}>
                  {/* Icon + info */}
                  <View style={styles.integrationIconWrap}>
                    <Ionicons name="git-network-outline" size={18} color={Colors.secondary} />
                  </View>
                  <View style={styles.integrationInfo}>
                    <Text style={styles.integrationName}>{item.name}</Text>
                    <Text style={styles.integrationMeta}>{item.type}</Text>
                  </View>

                  {/* Active toggle + delete */}
                  <TouchableOpacity
                    style={[styles.statusToggle, item.active && styles.statusToggleActive]}
                    onPress={() => toggleIntegrationActive(item.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.statusToggleText, item.active && styles.statusToggleTextActive]}>
                      {item.active ? 'Active' : 'Paused'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDelete(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                  </TouchableOpacity>
                </View>

                {/* Endpoint */}
                <View style={styles.endpointRow}>
                  <Ionicons name="link-outline" size={13} color={Colors.neutralLight} />
                  <Text style={styles.endpointText} numberOfLines={1}>{item.endpoint}</Text>
                </View>

                {/* Events pills */}
                <View style={styles.eventPillsRow}>
                  {item.events.map((ev) => (
                    <View key={ev} style={styles.eventPill}>
                      <Text style={styles.eventPillText}>
                        {EVENT_OPTIONS.find(e => e.key === ev)?.label ?? ev}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Info card ── */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconWrap}>
            <Ionicons name="bulb-outline" size={18} color={Colors.secondary} />
          </View>
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>How webhooks work</Text>
            <Text style={styles.infoBody}>
              When a selected event fires (e.g. Lead created), Wapply sends a POST request
              with the event payload to your endpoint URL in real time.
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
    marginBottom: 18,
  },

  // Form card
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  formCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  formCardIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCardTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 16,
    color: Colors.text,
  },

  // Fields
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.text,
    marginBottom: 7,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9,
    backgroundColor: Colors.surface,
    gap: 8,
  },
  inputFocused: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.tertiary,
  },
  input: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },

  // Dropdown
  dropdownTrigger: {
    justifyContent: 'space-between',
  },
  dropdownValue: {
    flex: 1,
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
  },
  dropdownList: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginTop: 4,
    ...Shadow.dropdown,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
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

  // Checkboxes
  checkboxGroup: {
    gap: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  checkboxLabel: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },

  // Active pill
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.secondary,
  },
  activePillText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 10,
    color: Colors.secondaryDark,
  },

  // Connect button
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 13,
    marginTop: 6,
  },
  connectBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.primaryFg,
  },

  // Empty state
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
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 17,
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 13,
    color: Colors.textSub,
    textAlign: 'center',
    lineHeight: 19,
  },

  // Integrations list
  integrationsSection: {
    marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 10,
    marginLeft: 2,
  },
  integrationCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  integrationCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  integrationIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  integrationInfo: {
    flex: 1,
  },
  integrationName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  integrationMeta: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
  },
  statusToggle: {
    borderRadius: Radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.neutralBgAlt,
  },
  statusToggleActive: {
    backgroundColor: Colors.secondaryLight,
    borderColor: Colors.secondary,
  },
  statusToggleText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.textSub,
  },
  statusToggleTextActive: {
    color: Colors.secondaryDark,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endpointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.neutralBgAlt,
    borderRadius: Radius.sm,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  endpointText: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textSub,
    flex: 1,
  },
  eventPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  eventPill: {
    backgroundColor: Colors.tertiary,
    borderRadius: Radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: Colors.tertiaryBorder,
  },
  eventPillText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
    color: Colors.secondaryDark,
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
