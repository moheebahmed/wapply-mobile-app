import ScreenWrapper from '@/components/screen-wrapper';
import { Colors, Radius, Shadow } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { logout, logoutAll, updateProfile, changePassword } from '@/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TIMEZONES = [
  'UTC',
  'UTC+1 (London)',
  'UTC+2 (Cairo)',
  'UTC+3 (Riyadh)',
  'UTC+4 (Dubai)',
  'UTC+5 (Karachi)',
  'UTC+5:30 (Mumbai)',
  'UTC+6 (Dhaka)',
  'UTC-5 (New York)',
  'UTC-8 (Los Angeles)',
];

export default function ProfileScreen() {
  const { user, token, setToken, setUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [tzOpen, setTzOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSave = async () => {
    if (newPassword && newPassword !== confirmPass) {
      Alert.alert('Passwords do not match', 'Please check your new password confirmation.');
      return;
    }

    setIsSaving(true);
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) { router.replace('/login'); return; }

      // Update profile
      const profileResult = await updateProfile(token, {
        name: name.trim(),
        email: email.trim(),
        ...(avatarUrl.trim() ? { avatar: avatarUrl.trim() } : {}),
        timezone,
      });

      if (!profileResult.success) {
        Alert.alert('Update failed', profileResult.error.message);
        return;
      }

      // Update local user in context & SecureStore
      const updatedUser = profileResult.data;
      setUser(updatedUser);
      await SecureStore.setItemAsync('auth_user', JSON.stringify(updatedUser));

      // Change password if provided
      if (newPassword) {
        const passResult = await changePassword(token, '', newPassword, confirmPass);
        if (!passResult.success) {
          Alert.alert('Profile saved', `But password change failed: ${passResult.error.message}`);
          return;
        }
        setNewPassword('');
        setConfirmPass('');
      }

      Alert.alert('Success', 'Your profile has been updated.');
    } catch {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Logout from this device only?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setIsLoggingOut(true);
          if (!token) {
            Alert.alert('Error', 'No active session found.');
            setIsLoggingOut(false);
            return;
          }

          const result = await logout(token);

          if (result.success) {
            setToken(null);
            setUser(null);
            router.replace('/login');
          } else {
            Alert.alert('Logout failed', result.error.message);
          }
          setIsLoggingOut(false);
        },
      },
    ]);
  };

  const handleLogoutAll = async () => {
    Alert.alert(
      'Logout from all devices',
      'This will logout from all devices and revoke all sessions.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout all',
          style: 'destructive',
          onPress: async () => {
            setIsLoggingOut(true);
            if (!token) {
              Alert.alert('Error', 'No active session found.');
              setIsLoggingOut(false);
              return;
            }

            const result = await logoutAll(token);

            if (result.success) {
              setToken(null);
              setUser(null);
              router.replace('/login');
            } else {
              Alert.alert('Logout failed', result.error.message);
            }
            setIsLoggingOut(false);
          },
        },
      ]
    );
  };

  return (
    <ScreenWrapper activeNav="Profile">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Page heading ── */}
        <Text style={styles.pageTitle}>Edit profile</Text>
        <Text style={styles.pageSubtitle}>
          Manage your account information and profile image.
        </Text>

        {/* ── Avatar card ── */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
          <View style={styles.avatarInfo}>
            <Text style={styles.avatarName}>{name || 'Your name'}</Text>
            <Text style={styles.avatarEmail}>{email || 'your@email.com'}</Text>
          </View>
          <TouchableOpacity style={styles.changeAvatarBtn} activeOpacity={0.8}>
            <Ionicons name="camera-outline" size={16} color={Colors.neutral} />
          </TouchableOpacity>
        </View>

        {/* ── Form card ── */}
        <View style={styles.formCard}>

          {/* Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Name</Text>
            <View style={[styles.inputWrap, focused === 'name' && styles.inputFocused]}>
              <Ionicons
                name="person-outline"
                size={16}
                color={focused === 'name' ? Colors.secondary : Colors.neutralLight}
              />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="words"
                onFocus={() => setFocused('name')}
                onBlur={() => setFocused(null)}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email</Text>
            <View style={[styles.inputWrap, focused === 'email' && styles.inputFocused]}>
              <Ionicons
                name="mail-outline"
                size={16}
                color={focused === 'email' ? Colors.secondary : Colors.neutralLight}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@email.com"
                placeholderTextColor={Colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocused('email')}
                onBlur={() => setFocused(null)}
              />
            </View>
          </View>

          {/* Avatar link */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Avatar link</Text>
            <View style={[styles.inputWrap, focused === 'avatar' && styles.inputFocused]}>
              <Ionicons
                name="link-outline"
                size={16}
                color={focused === 'avatar' ? Colors.secondary : Colors.neutralLight}
              />
              <TextInput
                style={styles.input}
                value={avatarUrl}
                onChangeText={setAvatarUrl}
                placeholder="https://..."
                placeholderTextColor={Colors.textMuted}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocused('avatar')}
                onBlur={() => setFocused(null)}
              />
            </View>
          </View>

          {/* Timezone */}
          <View style={[styles.fieldGroup, { zIndex: 100 }]}>
            <Text style={styles.fieldLabel}>Timezone</Text>
            <TouchableOpacity
              style={[styles.inputWrap, styles.dropdownTrigger, tzOpen && styles.inputFocused]}
              onPress={() => setTzOpen(v => !v)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="time-outline"
                size={16}
                color={tzOpen ? Colors.secondary : Colors.neutralLight}
              />
              <Text style={styles.dropdownValue}>{timezone}</Text>
              <Ionicons
                name={tzOpen ? 'chevron-up' : 'chevron-down'}
                size={15}
                color={Colors.neutral}
              />
            </TouchableOpacity>

            {tzOpen && (
              <View style={styles.dropdownList}>
                {TIMEZONES.map((tz) => (
                  <TouchableOpacity
                    key={tz}
                    style={[styles.dropdownItem, timezone === tz && styles.dropdownItemActive]}
                    onPress={() => { setTimezone(tz); setTzOpen(false); }}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      timezone === tz && styles.dropdownItemTextActive,
                    ]}>
                      {tz}
                    </Text>
                    {timezone === tz && (
                      <Ionicons name="checkmark" size={14} color={Colors.secondary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Divider */}
          <View style={styles.sectionDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>Change password</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* New password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>New password</Text>
            <View style={[styles.inputWrap, focused === 'newpass' && styles.inputFocused]}>
              <Ionicons
                name="lock-closed-outline"
                size={16}
                color={focused === 'newpass' ? Colors.secondary : Colors.neutralLight}
              />
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Min. 8 characters"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry={!showNew}
                onFocus={() => setFocused('newpass')}
                onBlur={() => setFocused(null)}
              />
              <TouchableOpacity
                onPress={() => setShowNew(v => !v)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showNew ? 'eye-outline' : 'eye-off-outline'}
                  size={16}
                  color={Colors.neutralLight}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Confirm password</Text>
            <View style={[styles.inputWrap, focused === 'confirm' && styles.inputFocused]}>
              <Ionicons
                name="lock-closed-outline"
                size={16}
                color={focused === 'confirm' ? Colors.secondary : Colors.neutralLight}
              />
              <TextInput
                style={styles.input}
                value={confirmPass}
                onChangeText={setConfirmPass}
                placeholder="Repeat new password"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry={!showConfirm}
                onFocus={() => setFocused('confirm')}
                onBlur={() => setFocused(null)}
              />
              <TouchableOpacity
                onPress={() => setShowConfirm(v => !v)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={showConfirm ? 'eye-outline' : 'eye-off-outline'}
                  size={16}
                  color={Colors.neutralLight}
                />
              </TouchableOpacity>
            </View>
            {/* Password match indicator */}
            {confirmPass.length > 0 && (
              <View style={styles.matchRow}>
                <Ionicons
                  name={newPassword === confirmPass ? 'checkmark-circle' : 'close-circle'}
                  size={14}
                  color={newPassword === confirmPass ? Colors.secondary : Colors.danger}
                />
                <Text style={[
                  styles.matchText,
                  { color: newPassword === confirmPass ? Colors.secondary : Colors.danger },
                ]}>
                  {newPassword === confirmPass ? 'Passwords match' : 'Passwords do not match'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Save button ── */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85} disabled={isSaving}>
          {isSaving ? (
            <ActivityIndicator size="small" color={Colors.primaryFg} />
          ) : (
            <>
              <Ionicons name="checkmark" size={17} color={Colors.primaryFg} />
              <Text style={styles.saveBtnText}>Save changes</Text>
            </>
          )}
        </TouchableOpacity>

        {/* ── Logout section ── */}
        <View style={styles.logoutSection}>
          <Text style={styles.logoutTitle}>Session</Text>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.85}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <ActivityIndicator size="small" color={Colors.danger} />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={16} color={Colors.danger} />
                <Text style={styles.logoutBtnText}>Logout</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutAllBtn}
            onPress={handleLogoutAll}
            activeOpacity={0.85}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <ActivityIndicator size="small" color={Colors.danger} />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={16} color={Colors.danger} />
                <Text style={styles.logoutAllBtnText}>Logout from all devices</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.logoutNote}>
            Logging out will end your current session. You can log back in anytime.
          </Text>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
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
    marginBottom: 18,
  },

  // Avatar card
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginBottom: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarInitials: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 20,
    color: Colors.primaryFg,
  },
  avatarInfo: {
    flex: 1,
  },
  avatarName: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.text,
    marginBottom: 3,
  },
  avatarEmail: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 12,
    color: Colors.textSub,
  },
  changeAvatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.neutralBgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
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

  // Field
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

  // Timezone dropdown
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
    fontSize: 13,
    color: Colors.text,
  },
  dropdownItemTextActive: {
    fontFamily: 'Manrope_600SemiBold',
    color: Colors.secondary,
  },

  // Divider
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerLabel: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 11,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  // Password match
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  matchText: {
    fontFamily: 'Manrope_500Medium',
    fontSize: 11,
  },

  // Save button
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    marginBottom: 16,
  },
  saveBtnText: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 15,
    color: Colors.primaryFg,
  },

  // Logout section
  logoutSection: {
    marginTop: 8,
    marginBottom: 36,
  },
  logoutTitle: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 12,
    color: Colors.text,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingVertical: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logoutBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.danger,
  },
  logoutAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.pill,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  logoutAllBtnText: {
    fontFamily: 'Manrope_600SemiBold',
    fontSize: 14,
    color: Colors.danger,
  },
  logoutNote: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
  },

});