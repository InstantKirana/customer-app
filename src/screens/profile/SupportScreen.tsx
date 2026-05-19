import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, TextInput, Alert, ScrollView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'Support'>;

export default function SupportScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [issue, setIssue] = useState('');

  const handleSubmit = () => {
    Alert.alert('Success', t('support.submitted'), [
      { text: t('common.ok'), onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('support.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.optionRow}>
            <Text style={styles.optionIcon}>📞</Text>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>{t('support.callStore')}</Text>
              <Text style={styles.optionDesc}>Speak directly with the store owner</Text>
            </View>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.optionRow}>
            <Text style={styles.optionIcon}>💬</Text>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>{t('support.chatSupport')}</Text>
              <Text style={styles.optionDesc}>Chat with our support team</Text>
            </View>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t('support.raiseIssue')}</Text>
          <TextInput
            style={styles.inputArea}
            placeholder={t('support.describe')}
            multiline
            numberOfLines={4}
            value={issue}
            onChangeText={setIssue}
            textAlignVertical="top"
          />
          <Button 
            title={t('common.submit')} 
            onPress={handleSubmit} 
            disabled={issue.trim().length < 10}
            style={styles.submitBtn}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, paddingTop: 52, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: 4 },
  backText: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  scroll: { padding: 16, gap: 16 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  optionIcon: { fontSize: 24, marginRight: 16 },
  optionTextContainer: { flex: 1 },
  optionTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  optionDesc: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  optionArrow: { fontSize: 20, color: Colors.textTertiary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  inputArea: { borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, fontSize: 15, color: Colors.textPrimary, minHeight: 100, backgroundColor: Colors.grey50 },
  submitBtn: { marginTop: 16 },
});
