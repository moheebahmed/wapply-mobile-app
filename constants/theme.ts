/**
 * Wapply Design System — Stitch color palette
 * Primary:   #000000  (Black)
 * Secondary: #10B981  (Green)
 * Tertiary:  #F0FDF4  (Mint background)
 * Neutral:   #6B7280  (Gray)
 * Font:      Manrope
 */

export const Colors = {
  primary: '#000000',
  primaryFg: '#FFFFFF',

  secondary: '#10B981',
  secondaryDark: '#059669',
  secondaryLight: '#D1FAE5',
  secondaryFg: '#FFFFFF',

  tertiary: '#F0FDF4',
  tertiaryBorder: '#BBF7D0',

  neutral: '#6B7280',
  neutralLight: '#9CA3AF',
  neutralLighter: '#E5E7EB',
  neutralBg: '#F9FAFB',
  neutralBgAlt: '#F3F4F6',

  text: '#111111',
  textSub: '#6B7280',
  textMuted: '#9CA3AF',

  surface: '#FFFFFF',
  border: '#E5E7EB',

  danger: '#EF4444',
  dangerLight: '#FEE2E2',

  // Tab bar
  tabActive: '#10B981',
  tabInactive: '#6B7280',
};

export const Typography = {
  heading1: { fontFamily: 'Manrope_700Bold', fontSize: 24 },
  heading2: { fontFamily: 'Manrope_700Bold', fontSize: 20 },
  heading3: { fontFamily: 'Manrope_700Bold', fontSize: 17 },
  heading4: { fontFamily: 'Manrope_600SemiBold', fontSize: 15 },
  body: { fontFamily: 'Manrope_400Regular', fontSize: 14 },
  bodyMed: { fontFamily: 'Manrope_500Medium', fontSize: 14 },
  label: { fontFamily: 'Manrope_600SemiBold', fontSize: 12 },
  caption: { fontFamily: 'Manrope_400Regular', fontSize: 11 },
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  dropdown: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 10,
  },
};