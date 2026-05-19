import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { Colors } from '../../constants/colors';

interface LoaderProps {
  fullScreen?: boolean;
  size?: 'small' | 'large';
  color?: string;
  text?: string;
}

export default function Loader({ fullScreen = false, size = 'large', color = Colors.primary, text }: LoaderProps) {
  if (fullScreen) {
    return (
      <View style={styles.fullScreen}>
        <ActivityIndicator size={size} color={color} />
        {text && <Text style={styles.text}>{text}</Text>}
      </View>
    );
  }
  return (
    <View style={styles.inline}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.background, gap: 12,
  },
  inline: { alignItems: 'center', justifyContent: 'center', padding: 20, gap: 8 },
  text: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
