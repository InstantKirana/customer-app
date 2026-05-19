import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, TextInput } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useCartStore } from '../../store/cartStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'Cart'>;

export default function CartScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const { items, updateQuantity, subtotal, deliveryFee, discount, total, couponCode, applyCoupon, removeCoupon } = useCartStore();
  const [couponInput, setCouponInput] = useState('');
  const isHindi = i18n.language === 'hi';

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('cart.title')}</Text>
        </View>
        <View style={styles.emptyContent}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>{t('cart.emptyCart')}</Text>
          <Text style={styles.emptyDesc}>{t('cart.emptyCartDesc')}</Text>
          <Button title={t('cart.browseStores')} onPress={() => navigation.goBack()} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('cart.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Items */}
        <View style={styles.card}>
          {items.map((item, index) => (
            <View key={item.productId} style={[styles.itemRow, index > 0 && styles.itemBorder]}>
              <View style={styles.itemImgBox}>
                <Text style={styles.itemEmoji}>{item.image}</Text>
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{isHindi ? item.nameHi : item.name}</Text>
                <Text style={styles.itemUnit}>{item.unit}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </View>
              <View style={styles.qtyControl}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.productId, item.quantity - 1)}>
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.productId, item.quantity + 1)}>
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Coupon */}
        <View style={styles.card}>
          {couponCode ? (
             <View style={styles.couponAppliedRow}>
              <Text style={styles.couponAppliedText}>{t('cart.couponApplied', { amount: discount })}</Text>
              <TouchableOpacity onPress={removeCoupon}>
                <Text style={styles.removeCouponText}>{t('cart.removeCoupon')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.couponRow}>
              <TextInput
                style={styles.couponInput}
                placeholder={t('cart.couponPlaceholder')}
                value={couponInput}
                onChangeText={setCouponInput}
                autoCapitalize="characters"
              />
              <Button title={t('cart.applyCoupon')} onPress={() => applyCoupon(couponInput)} size="sm" />
            </View>
          )}
        </View>

        {/* Bill Details */}
        <View style={styles.card}>
          <Text style={styles.billTitle}>Bill Details</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>{t('cart.subtotal')}</Text>
            <Text style={styles.billValue}>₹{subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>{t('cart.deliveryFee')}</Text>
            <Text style={styles.billValue}>{deliveryFee === 0 ? t('cart.freeDelivery') : `₹${deliveryFee}`}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>{t('cart.discount')}</Text>
              <Text style={styles.billValueDiscount}>−₹{discount}</Text>
            </View>
          )}
          <View style={[styles.billRow, styles.billTotalRow]}>
            <Text style={styles.billTotalLabel}>{t('cart.total')}</Text>
            <Text style={styles.billTotalValue}>₹{total}</Text>
          </View>
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Button title={t('cart.proceedToCheckout')} onPress={() => navigation.navigate('Checkout')} fullWidth size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  emptyContainer: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, paddingTop: 52, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: 4 },
  backText: { fontSize: 20, color: Colors.textPrimary },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  emptyContent: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  emptyDesc: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginBottom: 12 },
  scroll: { padding: 16, gap: 16 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  itemBorder: { borderTopWidth: 1, borderTopColor: Colors.border },
  itemImgBox: { width: 48, height: 48, backgroundColor: Colors.primarySoft, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  itemEmoji: { fontSize: 24 },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  itemUnit: { fontSize: 12, color: Colors.textTertiary },
  itemPrice: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primarySoft, borderRadius: 8, padding: 4 },
  qtyBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: 6 },
  qtyBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  qtyValue: { fontSize: 14, fontWeight: '700', color: Colors.primary, minWidth: 16, textAlign: 'center' },
  couponRow: { flexDirection: 'row', gap: 10 },
  couponInput: { flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 12, fontSize: 14 },
  couponAppliedRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.secondarySoft, padding: 12, borderRadius: 10 },
  couponAppliedText: { color: Colors.secondaryDark, fontWeight: '600', fontSize: 14 },
  removeCouponText: { color: Colors.error, fontSize: 13, fontWeight: '600' },
  billTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  billLabel: { fontSize: 14, color: Colors.textSecondary },
  billValue: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500' },
  billValueDiscount: { fontSize: 14, color: Colors.secondary, fontWeight: '600' },
  billTotalRow: { borderTopWidth: 1, borderTopColor: Colors.border, marginTop: 8, paddingTop: 12 },
  billTotalLabel: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  billTotalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },
  footer: { padding: 16, paddingBottom: 32, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
});
