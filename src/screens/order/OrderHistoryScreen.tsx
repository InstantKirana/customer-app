import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useTranslation } from 'react-i18next';
import Badge from '../../components/common/Badge';

const MOCK_ORDERS = [
  { id: 'ORD1234', date: '2023-10-27T10:30:00Z', storeName: 'Sharma Kirana', total: 450, status: 'delivered', items: 5 },
  { id: 'ORD1233', date: '2023-10-25T14:15:00Z', storeName: 'Gupta Store', total: 120, status: 'cancelled', items: 2 },
  { id: 'ORD1232', date: '2023-10-20T09:00:00Z', storeName: 'Sharma Kirana', total: 890, status: 'delivered', items: 12 },
];

export default function OrderHistoryScreen() {
  const { t } = useTranslation();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered': return <Badge label={t('order.status.delivered')} variant="success" />;
      case 'cancelled': return <Badge label={t('order.status.cancelled')} variant="error" />;
      default: return <Badge label={status} variant="neutral" />;
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('order.history')}</Text>
      </View>

      <FlatList
        data={MOCK_ORDERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.storeName}>{item.storeName}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleDateString()} · {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
              </View>
              <Text style={styles.total}>₹{item.total}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.cardFooter}>
              <View style={styles.statusRow}>
                {getStatusBadge(item.status)}
                <Text style={styles.itemsCount}>{item.items} items</Text>
              </View>
              <TouchableOpacity>
                <Text style={styles.reorderBtn}>{t('order.reorder')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingTop: 52, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  storeName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 4 },
  date: { fontSize: 12, color: Colors.textTertiary },
  total: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemsCount: { fontSize: 13, color: Colors.textSecondary },
  reorderBtn: { fontSize: 14, fontWeight: '600', color: Colors.primary },
});
