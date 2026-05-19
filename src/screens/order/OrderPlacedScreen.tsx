import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar, Animated } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useTranslation } from 'react-i18next';
import Button from '../../components/common/Button';

type Props = NativeStackScreenProps<AppStackParamList, 'OrderPlaced'>;

export default function OrderPlacedScreen({ navigation, route }: Props) {
  const { orderId, estimatedTime } = route.params;
  const { t } = useTranslation();
  const scale = new Animated.Value(0);

  useEffect(() => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 50,
      friction: 5,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <View style={styles.content}>
        <Animated.Text style={[styles.emoji, { transform: [{ scale }] }]}>🎉</Animated.Text>
        <Text style={styles.title}>{t('order.placed')}</Text>
        <Text style={styles.desc}>{t('order.placedDesc', { id: orderId })}</Text>
        <View style={styles.timeBox}>
          <Text style={styles.timeLabel}>{t('order.estimatedTime', { time: estimatedTime })}</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <Button
          title={t('order.trackOrder')}
          onPress={() => navigation.replace('Tracking', { orderId })}
          fullWidth size="lg"
        />
        <Button
          title={t('order.continueShopping')}
          onPress={() => navigation.navigate('BottomTabs')}
          variant="ghost" fullWidth size="lg" style={styles.shoppingBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  emoji: { fontSize: 80, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center' },
  desc: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  timeBox: { backgroundColor: Colors.secondarySoft, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, marginTop: 16 },
  timeLabel: { color: Colors.secondaryDark, fontSize: 16, fontWeight: '700' },
  footer: { padding: 24, paddingBottom: 40, gap: 12 },
  shoppingBtn: { marginTop: 4 },
});
