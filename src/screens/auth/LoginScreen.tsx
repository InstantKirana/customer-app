import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const { sendOtp, isLoading } = useAuthStore();

  const validate = () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(t('auth.invalidPhone'));
      return false;
    }
    setError('');
    return true;
  };

  const handleSendOtp = async () => {
    if (!validate()) return;
    try {
      await sendOtp(phone);
      navigation.navigate('Otp', { phone });
    } catch {
      setError(t('errors.serverError'));
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🛒</Text>
          <Text style={styles.title}>{t('auth.enterPhone')}</Text>
          <Text style={styles.subtitle}>{t('auth.phoneHint')}</Text>
        </View>

        {/* Phone Input */}
        <View style={styles.inputGroup}>
          <Input
            label=""
            value={phone}
            onChangeText={(v) => { setPhone(v.replace(/\D/g, '')); setError(''); }}
            placeholder={t('auth.phonePlaceholder')}
            keyboardType="number-pad"
            maxLength={10}
            error={error}
            leftElement={
              <View style={styles.countryCode}>
                <Text style={styles.flag}>🇮🇳</Text>
                <Text style={styles.code}>+91</Text>
              </View>
            }
          />
        </View>

        {/* CTA */}
        <Button
          title={t('auth.sendOtp')}
          onPress={handleSendOtp}
          loading={isLoading}
          disabled={phone.length !== 10}
          fullWidth size="lg"
        />

        <Text style={styles.terms}>
          By continuing, you agree to our{' '}
          <Text style={styles.link}>Terms of Service</Text> and{' '}
          <Text style={styles.link}>Privacy Policy</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, paddingTop: 60, gap: 24 },
  header: { alignItems: 'center', gap: 12, marginBottom: 16 },
  logo: { fontSize: 56 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center' },
  inputGroup: { gap: 8 },
  countryCode: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 8, borderRightWidth: 1, borderRightColor: Colors.border, marginRight: 4 },
  flag: { fontSize: 18 },
  code: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  terms: { fontSize: 12, color: Colors.textTertiary, textAlign: 'center', lineHeight: 18, marginTop: 8 },
  link: { color: Colors.primary, fontWeight: '500' },
});
