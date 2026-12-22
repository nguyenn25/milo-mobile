import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Keyboard,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Slider from '@react-native-community/slider';
import { RootStackParamList } from '../types/milo';
import { useMilo } from '../context/MiloContext';
import { LiveCameraCard } from '../components/LiveCameraCard';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { SafetyStopButton } from '../components/SafetyStopButton';
import { KeyboardScreen } from '../components/KeyboardScreen';
import { ArrowLeftIcon, AlertCircleIcon, CloseIcon } from '../components/Icons';

type Props = NativeStackScreenProps<RootStackParamList, 'ManualDrive'>;

const clampAndSnapSpeed = (val: number): number => {
  const clamped = Math.max(5, Math.min(100, val));
  return Math.round(clamped / 5) * 5;
};

export const ManualDriveScreen: React.FC<Props> = ({ navigation }) => {
  const {
    safety,
    isStopped,
    sendDriveVector,
    triggerSafetyStop,
    restartRobot,
    setRobotState,
    showToast,
  } = useMilo();

  const [speedPercent, setSpeedPercent] = useState<number>(50);
  const [speedInput, setSpeedInput] = useState<string>('50');
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  const effectiveSpeed = Math.round((speedPercent / 100) * safety.maxDriveSpeed);

  const handleSliderChange = (raw: number) => {
    const snapped = clampAndSnapSpeed(raw);
    setSpeedPercent(snapped);
    setSpeedInput(String(snapped));
  };

  const handleSpeedTextChange = (text: string) => {
    if (text === '') {
      setSpeedInput('');
      return;
    }
    if (!/^\d+$/.test(text)) return;

    const parsed = parseInt(text, 10);
    // Reject keystrokes over 100 instead of silently jumping to 100
    if (parsed > 100) return;

    setSpeedInput(text);
    if (parsed >= 5) {
      setSpeedPercent(parsed);
    }
  };

  const handleSpeedInputBlur = () => {
    Keyboard.dismiss();
    const parsed = parseInt(speedInput, 10);
    if (Number.isNaN(parsed) || parsed < 5) {
      setSpeedInput(String(speedPercent));
      showToast('Enter a valid speed between 5 and 100.', 'error');
      return;
    }
    setSpeedPercent(parsed);
    setSpeedInput(String(parsed));
  };

  const handleEndDrive = () => {
    sendDriveVector(0, 0, 0);
    if (!isStopped) {
      setRobotState('Standby');
    }
    navigation.goBack();
  };

  const handleSafetyStop = () => {
    sendDriveVector(0, 0, 0);
    triggerSafetyStop();
    setShowEmergencyModal(true);
  };

  const handleRestart = () => {
    restartRobot();
    setRobotState('Manual Drive');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardScreen>
        <View style={styles.content}>
          <TouchableOpacity style={styles.backRow} onPress={handleEndDrive}>
            <ArrowLeftIcon size={20} color="#0F172A" />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <View style={[styles.banner, isStopped && styles.stoppedBanner]}>
            <Text style={[styles.bannerText, isStopped && styles.stoppedBannerText]}>
              {isStopped
                ? 'Safety Stop Active: tap Restart MILO to resume driving'
                : 'Manual Drive Active: drive carefully'}
            </Text>
          </View>

          <LiveCameraCard height={165} />

          <View style={styles.speedCard}>
            <View style={styles.speedHeader}>
              <View>
                <Text style={styles.controlLabel}>Manual drive speed</Text>
                <Text style={styles.effectiveText}>
                  Output: {effectiveSpeed} / {safety.maxDriveSpeed} max
                </Text>
              </View>
              <View style={styles.speedInputWrap}>
                <TextInput
                  style={styles.speedInput}
                  value={speedInput}
                  onChangeText={handleSpeedTextChange}
                  onBlur={handleSpeedInputBlur}
                  onSubmitEditing={handleSpeedInputBlur}
                  returnKeyType="done"
                  keyboardType="numeric"
                  maxLength={3}
                  accessibilityLabel="Manual drive speed percentage"
                />
                <Text style={styles.percentSuffix}>%</Text>
              </View>
            </View>

            <Slider
              style={styles.horizontalSlider}
              minimumValue={5}
              maximumValue={100}
              step={5}
              value={clampAndSnapSpeed(speedPercent)}
              onValueChange={handleSliderChange}
              minimumTrackTintColor="#0284C7"
              maximumTrackTintColor="#CBD5E1"
              thumbTintColor="#0F172A"
            />
            <View style={styles.sliderTicks}>
              <Text style={styles.tickText}>5%</Text>
              <Text style={styles.tickText}>50% ({Math.round(safety.maxDriveSpeed * 0.5)})</Text>
              <Text style={styles.tickText}>100% ({safety.maxDriveSpeed})</Text>
            </View>
          </View>

          <View style={[styles.steerSection, isStopped && styles.disabledOverlay]}>
            <Text style={styles.controlLabel}>Steering Controller</Text>
            <VirtualJoystick
              onMove={(x, y) => {
                if (!isStopped) sendDriveVector(x, y, speedPercent);
              }}
              onRelease={() => sendDriveVector(0, 0, 0)}
            />
          </View>

          <View style={styles.bottomActions}>
            <SafetyStopButton
              isStopped={isStopped}
              onStop={handleSafetyStop}
              onRestart={handleRestart}
            />

            <TouchableOpacity style={styles.endDriveButton} onPress={handleEndDrive}>
              <Text style={styles.endDriveText}>End Manual Drive</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardScreen>

      <Modal
        visible={showEmergencyModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowEmergencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <AlertCircleIcon size={22} color="#DC2626" />
                <Text style={styles.modalTitle}>Emergency Stop Activated</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowEmergencyModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <CloseIcon size={20} color="#475569" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalBody}>
              MILO has performed an immediate emergency stop. All drive motors are halted and the
              robot is now in Safety Stopped state. Tap Restart MILO when it is safe to resume.
            </Text>

            <TouchableOpacity
              style={styles.modalAcknowledgeBtn}
              onPress={() => setShowEmergencyModal(false)}
            >
              <Text style={styles.modalAcknowledgeText}>Acknowledge</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    justifyContent: 'space-between',
  },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  backText: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  banner: {
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  stoppedBanner: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  bannerText: { fontSize: 13, fontWeight: '600', color: '#0369A1' },
  stoppedBannerText: { color: '#991B1B' },
  speedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  speedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  controlLabel: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  effectiveText: { fontSize: 11, color: '#64748B', fontWeight: '500', marginTop: 2 },
  speedInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  speedInput: {
    width: 38,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'right',
    padding: 0,
  },
  percentSuffix: { fontSize: 13, fontWeight: '600', color: '#64748B', marginLeft: 2 },
  horizontalSlider: { width: '100%', height: 36 },
  sliderTicks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  tickText: { fontSize: 11, color: '#64748B', fontWeight: '500' },
  steerSection: { alignItems: 'center', gap: 10 },
  disabledOverlay: { opacity: 0.45 },
  bottomActions: { gap: 10 },
  endDriveButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  endDriveText: { color: '#0F172A', fontSize: 15, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#991B1B' },
  modalBody: { fontSize: 14, color: '#334155', lineHeight: 20, marginBottom: 18 },
  modalAcknowledgeBtn: {
    backgroundColor: '#DC2626',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalAcknowledgeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
