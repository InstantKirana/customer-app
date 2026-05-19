import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useCartStore } from '../../store/cartStore';
import { useLocationStore } from '../../store/locationStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'Checkout'>;

export default function CheckoutScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { total, clearCart } = useCartStore();
  const { selectedAddress } = useLocationStore();
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');

  const handlePlaceOrder = () => {
    // Generate mock order id
    const mockOrderId = `ORD${Math.floor(Math.random() * 1000000)}`;
    clearCart();
    navigation.replace('OrderPlaced', { orderId: mockOrderId, estimatedTime: 30 });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('checkout.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Delivery Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{t('checkout.deliveryAddress')}</Text>
            <TouchableOpacity>
              <Text style={styles.changeBtn}>{t('checkout.changeAddress')}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressBox}>
            <Text style={styles.addressLabel}>{selectedAddress?.label?.toUpperCase() ?? 'HOME'}</Text>
            <Text style={styles.addressText}>{selectedAddress?.line1 ?? 'Bhopal, Madhya Pradesh'}</Text>
            {selectedAddress?.line2 && <Text style={styles.addressText}>{selectedAddress.line2}</Text>}
          </View>
        </View>

        {/* Payment Methods */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('checkout.paymentMethod')}</Text>
          <View style={styles.methods}>
            <TouchableOpacity
              style={[styles.methodOption, paymentMethod === 'upi' && styles.methodActive]}
              onPress={() => setPaymentMethod('upi')}
            >
              <Text style={styles.methodIcon}>📱</Text>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{t('checkout.upi')}</Text>
                <Text style={styles.methodDesc}>{t('checkout.upiDesc')}</Text>
              </View>
              <View style={[styles.radio, paymentMethod === 'upi' && styles.radioActive]}>
                {paymentMethod === 'upi' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.methodOption, paymentMethod === 'card' && styles.methodActive]}
              onPress={() => setPaymentMethod('card')}
            >
              <Text style={styles.methodIcon}>💳</Text>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{t('checkout.card')}</Text>
              </View>
              <View style={[styles.radio, paymentMethod === 'card' && styles.radioActive]}>
                {paymentMethod === 'card' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.methodOption, paymentMethod === 'cod' && styles.methodActive]}
              onPress={() => setPaymentMethod('cod')}
            >
              <Text style={styles.methodIcon}>💵</Text>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{t('checkout.cod')}</Text>
                <Text style={styles.methodDesc}>{t('checkout.codDesc')}</Text>
              </View>
              <View style={[styles.radio, paymentMethod === 'cod' && styles.radioActive]}>
                {paymentMethod === 'cod' && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>

      <View style={styles.footer}>
        <Button title={t('checkout.placeOrder', { total })} onPress={handlePlaceOrder} fullWidth size="lg" />
      </View>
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
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  changeBtn: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  addressBox: { backgroundColor: Colors.grey50, padding: 12, borderRadius: 10 },
  addressLabel: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary, marginBottom: 4 },
  addressText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  methods: { gap: 12, marginTop: 12 },
  methodOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderWidth: 1, borderColor: Colors.border, borderRadius: 12 },
  methodActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  methodIcon: { fontSize: 24, marginRight: 12 },
  methodInfo: { flex: 1 },
  methodName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  methodDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: Colors.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  footer: { padding: 16, paddingBottom: 32, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
});
