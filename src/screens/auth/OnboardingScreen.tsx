import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Dimensions, Animated, StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { Storage, StorageKeys } from '../../services/storage';
import { changeLanguage } from '../../i18n';
import Button from '../../components/common/Button';

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

const slides = [
  {
    id: '1', emoji: '🛒',
    titleEn: 'Order from your local kirana',
    titleHi: 'अपने पास की किराना दुकान से ऑर्डर करें',
    descEn: 'Get groceries delivered from stores near you in under 45 minutes',
    descHi: '45 मिनट से कम में आपके नज़दीकी दुकानों से सामान पाएं',
    bg: Colors.primarySoft,
  },
  {
    id: '2', emoji: '🥦',
    titleEn: 'Fresh products, best prices',
    titleHi: 'ताज़ा सामान, बेहतरीन दाम',
    descEn: 'Shop from trusted neighbourhood kirana stores with real-time stock',
    descHi: 'भरोसेमंद पड़ोस की किराना दुकानों से असली स्टॉक के साथ खरीदारी करें',
    bg: Colors.secondarySoft,
  },
  {
    id: '3', emoji: '📍',
    titleEn: 'Live order tracking',
    titleHi: 'लाइव ऑर्डर ट्रैकिंग',
    descEn: 'Track your delivery on the map from store to your door',
    descHi: 'दुकान से आपके दरवाज़े तक मैप पर डिलीवरी ट्रैक करें',
    bg: '#EBF5FB',
  },
];

export default function OnboardingScreen({ navigation }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lang, setLang] = useState<'en' | 'hi'>('hi');
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleLangToggle = (l: 'en' | 'hi') => {
    setLang(l);
    changeLanguage(l);
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      Storage.setBool(StorageKeys.ONBOARDING_DONE, true);
      navigation.replace('Login');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Language toggle */}
      <View style={styles.langRow}>
        {(['hi', 'en'] as const).map((l) => (
          <TouchableOpacity
            key={l}
            style={[styles.langBtn, lang === l && styles.langBtnActive]}
            onPress={() => handleLangToggle(l)}>
            <Text style={[styles.langText, lang === l && styles.langTextActive]}>
              {l === 'hi' ? 'हिंदी' : 'English'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => i.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width, backgroundColor: item.bg }]}>
            <Text style={styles.slideEmoji}>{item.emoji}</Text>
            <Text style={styles.slideTitle}>{lang === 'hi' ? item.titleHi : item.titleEn}</Text>
            <Text style={styles.slideDesc}>{lang === 'hi' ? item.descHi : item.descEn}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp' });
          const opacity = scrollX.interpolate({ inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' });
          return <Animated.View key={i} style={[styles.dot, { width: dotWidth, opacity }]} />;
        })}
      </View>

      <View style={styles.footer}>
        <Button
          title={currentIndex === slides.length - 1 ? (lang === 'hi' ? 'शुरू करें' : 'Get Started') : (lang === 'hi' ? 'आगे' : 'Next')}
          onPress={handleNext}
          fullWidth size="lg"
        />
        {currentIndex < slides.length - 1 && (
          <TouchableOpacity onPress={() => { Storage.setBool(StorageKeys.ONBOARDING_DONE, true); navigation.replace('Login'); }}>
            <Text style={styles.skipText}>{lang === 'hi' ? 'छोड़ें' : 'Skip'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  langRow: { flexDirection: 'row', gap: 8, alignSelf: 'flex-end', padding: 20, paddingBottom: 0 },
  langBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: Colors.border },
  langBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  langText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  langTextActive: { color: Colors.white },
  slide: { alignItems: 'center', justifyContent: 'center', padding: 40, gap: 20 },
  slideEmoji: { fontSize: 80 },
  slideTitle: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center', lineHeight: 34 },
  slideDesc: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginVertical: 24 },
  dot: { height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  footer: { padding: 24, gap: 16, paddingBottom: 40 },
  skipText: { textAlign: 'center', color: Colors.textSecondary, fontSize: 15, fontWeight: '500' },
});
