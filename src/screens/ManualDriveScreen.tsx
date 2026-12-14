import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Slider from '@react-native-community/slider';
import { RootStackParamList } from '../types/milo';
import { useMilo } from '../context/MiloContext';
import { LiveCameraCard } from '../components/LiveCameraCard';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { ArrowLeftIcon, AlertCircleIcon, CloseIcon } from '../components/Icons';

type Props = NativeStackScreenProps<RootStackParamList, 'ManualDrive'>;

const clampAndSnapSpeed = (val: number): number => {
  const clamped = Math.max(5, Math.min(100, val));
  return Math.round(clamped / 5) * 5;
};

export const ManualDriveScreen: React.FC<Props> = ({ navigation }) => {
  const { safety, sendDriveVector, triggerSafetyStop, setRobotState, showToast } = useMilo();
  const initialSpeed = clampAndSnapSpeed(safety.maxDriveSpeed || 50);
  const [speed, setSpeed] = useState<number>(initialSpeed);
  const [speedInput, setSpeedInput] = useState<string>(String(initialSpeed));
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  const handleSliderChange = (raw: number) => {
    const snapped = clampAndSnapSpeed(raw);
    setSpeed(snapped);
    setSpeedInput(String(snapped));
  };

  const handleSpeedTextChange = (text: string) => {
    const digitsOnly = text.replace(/[^0-9]/g, '');
    setSpeedInput(digitsOnly);
    const parsed = parseInt(digitsOnly, 10);
    if (!Number.isNaN(parsed) && parsed >= 5 && parsed <= 100) {
      setSpeed(parsed);
    }
  };

  const handleSpeedInputBlur = () => {
    const parsed = parseInt(speedInput, 10);
    if (Number.isNaN(parsed)) {
      setSpeedInput(String(speed));
      showToast('Enter a valid speed between 5 and 100.', 'error');
      return;
    }
    const clamped = Math.max(5, Math.min(100, parsed));
    setSpeed(clamped);
    setSpeedInput(String(clamped));
  };

  const handleEndDrive = () => {
    sendDriveVector(0, 0, 0);
    setRobotState('Standby');
    navigation.goBack();
  };

  const handleSafetyStop = () => {
    sendDriveVector(0, 0, 0);
    triggerSafetyStop();
    setShowEmergencyModal(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backRow} onPress={handleEndDrive}>
          <ArrowLeftIcon size={20} color="#0F172A" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.banner}>
          <Text style={styles.bannerText}>Manual Drive Active — Drive carefully</Text>
        </View>

        <LiveCameraCard height={165} />

        <View style={styles.speedCard}>
          <View style={styles.speedHeader}>
            <Text style={styles.controlLabel}>Manual drive speed</Text>
            <View style={styles.speedInputWrap}>
              <TextInput
                style={styles.speedInput}
                value={speedInput}
                onChangeText={handleSpeedTextChange}
                onBlur={handleSpeedInputBlur}
                onSubmitEditing={handleSpeedInputBlur}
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
            value={clampAndSnapSpeed(speed)}
            onValueChange={handleSliderChange}
            minimumTrackTintColor="#0284C7"
            maximumTrackTintColor="#CBD5E1"
            thumbTintColor="#0F172A"
          />
          <View style={styles.sliderTicks}>
            <Text style={styles.tickText}>5%</Text>
            <Text style={styles.tickText}>50%</Text>
            <Text style={styles.tickText}>100%</Text>
          </View>
        </View>

        <View style={styles.steerSection}>
          <Text style={styles.controlLabel}>Steering Controller</Text>
          <VirtualJoystick
            onMove={(x, y) => sendDriveVector(x, y, speed)}
            onRelease={() => sendDriveVector(0, 0, 0)}
          />
        </View>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.safetyStopButton} onPress={handleSafetyStop}>
            <Text style={styles.safetyStopText}>Safety Stop</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.endDriveButton} onPress={handleEndDrive}>
            <Text style={styles.endDriveText}>End Manual Drive</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Emergency Stop Confirmation Dialog */}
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
              robot is now in Safety Stopped state.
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
  bannerText: { fontSize: 13, fontWeight: '600', color: '#0369A1' },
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
  bottomActions: { gap: 10 },
  safetyStopButton: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  safetyStopText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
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
