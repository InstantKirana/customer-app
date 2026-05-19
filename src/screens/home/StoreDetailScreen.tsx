import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Alert, StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useCartStore } from '../../store/cartStore';
import { useTranslation } from 'react-i18next';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'StoreDetail'>;

const MOCK_PRODUCTS_BY_STORE: Record<string, any[]> = {
  '1': [
    { id: 'p1', name: 'Tata Salt', nameHi: 'टाटा नमक', price: 22, mrp: 25, unit: '1 kg', storeId: '1', emoji: '🧂', inStock: true, category: 'Grocery' },
    { id: 'p2', name: 'Amul Butter', nameHi: 'अमूल बटर', price: 55, mrp: 60, unit: '100 g', storeId: '1', emoji: '🧈', inStock: true, category: 'Dairy' },
    { id: 'p3', name: 'Whole Wheat Atta', nameHi: 'गेहूं का आटा', price: 55, mrp: 65, unit: '2 kg', storeId: '1', emoji: '🌾', inStock: true, category: 'Grocery' },
    { id: 'p4', name: 'Sunflower Oil', nameHi: 'सूरजमुखी तेल', price: 140, mrp: 160, unit: '1 L', storeId: '1', emoji: '🫙', inStock: false, category: 'Grocery' },
    { id: 'p5', name: 'Amul Milk', nameHi: 'अमूल दूध', price: 28, mrp: 30, unit: '500 ml', storeId: '1', emoji: '🥛', inStock: true, category: 'Dairy' },
    { id: 'p6', name: 'Lay\'s Classic', nameHi: 'लेज़ क्लासिक', price: 20, mrp: 20, unit: '26 g', storeId: '1', emoji: '🥔', inStock: true, category: 'Snacks' },
  ],
};

const CATEGORIES = ['All', 'Grocery', 'Dairy', 'Snacks'];

export default function StoreDetailScreen({ navigation, route }: Props) {
  const { storeId, storeName } = route.params;
  const { t, i18n } = useTranslation();
  const { addItem, items, updateQuantity, storeId: cartStoreId } = useCartStore();
  const [selectedCat, setSelectedCat] = useState('All');
  const isHindi = i18n.language === 'hi';

  const products = MOCK_PRODUCTS_BY_STORE[storeId] ?? [];
  const filtered = selectedCat === 'All' ? products : products.filter((p) => p.category === selectedCat);

  const getQty = (productId: string) => items.find((i) => i.productId === productId)?.quantity ?? 0;

  const handleAdd = (product: any) => {
    const result = addItem({
      productId: product.id,
      name: product.name,
      nameHi: product.nameHi,
      price: product.price,
      mrp: product.mrp,
      image: product.emoji,
      unit: product.unit,
      storeId: product.storeId,
    });

    if (result === 'store_conflict') {
      Alert.alert(
        t('cart.storeConflictTitle'),
        t('cart.storeConflictMsg', { storeName: storeName }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('cart.startNew'), style: 'destructive', onPress: () => {
            useCartStore.getState().clearCart();
            addItem({ productId: product.id, name: product.name, nameHi: product.nameHi, price: product.price, mrp: product.mrp, image: product.emoji, unit: product.unit, storeId: product.storeId });
          }},
        ],
      );
    }
  };

  const totalItems = useCartStore((s) => s.totalItems);
  const total = useCartStore((s) => s.total);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.storeName}>{storeName}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>⭐ 4.5 · 🕐 25 min · 📍 0.4 km</Text>
          </View>
        </View>
        <Badge label="Open" variant="success" dot />
      </View>

      {/* Category Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catContainer}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catTab, selectedCat === cat && styles.catTabActive]}
            onPress={() => setSelectedCat(cat)}>
            <Text style={[styles.catTabText, selectedCat === cat && styles.catTabTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products Grid */}
      <FlatList
        data={filtered}
        numColumns={2}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const qty = getQty(item.id);
          return (
            <TouchableOpacity
              style={styles.productCard}
              onPress={() => navigation.navigate('ProductDetail', { productId: item.id, storeId: item.storeId })}>
              <View style={styles.imgBox}>
                <Text style={styles.productEmoji}>{item.emoji}</Text>
                {!item.inStock && (
                  <View style={styles.outOfStockOverlay}>
                    <Text style={styles.outOfStockText}>{t('store.outOfStock')}</Text>
                  </View>
                )}
              </View>
              <View style={styles.productBody}>
                <Text style={styles.productName} numberOfLines={2}>{isHindi ? item.nameHi : item.name}</Text>
                <Text style={styles.productUnit}>{item.unit}</Text>
                <View style={styles.productFooter}>
                  <View>
                    <Text style={styles.productPrice}>₹{item.price}</Text>
                    {item.mrp > item.price && <Text style={styles.productMrp}>₹{item.mrp}</Text>}
                  </View>
                  {item.inStock ? (
                    qty === 0 ? (
                      <TouchableOpacity style={styles.addBtn} onPress={() => handleAdd(item)}>
                        <Text style={styles.addBtnText}>+ {t('store.addToCart')}</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.qtyControl}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, qty - 1)}>
                          <Text style={styles.qtyBtnText}>−</Text>
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{qty}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, qty + 1)}>
                          <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    )
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Bottom Cart Bar */}
      {totalItems > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartCount}>{totalItems} item{totalItems > 1 ? 's' : ''}</Text>
            <Text style={styles.cartTotal}>₹{total.toFixed(0)}</Text>
          </View>
          <Button title="View Cart →" onPress={() => navigation.navigate('Cart')} size="sm" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, paddingTop: 52, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: Colors.textPrimary },
  headerInfo: { flex: 1 },
  storeName: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  metaRow: { marginTop: 2 },
  meta: { fontSize: 12, color: Colors.textSecondary },
  catScroll: { backgroundColor: Colors.white, maxHeight: 52 },
  catContainer: { paddingHorizontal: 16, gap: 10, alignItems: 'center' },
  catTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  catTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catTabText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  catTabTextActive: { color: Colors.white },
  grid: { padding: 12 },
  row: { gap: 12 },
  productCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden',
    marginBottom: 12, elevation: 2, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4,
  },
  imgBox: { height: 100, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  productEmoji: { fontSize: 44 },
  outOfStockOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  outOfStockText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  productBody: { padding: 10, gap: 4 },
  productName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, lineHeight: 18 },
  productUnit: { fontSize: 11, color: Colors.textTertiary },
  productFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  productPrice: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  productMrp: { fontSize: 11, color: Colors.textTertiary, textDecorationLine: 'line-through' },
  addBtn: { backgroundColor: Colors.primary, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  addBtnText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primarySoft, borderRadius: 8, padding: 4 },
  qtyBtn: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, borderRadius: 6 },
  qtyBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700', lineHeight: 20 },
  qtyValue: { fontSize: 14, fontWeight: '700', color: Colors.primary, minWidth: 16, textAlign: 'center' },
  cartBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.primary, padding: 16, paddingBottom: 28,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  cartCount: { color: Colors.white, fontSize: 12, opacity: 0.85 },
  cartTotal: { color: Colors.white, fontSize: 18, fontWeight: '800' },
});
