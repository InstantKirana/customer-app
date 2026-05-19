import React from 'react';
import { Text, StyleSheet, ViewStyle, TextStyle, View } from 'react-native';
import { Colors } from '../../constants/colors';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: Colors.primarySoft, text: Colors.primary },
  success: { bg: Colors.secondarySoft, text: Colors.secondary },
  warning: { bg: '#FFF8E1', text: Colors.warning },
  error: { bg: '#FDEDEC', text: Colors.error },
  info: { bg: '#EBF5FB', text: Colors.info },
  neutral: { bg: Colors.grey100, text: Colors.grey700 },
};

export default function Badge({ label, variant = 'primary', style, textStyle, dot }: BadgeProps) {
  const v = variantStyles[variant];
  return (
    <View style={[styles.badge, { backgroundColor: v.bg }, style]}>
      {dot && <View style={[styles.dot, { backgroundColor: v.text }]} />}
      <Text style={[styles.text, { color: v.text }, textStyle]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 20, alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
