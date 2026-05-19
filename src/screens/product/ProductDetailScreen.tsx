import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useCartStore } from '../../store/cartStore';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

type Props = NativeStackScreenProps<AppStackParamList, 'ProductDetail'>;

const MOCK: Record<string, any> = {
  p1: { id: 'p1', name: 'Tata Salt', nameHi: 'टाटा नमक', price: 22, mrp: 25, unit: '1 kg', storeId: '1', storeName: 'Sharma Kirana', emoji: '🧂', inStock: true, desc: 'Iodized salt from Tata. Pure, clean, and healthy for daily cooking.', descHi: 'टाटा का आयोडीन युक्त नमक। रोज़ाना खाना पकाने के लिए शुद्ध और स्वस्थ।' },
};

export default function ProductDetailScreen({ navigation, route }: Props) {
  const { productId } = route.params;
  const { t, i18n } = useTranslation();
  const { addItem, items, updateQuantity } = useCartStore();
  const product = MOCK[productId] ?? MOCK['p1'];
  const isHindi = i18n.language === 'hi';
  const qty = items.find((i) => i.productId === product.id)?.quantity ?? 0;
  const discount = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  const handleAdd = () => addItem({ productId: product.id, name: product.name, nameHi: product.nameHi, price: product.price, mrp: product.mrp, image: product.emoji, unit: product.unit, storeId: product.storeId });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>
      <ScrollView>
        <View style={styles.imageBox}>
          <Text style={styles.emoji}>{product.emoji}</Text>
          {discount > 0 && <Badge label={`${discount}% OFF`} variant="success" style={styles.discountBadge} />}
        </View>
        <View style={styles.body}>
          <Text style={styles.productName}>{isHindi ? product.nameHi : product.name}</Text>
          <Text style={styles.storeName}>📍 {product.storeName} · {product.unit}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{product.price}</Text>
            {product.mrp > product.price && <Text style={styles.mrp}>₹{product.mrp}</Text>}
            {product.mrp > product.price && <Text style={styles.saving}>{t('product.youSave', { amount: product.mrp - product.price })}</Text>}
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.desc}>{isHindi ? product.descHi : product.desc}</Text>
          </View>
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {product.inStock ? (
          qty === 0 ? (
            <Button title={t('product.addToCart')} onPress={handleAdd} fullWidth size="lg" />
          ) : (
             <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(product.id, qty - 1)}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyCount}>{qty} in cart</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(product.id, qty + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          )
        ) : (
          <Button title={t('product.outOfStock')} onPress={() => {}} fullWidth size="lg" disabled />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  backBtn: { position: 'absolute', top: 52, left: 16, zIndex: 10, backgroundColor: Colors.white, borderRadius: 12, padding: 10, elevation: 4 },
  backText: { fontSize: 18, color: Colors.textPrimary },
  imageBox: { height: 260, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 100 },
  discountBadge: { position: 'absolute', top: 16, right: 16 },
  body: { padding: 20, gap: 6 },
  productName: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  storeName: { fontSize: 13, color: Colors.textTertiary },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  price: { fontSize: 26, fontWeight: '800', color: Colors.primary },
  mrp: { fontSize: 16, color: Colors.textTertiary, textDecorationLine: 'line-through' },
  saving: { fontSize: 13, color: Colors.secondary, fontWeight: '600' },
  section: { marginTop: 16, gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  desc: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22 },
  footer: { padding: 16, paddingBottom: 32, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, backgroundColor: Colors.primarySoft, borderRadius: 16, padding: 14 },
  qtyBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { color: Colors.white, fontSize: 22, fontWeight: '700' },
  qtyCount: { fontSize: 16, fontWeight: '700', color: Colors.primary },
});
