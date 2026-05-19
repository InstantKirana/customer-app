import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, TextInput, StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';
import { Config } from '../../constants/config';

type Props = NativeStackScreenProps<AuthStackParamList, 'Otp'>;

export default function OtpScreen({ navigation, route }: Props) {
  const { phone } = route.params;
  const { t } = useTranslation();
  const { verifyOtp, sendOtp, isLoading } = useAuthStore();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(Config.OTP_RESEND_TIMER);
  const [error, setError] = useState('');
  const inputs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);
    setError('');
    if (cleaned && index < 5) inputs.current[index + 1]?.focus();
    if (!cleaned && index > 0) inputs.current[index - 1]?.focus();
    if (newOtp.every((d) => d !== '') && cleaned) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleVerify = async (code?: string) => {
    const otpValue = code ?? otp.join('');
    if (otpValue.length !== Config.OTP_LENGTH) {
      setError(t('auth.invalidOtp', { length: Config.OTP_LENGTH }));
      return;
    }
    try {
      await verifyOtp(phone, otpValue);
      // RootNavigator auto-redirects on isLoggedIn change
    } catch {
      setError(t('errors.invalidOtp'));
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    setOtp(['', '', '', '', '', '']);
    setError('');
    setTimer(Config.OTP_RESEND_TIMER);
    inputs.current[0]?.focus();
    await sendOtp(phone);
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.container}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {t('common.back')}</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{t('auth.enterOtp')}</Text>
        <Text style={styles.subtitle}>{t('auth.otpSentTo', { phone })}</Text>

        {/* OTP boxes */}
        <View style={styles.otpRow}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={(r) => (inputs.current[i] = r)}
              style={[styles.otpBox, digit && styles.otpBoxFilled, error && styles.otpBoxError]}
              value={digit}
              onChangeText={(t) => handleChange(t, i)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
              autoFocus={i === 0}
            />
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Resend */}
        <View style={styles.resendRow}>
          {timer > 0 ? (
            <Text style={styles.timer}>{t('auth.resendIn', { seconds: timer })}</Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>{t('auth.resendOtp')}</Text>
            </TouchableOpacity>
          )}
        </View>

        <Button
          title={t('auth.verifyOtp')}
          onPress={() => handleVerify()}
          loading={isLoading}
          disabled={otp.some((d) => !d)}
          fullWidth size="lg"
          style={styles.btn}
        />

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.wrongNum}>{t('auth.wrongNumber')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, paddingTop: 60, gap: 16 },
  back: { alignSelf: 'flex-start', marginBottom: 8 },
  backText: { color: Colors.primary, fontSize: 15, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary },
  subtitle: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },
  otpRow: { flexDirection: 'row', gap: 10, marginVertical: 12 },
  otpBox: {
    flex: 1, height: 56, borderRadius: 14, borderWidth: 1.5,
    borderColor: Colors.border, textAlign: 'center',
    fontSize: 24, fontWeight: '700', color: Colors.textPrimary,
    backgroundColor: Colors.grey50,
  },
  otpBoxFilled: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  otpBoxError: { borderColor: Colors.error },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center' },
  resendRow: { alignItems: 'center' },
  timer: { color: Colors.textTertiary, fontSize: 14 },
  resendText: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  btn: { marginTop: 8 },
  wrongNum: { textAlign: 'center', color: Colors.textSecondary, fontSize: 14 },
});
