import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, StatusBar, FlatList, Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useAuthStore } from '../../store/authStore';
import { useLocationStore } from '../../store/locationStore';
import { useCartStore } from '../../store/cartStore';
import { useTranslation } from 'react-i18next';
import { API } from '../../services/api';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

// ---- Mock data for development ----
const MOCK_CATEGORIES = [
  { id: '1', name: 'Grocery', nameHi: 'किराना', emoji: '🛒' },
  { id: '2', name: 'Fruits & Veg', nameHi: 'फल-सब्ज़ी', emoji: '🥦' },
  { id: '3', name: 'Dairy', nameHi: 'डेयरी', emoji: '🥛' },
  { id: '4', name: 'Snacks', nameHi: 'स्नैक्स', emoji: '🍪' },
  { id: '5', name: 'Beverages', nameHi: 'पेय', emoji: '🧃' },
  { id: '6', name: 'Cleaning', nameHi: 'सफ़ाई', emoji: '🧹' },
];

const MOCK_STORES = [
  { id: '1', name: 'Sharma Kirana Store', rating: 4.5, deliveryTime: 25, distance: 0.4, minOrder: 99, isOpen: true, image: '🏪', tags: ['Grocery', 'Dairy'] },
  { id: '2', name: 'Gupta General Store', rating: 4.2, deliveryTime: 35, distance: 0.8, minOrder: 149, isOpen: true, image: '🏬', tags: ['Grocery', 'Snacks'] },
  { id: '3', name: 'Verma Supermarket', rating: 4.7, deliveryTime: 20, distance: 1.1, minOrder: 199, isOpen: false, image: '🏢', tags: ['All Items'] },
  { id: '4', name: 'Patel Daily Needs', rating: 4.0, deliveryTime: 40, distance: 1.5, minOrder: 99, isOpen: true, image: '🏪', tags: ['Grocery'] },
];

const MOCK_BANNERS = [
  { id: '1', title: '20% OFF', subtitle: 'On first order', bg: Colors.primary, emoji: '🎉' },
  { id: '2', title: 'Free Delivery', subtitle: 'Orders above ₹299', bg: Colors.secondary, emoji: '🛵' },
  { id: '3', title: 'Fresh Fruits', subtitle: 'Daily delivery', bg: Colors.accent, emoji: '🍎' },
];

type Props = NativeStackScreenProps<AppStackParamList, 'BottomTabs'>;

