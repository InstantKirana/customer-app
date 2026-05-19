import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, StatusBar,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { useTranslation } from 'react-i18next';
import Badge from '../../components/common/Badge';

const MOCK_PRODUCTS = [
  { id: '1', name: 'Tata Salt', nameHi: 'टाटा नमक', price: 22, mrp: 25, unit: '1 kg', storeId: '1', storeName: 'Sharma Kirana', emoji: '🧂' },
  { id: '2', name: 'Amul Butter', nameHi: 'अमूल बटर', price: 55, mrp: 60, unit: '100 g', storeId: '1', storeName: 'Sharma Kirana', emoji: '🧈' },
  { id: '3', name: 'Basmati Rice', nameHi: 'बासमती चावल', price: 120, mrp: 140, unit: '1 kg', storeId: '2', storeName: 'Gupta Store', emoji: '🌾' },
  { id: '4', name: 'Whole Wheat Atta', nameHi: 'गेहूं का आटा', price: 55, mrp: 65, unit: '2 kg', storeId: '1', storeName: 'Sharma Kirana', emoji: '🌾' },
  { id: '5', name: 'Toor Dal', nameHi: 'तुअर दाल', price: 95, mrp: 110, unit: '500 g', storeId: '2', storeName: 'Gupta Store', emoji: '🫘' },
  { id: '6', name: 'Sunflower Oil', nameHi: 'सूरजमुखी तेल', price: 140, mrp: 160, unit: '1 L', storeId: '1', storeName: 'Sharma Kirana', emoji: '🫙' },
];

export default function SearchScreen({ navigation }: any) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(MOCK_PRODUCTS);
  const inputRef = useRef<TextInput>(null);
  const isHindi = i18n.language === 'hi';

  useEffect(() => {
    if (!query.trim()) { setResults(MOCK_PRODUCTS); return; }
    const q = query.toLowerCase();
    setResults(MOCK_PRODUCTS.filter((p) =>
      p.name.toLowerCase().includes(q) || p.nameHi.includes(q) || p.storeName.toLowerCase().includes(q)
    ));
  }, [query]);

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 300); }, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder={t('search.placeholder')}
            placeholderTextColor={Colors.grey400}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {query.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🔍</Text>
          <Text style={styles.emptyText}>{t('search.placeholder')}</Text>
        </View>
      )}

      {query.length > 0 && results.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>😕</Text>
          <Text style={styles.emptyTitle}>{t('search.noResults', { query })}</Text>
          <Text style={styles.emptyText}>{t('search.tryDifferent')}</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productRow}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id, storeId: item.storeId })}>
            <View style={styles.productImg}>
              <Text style={{ fontSize: 32 }}>{item.emoji}</Text>
            </View>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{isHindi ? item.nameHi : item.name}</Text>
              <Text style={styles.storeLabel}>{item.storeName} • {item.unit}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{item.price}</Text>
                {item.mrp > item.price && (
                  <Text style={styles.mrp}>₹{item.mrp}</Text>
                )}
                {item.mrp > item.price && (
                  <Badge label={`${Math.round((1 - item.price / item.mrp) * 100)}% OFF`} variant="success" />
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.white, padding: 16, paddingTop: 52, borderBottomWidth: 1, borderBottomColor: Colors.border },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.grey100, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
  },
  searchIcon: { fontSize: 16 },
  input: { flex: 1, fontSize: 16, color: Colors.textPrimary },
  clearBtn: { fontSize: 14, color: Colors.textTertiary, padding: 4 },
  list: { padding: 16, gap: 12 },
  productRow: {
    flexDirection: 'row', gap: 14, backgroundColor: Colors.white,
    borderRadius: 16, padding: 14,
    elevation: 1, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4,
  },
  productImg: {
    width: 64, height: 64, borderRadius: 12,
    backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  productInfo: { flex: 1, gap: 4 },
  productName: { fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  storeLabel: { fontSize: 12, color: Colors.textTertiary },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  mrp: { fontSize: 13, color: Colors.textTertiary, textDecorationLine: 'line-through' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
});
