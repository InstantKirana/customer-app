import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { Storage, StorageKeys } from '../../services/storage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const initAuth = useAuthStore((s) => s.initAuth);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const scale = new Animated.Value(0.6);
  const opacity = new Animated.Value(0);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 80, friction: 8 }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    initAuth();

    const timer = setTimeout(() => {
      const onboardingDone = Storage.getBool(StorageKeys.ONBOARDING_DONE);
      if (isLoggedIn) return; // RootNavigator handles redirect
      if (onboardingDone) {
        navigation.replace('Login');
      } else {
        navigation.replace('Onboarding');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoContainer, { transform: [{ scale }], opacity }]}>
        <Text style={styles.logo}>🛒</Text>
        <Text style={styles.appName}>Instant Kirana</Text>
        <Text style={styles.tagline}>किराना, पलभर में</Text>
      </Animated.View>
      <Text style={styles.footer}>Delivering fresh, fast & local</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: { alignItems: 'center', gap: 12 },
  logo: { fontSize: 72 },
  appName: {
    fontSize: 32, fontWeight: '800', color: Colors.white,
    letterSpacing: -0.5,
  },
  tagline: { fontSize: 16, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  footer: {
    position: 'absolute', bottom: 48,
    fontSize: 13, color: 'rgba(255,255,255,0.6)',
  },
});
