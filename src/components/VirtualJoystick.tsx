import React, { useRef } from 'react';
import { View, PanResponder, StyleSheet, Animated } from 'react-native';

interface Props {
  size?: number;
  onMove: (x: number, y: number) => void;
  onRelease: () => void;
}

export const VirtualJoystick: React.FC<Props> = ({ size = 148, onMove, onRelease }) => {
  const knobSize = 46;
  const maxRadius = (size - knobSize) / 2;
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastSentRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const resetStick = () => {
    Animated.spring(pan, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: false,
    }).start();
    if (lastSentRef.current !== null) {
      lastSentRef.current = null;
      onRelease();
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        lastSentRef.current = null;
      },
      onPanResponderMove: (_, gesture) => {
        let dx = gesture.dx;
        let dy = gesture.dy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Clamp thumb inside the outer steering ring
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }

        pan.setValue({ x: dx, y: dy });

        const normX = Number((dx / maxRadius).toFixed(2));
        const normY = Number((-dy / maxRadius).toFixed(2));
        const now = Date.now();
        const prev = lastSentRef.current;

        // Deduplicate & throttle so holding outside the ring doesn't spam identical packets
        const changed =
          !prev || Math.abs(normX - prev.x) >= 0.03 || Math.abs(normY - prev.y) >= 0.03;
        const elapsed = !prev || now - prev.time >= 60;

        if (changed && elapsed) {
          lastSentRef.current = { x: normX, y: normY, time: now };
          onMove(normX, normY);
        }
      },
      onPanResponderRelease: resetStick,
      onPanResponderTerminate: resetStick,
    })
  ).current;

  return (
    <View style={[styles.outerRing, { width: size, height: size, borderRadius: size / 2 }]}>
      <View
        style={[
          styles.innerRing,
          { width: size * 0.66, height: size * 0.66, borderRadius: (size * 0.66) / 2 },
        ]}
      />
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.knob,
          {
            width: knobSize,
            height: knobSize,
            borderRadius: knobSize / 2,
            transform: pan.getTranslateTransform(),
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  outerRing: {
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#94A3B8',
    borderStyle: 'dashed',
  },
  knob: {
    backgroundColor: '#0284C7',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
});
