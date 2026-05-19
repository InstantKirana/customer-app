import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../navigation/types';
import { Colors } from '../../constants/colors';
import { useTranslation } from 'react-i18next';
// In a real app, you would use react-native-maps
// import MapView, { Marker, Polyline } from 'react-native-maps';

type Props = NativeStackScreenProps<AppStackParamList, 'Tracking'>;

export default function TrackingScreen({ navigation, route }: Props) {
  const { orderId } = route.params;
  const { t } = useTranslation();
  const [status, setStatus] = useState(0); // 0: Pending, 1: Accepted, 2: Picked up, 3: Delivered

  // Mock status updates
  useEffect(() => {
    const timer1 = setTimeout(() => setStatus(1), 3000);
    const timer2 = setTimeout(() => setStatus(2), 6000);
    const timer3 = setTimeout(() => setStatus(3), 9000);
    return () => { clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3); };
  }, []);

  const steps = [
    { label: t('order.status.pending'), emoji: '🕒' },
    { label: t('order.status.accepted'), emoji: '🏪' },
    { label: t('order.pickedUp'), emoji: '🛵' },
    { label: t('order.delivered'), emoji: '🎉' },
  ];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      
      {/* Mock Map Area */}
      <View style={styles.mapArea}>
        <View style={styles.mapOverlay}>
          <Text style={styles.mapText}>🗺️ Live Map</Text>
          <Text style={styles.mapSubText}>Tracking not active in mock mode</Text>
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
      </View>

      {/* Tracking Card */}
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('order.trackingTitle')}</Text>
          <Text style={styles.orderId}>{t('order.orderId', { id: orderId })}</Text>
        </View>

        {status === 2 && (
          <View style={styles.driverInfo}>
            <View style={styles.driverAvatar}><Text style={styles.driverEmoji}>👨‍✈️</Text></View>
            <View style={styles.driverText}>
              <Text style={styles.driverName}>Raju</Text>
              <Text style={styles.driverHeading}>{t('order.driverHeading', { name: 'Raju' })}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Text style={styles.callIcon}>📞</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.stepper}>
          {steps.map((step, index) => {
            const isCompleted = status >= index;
            const isCurrent = status === index;
            return (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.dot, isCompleted && styles.dotCompleted, isCurrent && styles.dotCurrent]} />
                  {index < steps.length - 1 && <View style={[styles.line, status > index && styles.lineCompleted]} />}
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepEmoji}>{step.emoji}</Text>
                  <Text style={[styles.stepLabel, isCompleted && styles.stepLabelCompleted, isCurrent && styles.stepLabelCurrent]}>
                    {step.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  mapArea: { flex: 1, backgroundColor: '#E5E3DF', justifyContent: 'center', alignItems: 'center' },
  mapOverlay: { alignItems: 'center', gap: 8 },
  mapText: { fontSize: 24, fontWeight: '700', color: Colors.textSecondary },
  mapSubText: { fontSize: 14, color: Colors.textTertiary },
  backBtn: { position: 'absolute', top: 52, left: 16, backgroundColor: Colors.white, padding: 10, borderRadius: 12, elevation: 4 },
  backText: { fontSize: 18, color: Colors.textPrimary },
  card: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, elevation: 8, shadowColor: Colors.black, shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  orderId: { fontSize: 14, color: Colors.textTertiary, fontWeight: '500' },
  driverInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.grey50, padding: 16, borderRadius: 16, marginBottom: 24 },
  driverAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.secondarySoft, alignItems: 'center', justifyContent: 'center' },
  driverEmoji: { fontSize: 24 },
  driverText: { flex: 1 },
  driverName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  driverHeading: { fontSize: 13, color: Colors.textSecondary },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  callIcon: { fontSize: 18 },
  stepper: { gap: 0 },
  stepRow: { flexDirection: 'row', minHeight: 60 },
  stepIndicator: { width: 24, alignItems: 'center', marginRight: 12 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.grey300, zIndex: 2 },
  dotCompleted: { backgroundColor: Colors.primary },
  dotCurrent: { borderWidth: 3, borderColor: Colors.primarySoft, width: 16, height: 16, borderRadius: 8 },
  line: { width: 2, flex: 1, backgroundColor: Colors.grey200, marginTop: -4, marginBottom: -4, zIndex: 1 },
  lineCompleted: { backgroundColor: Colors.primary },
  stepContent: { flexDirection: 'row', alignItems: 'flex-start', flex: 1, gap: 12, paddingTop: -2 },
  stepEmoji: { fontSize: 20 },
  stepLabel: { fontSize: 16, color: Colors.textTertiary, fontWeight: '500', marginTop: 2 },
  stepLabelCompleted: { color: Colors.textPrimary },
  stepLabelCurrent: { color: Colors.primary, fontWeight: '700' },
});
