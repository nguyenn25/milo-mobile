import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AlertCircleIcon, CloseIcon } from './Icons';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'error' | 'info' | 'success';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isSuccess = toast.type === 'success';

  return (
    <View
      style={[
        styles.banner,
        isError ? styles.errorBg : isSuccess ? styles.successBg : styles.infoBg,
      ]}
    >
      <AlertCircleIcon
        size={18}
        color={isError ? '#DC2626' : isSuccess ? '#16A34A' : '#0284C7'}
      />
      <Text
        style={[
          styles.text,
          isError ? styles.errorText : isSuccess ? styles.successText : styles.infoText,
        ]}
      >
        {toast.text}
      </Text>
      <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <CloseIcon size={16} color="#475569" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    width: '92%',
    maxWidth: 460,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  errorBg: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  successBg: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  infoBg: { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' },
  text: { flex: 1, fontSize: 13, fontWeight: '600' },
  errorText: { color: '#991B1B' },
  successText: { color: '#166534' },
  infoText: { color: '#075985' },
});