export default function HomeScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { selectedAddress } = useLocationStore();
  const totalItems = useCartStore((s) => s.totalItems);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const isHindi = i18n.language === 'hi';

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const filteredStores = selectedCategory
    ? MOCK_STORES.filter((s) => s.tags.some((t) => t.toLowerCase().includes(selectedCategory.toLowerCase())))
    : MOCK_STORES;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.deliverTo}>{t('home.deliverTo')} 📍</Text>
          <Text style={styles.address} numberOfLines={1}>
            {selectedAddress?.line1 ?? 'Bhopal, Madhya Pradesh'}
          </Text>
        </View>
        <TouchableOpacity style={styles.cartBtn} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartEmoji}>🛒</Text>
          {totalItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>

        {/* Greeting */}
        <View style={styles.greeting}>
          <Text style={styles.greetingText}>
            {t('home.greeting', { name: user?.name?.split(' ')[0] ?? 'there' })}
          </Text>
        </View>

        {/* Search Bar */}
        <TouchableOpacity style={styles.searchBar} onPress={() => navigation.navigate('SearchMain' as any)}>
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchText}>{t('home.searchPlaceholder')}</Text>
        </TouchableOpacity>

        {/* Banners */}
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={MOCK_BANNERS}
          keyExtractor={(i) => i.id}
          contentContainerStyle={styles.bannerList}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.banner, { backgroundColor: item.bg }]}>
              <View>
                <Text style={styles.bannerTitle}>{item.title}</Text>
                <Text style={styles.bannerSub}>{item.subtitle}</Text>
              </View>
              <Text style={styles.bannerEmoji}>{item.emoji}</Text>
            </TouchableOpacity>
          )}
        />

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
        </View>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={MOCK_CATEGORIES}
          keyExtractor={(i) => i.id}
          contentContainerStyle={styles.catList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.catPill, selectedCategory === item.id && styles.catPillActive]}
              onPress={() => setSelectedCategory(selectedCategory === item.id ? null : item.id)}>
              <Text style={styles.catEmoji}>{item.emoji}</Text>
              <Text style={[styles.catName, selectedCategory === item.id && styles.catNameActive]}>
                {isHindi ? item.nameHi : item.name}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Nearby Stores */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.nearbyStores')}</Text>
          <TouchableOpacity><Text style={styles.seeAll}>{t('common.seeAll')}</Text></TouchableOpacity>
        </View>

        {filteredStores.map((store) => (
          <TouchableOpacity
            key={store.id}
            style={styles.storeCard}
            onPress={() => navigation.navigate('StoreDetail', { storeId: store.id, storeName: store.name })}>
            <View style={styles.storeImageBox}>
              <Text style={styles.storeEmoji}>{store.image}</Text>
            </View>
            <View style={styles.storeInfo}>
              <View style={styles.storeRow}>
                <Text style={styles.storeName}>{store.name}</Text>
                {!store.isOpen && <Badge label={t('home.closed')} variant="error" />}
              </View>
              <View style={styles.storeMeta}>
                <Text style={styles.metaText}>⭐ {store.rating}</Text>
                <Text style={styles.metaDot}>·</Text>
                <Text style={styles.metaText}>🕐 {t('home.deliveryTime', { time: store.deliveryTime })}</Text>
                <Text style={styles.metaDot}>·</Text>
                <Text style={styles.metaText}>📍 {t('home.kmAway', { dist: store.distance })}</Text>
              </View>
              <Text style={styles.minOrder}>{t('home.minOrder', { amount: store.minOrder })}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, paddingTop: 52, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerLeft: { flex: 1 },
  deliverTo: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500' },
  address: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, maxWidth: 240 },
  cartBtn: { position: 'relative', padding: 8 },
  cartEmoji: { fontSize: 24 },
  cartBadge: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: Colors.primary, borderRadius: 10,
    minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center',
  },
  cartBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
  greeting: { padding: 16, paddingBottom: 0 },
  greetingText: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    margin: 16, padding: 14, backgroundColor: Colors.white,
    borderRadius: 14, borderWidth: 1, borderColor: Colors.border,
    elevation: 2, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4,
  },
  searchIcon: { fontSize: 16 },
  searchText: { color: Colors.textTertiary, fontSize: 15 },
  bannerList: { paddingHorizontal: 16, gap: 12, paddingBottom: 4 },
  banner: {
    width: 220, height: 100, borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  bannerTitle: { fontSize: 20, fontWeight: '800', color: Colors.white },
  bannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  bannerEmoji: { fontSize: 40 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  seeAll: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  catList: { paddingHorizontal: 16, gap: 10, paddingBottom: 8 },
  catPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: Colors.white, borderRadius: 30,
    borderWidth: 1, borderColor: Colors.border,
  },
  catPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catEmoji: { fontSize: 16 },
  catName: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
  catNameActive: { color: Colors.white },
  storeCard: {
    flexDirection: 'row', gap: 14, marginHorizontal: 16, marginBottom: 12,
    backgroundColor: Colors.white, borderRadius: 16, padding: 14,
    elevation: 2, shadowColor: Colors.black, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 6,
  },
  storeImageBox: {
    width: 72, height: 72, borderRadius: 14,
    backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  storeEmoji: { fontSize: 32 },
  storeInfo: { flex: 1, gap: 6 },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  storeName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  storeMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, color: Colors.textSecondary },
  metaDot: { color: Colors.textTertiary },
  minOrder: { fontSize: 12, color: Colors.textTertiary },
});
