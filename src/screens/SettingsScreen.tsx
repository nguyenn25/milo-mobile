import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
  SafeAreaView,
  Keyboard,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Slider from '@react-native-community/slider';
import { RootStackParamList } from '../types/milo';
import { useMilo } from '../context/MiloContext';
import { ArrowLeftIcon } from '../components/Icons';
import { KeyboardScreen } from '../components/KeyboardScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const snapFive = (val: number) => Math.round(Math.max(10, Math.min(100, val)) / 5) * 5;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { safety, updateSafety, logout, showToast } = useMilo();
  const [speedText, setSpeedText] = useState(String(safety.maxDriveSpeed));

  const handleSliderChange = (raw: number) => {
    const snapped = snapFive(raw);
    updateSafety({ maxDriveSpeed: snapped });
    setSpeedText(String(snapped));
  };

  const handleSpeedInputChange = (val: string) => {
    if (val === '') {
      setSpeedText('');
      return;
    }
    // Reject non-digits
    if (!/^\d+$/.test(val)) return;

    const parsed = parseInt(val, 10);
    // Reject keystrokes that exceed 100 instead of jumping to 100
    if (parsed > 100) return;

    setSpeedText(val);
    if (parsed >= 10) {
      updateSafety({ maxDriveSpeed: parsed });
    }
  };

  const handleSpeedBlur = () => {
    Keyboard.dismiss();
    const parsed = parseInt(speedText, 10);
    if (Number.isNaN(parsed) || parsed < 10) {
      setSpeedText(String(safety.maxDriveSpeed));
      showToast('Enter a maximum speed between 10 and 100.', 'error');
      return;
    }
    updateSafety({ maxDriveSpeed: parsed });
    setSpeedText(String(parsed));
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardScreen>
        <View style={styles.content}>
          <View>
            <TouchableOpacity style={styles.backRow} onPress={() => navigation.goBack()}>
              <ArrowLeftIcon size={20} color="#0F172A" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <Text style={styles.heading}>Settings</Text>

            <Text style={styles.sectionTitle}>Connection & Security</Text>
            <View style={styles.card}>
              <View style={[styles.row, styles.rowBorder, styles.rowBetween]}>
                <Text style={styles.rowText}>MILO Status</Text>
                <Text style={styles.badgeConnected}>Connected</Text>
              </View>
              <View style={[styles.row, styles.rowBetween]}>
                <Text style={styles.rowText}>Privacy</Text>
                <Text style={styles.badgeMuted}>End-to-End Encrypted</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Safety Preferences</Text>
            <View style={styles.card}>
              <View style={[styles.row, styles.rowBorder, styles.rowBetween]}>
                <Text style={styles.rowText}>Require password for Manual Drive</Text>
                <Switch
                  value={safety.requirePinForManualDrive}
                  onValueChange={(val) => updateSafety({ requirePinForManualDrive: val })}
                  trackColor={{ false: '#CBD5E1', true: '#0284C7' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={[styles.sliderBlock, styles.rowBorder]}>
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={styles.rowText}>Maximum speed</Text>
                    <Text style={styles.helperSubtext}>
                      Caps the 100% ceiling on Manual Drive
                    </Text>
                  </View>
                  <View style={styles.numberBox}>
                    <TextInput
                      style={styles.numberInput}
                      value={speedText}
                      onChangeText={handleSpeedInputChange}
                      onBlur={handleSpeedBlur}
                      onSubmitEditing={handleSpeedBlur}
                      returnKeyType="done"
                      keyboardType="numeric"
                      maxLength={3}
                    />
                    <Text style={styles.percentText}>%</Text>
                  </View>
                </View>
                <Slider
                  style={{ width: '100%', height: 36 }}
                  minimumValue={10}
                  maximumValue={100}
                  step={5}
                  value={snapFive(safety.maxDriveSpeed)}
                  onValueChange={handleSliderChange}
                  minimumTrackTintColor="#0284C7"
                  maximumTrackTintColor="#CBD5E1"
                  thumbTintColor="#0F172A"
                />
              </View>

              <View style={[styles.row, styles.rowBetween]}>
                <Text style={styles.rowText}>Auto-Pause on signal loss</Text>
                <Switch
                  value={safety.autoPauseOnSignalLoss}
                  onValueChange={(val) => updateSafety({ autoPauseOnSignalLoss: val })}
                  trackColor={{ false: '#CBD5E1', true: '#0284C7' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </KeyboardScreen>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  backText: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  heading: { fontSize: 28, fontWeight: '800', color: '#0F172A', marginBottom: 18 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 14,
  },
  card: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  row: { paddingHorizontal: 16, paddingVertical: 15 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  rowText: { fontSize: 14, fontWeight: '500', color: '#0F172A' },
  helperSubtext: { fontSize: 11, color: '#64748B', marginTop: 2 },
  badgeConnected: { fontSize: 13, fontWeight: '700', color: '#16A34A' },
  badgeMuted: { fontSize: 13, fontWeight: '600', color: '#0284C7' },
  sliderBlock: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  numberBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  numberInput: {
    width: 36,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'right',
    padding: 0,
  },
  percentText: { fontSize: 13, fontWeight: '600', color: '#64748B', marginLeft: 2 },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#DC2626' },
});
