import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useLocationStore } from '../../store/locationStore';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n';

type Props = NativeStackScreenProps<AppStackParamList, 'BottomTabs'>;

export default function ProfileScreen({ navigation }: any) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuthStore();
  const { savedAddresses } = useLocationStore();

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout'),
      t('profile.logoutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('profile.logout'), style: 'destructive', onPress: logout },
      ]
    );
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'hi' : 'en';
    changeLanguage(newLang);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('profile.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* User Info */}
        <View style={styles.userCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'U'}</Text></View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userPhone}>+91 {user?.phone}</Text>
          </View>
          <TouchableOpacity><Text style={styles.editBtn}>{t('profile.editProfile')}</Text></TouchableOpacity>
        </View>

        {/* Addresses */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('profile.savedAddresses')}</Text>
            <TouchableOpacity><Text style={styles.addBtn}>+ {t('profile.addAddress')}</Text></TouchableOpacity>
          </View>
          {savedAddresses.map((addr) => (
            <View key={addr.id} style={styles.addressRow}>
              <View style={styles.addressIcon}><Text>{addr.label === 'home' ? '🏠' : '🏢'}</Text></View>
              <View style={styles.addressInfo}>
                <Text style={styles.addressLabel}>{addr.label.toUpperCase()}</Text>
                <Text style={styles.addressText} numberOfLines={2}>{addr.line1}</Text>
              </View>
            </View>
          ))}
          {savedAddresses.length === 0 && <Text style={styles.emptyText}>No saved addresses</Text>}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={toggleLanguage}>
            <View style={styles.menuLeft}>
              <Text style={styles.menuEmoji}>🌐</Text>
              <Text style={styles.menuText}>{t('profile.language')}</Text>
            </View>
            <Text style={styles.menuValue}>{i18n.language === 'hi' ? 'हिंदी' : 'English'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Support' as any)}>
            <View style={styles.menuLeft}>
              <Text style={styles.menuEmoji}>🎧</Text>
              <Text style={styles.menuText}>{t('profile.helpSupport')}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>{t('profile.logout')}</Text>
        </TouchableOpacity>

        <Text style={styles.version}>{t('profile.version', { version: '1.0.0' })}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingTop: 52, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  scroll: { padding: 16, gap: 20 },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: 16, borderRadius: 16, elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '700', color: Colors.primary },
  userInfo: { flex: 1, marginLeft: 16 },
  userName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  userPhone: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  editBtn: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  section: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  addBtn: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  addressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  addressIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.grey50, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  addressInfo: { flex: 1 },
  addressLabel: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, marginBottom: 2 },
  addressText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  emptyText: { fontSize: 14, color: Colors.textTertiary, fontStyle: 'italic' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuEmoji: { fontSize: 20 },
  menuText: { fontSize: 15, color: Colors.textPrimary, fontWeight: '500' },
  menuValue: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  menuArrow: { fontSize: 20, color: Colors.textTertiary },
  logoutBtn: { backgroundColor: '#FDEDEC', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 12 },
  logoutText: { color: Colors.error, fontSize: 16, fontWeight: '700' },
  version: { textAlign: 'center', color: Colors.textTertiary, fontSize: 13, marginTop: 8 },
});
