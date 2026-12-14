import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useMilo } from '../context/MiloContext';
import { LockIcon, AlertCircleIcon } from '../components/Icons';

export const LoginScreen: React.FC = () => {
  const { login } = useMilo();
  const [userId, setUserId] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConnect = () => {
    const result = login(userId, pin);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Authentication failed.');
    } else {
      setErrorMsg(null);
    }
  };

  const fillTestUser = () => {
    setUserId('milo-test');
    setPin('2468');
    setErrorMsg(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>MILO HOME ROBOTICS</Text>
        </View>
        <Text style={styles.heading}>Welcome to MILO</Text>
        <Text style={styles.subheading}>Sign in to authorize your control session.</Text>

        {errorMsg && (
          <View style={styles.errorBox}>
            <AlertCircleIcon size={16} color="#DC2626" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <Text style={styles.label}>User ID</Text>
        <TextInput
          style={[styles.input, errorMsg && !userId.trim() ? styles.inputError : null]}
          placeholder="Enter your user ID"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          value={userId}
          onChangeText={(val) => {
            setUserId(val);
            if (errorMsg) setErrorMsg(null);
          }}
        />

        <Text style={styles.label}>PIN</Text>
        <TextInput
          style={[styles.input, errorMsg && !pin.trim() ? styles.inputError : null]}
          placeholder="Enter your PIN"
          placeholderTextColor="#94A3B8"
          secureTextEntry
          keyboardType="number-pad"
          value={pin}
          onChangeText={(val) => {
            setPin(val);
            if (errorMsg) setErrorMsg(null);
          }}
          onSubmitEditing={handleConnect}
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleConnect}>
          <Text style={styles.primaryButtonText}>Connect</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testUserButton} onPress={fillTestUser}>
          <Text style={styles.testUserText}>Use Test User (milo-test / 2468)</Text>
        </TouchableOpacity>

        <View style={styles.securityFooter}>
          <LockIcon size={14} color="#64748B" />
          <Text style={styles.securityText}>Protected Session • Post-Login Routes Gated</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
    letterSpacing: 0.6,
  },
  heading: { fontSize: 28, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  subheading: { fontSize: 14, color: '#64748B', marginBottom: 22 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#B91C1C' },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 16,
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  primaryButton: {
    backgroundColor: '#0284C7',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  testUserButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  testUserText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  securityFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
  },
  securityText: { fontSize: 12, color: '#64748B' },
});
