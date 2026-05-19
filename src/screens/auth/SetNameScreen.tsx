import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

type Props = NativeStackScreenProps<AuthStackParamList, 'SetName'>;

export default function SetNameScreen({ }: Props) {
  const { t } = useTranslation();
  const { setName, isLoading } = useAuthStore();
  const [name, setNameVal] = useState('');

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.container}>
        <Text style={styles.emoji}>👋</Text>
        <Text style={styles.title}>{t('auth.whatsYourName')}</Text>
        <Input
          value={name}
          onChangeText={setNameVal}
          placeholder={t('auth.namePlaceholder')}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => name.trim().length > 1 && setName(name.trim())}
        />
        <Button
          title={t('common.continue')}
          onPress={() => setName(name.trim())}
          loading={isLoading}
          disabled={name.trim().length < 2}
          fullWidth size="lg"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, paddingTop: 80, gap: 20 },
  emoji: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center', marginBottom: 8 },
});
