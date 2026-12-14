import React, { createContext, useContext, useState, useRef } from 'react';
import { RobotState, SafetySettings } from '../types/milo';
import { ToastBanner, ToastMessage } from '../components/ToastBanner';

export const AUTHORIZED_USERS: Record<string, string> = {
  'milo-test': '2468',
  nam: '2468',
};

interface LoginResult {
  ok: boolean;
  error?: string;
}

interface MiloContextType {
  userId: string;
  pin: string;
  isAuthenticated: boolean;
  robotState: RobotState;
  batteryPercent: number;
  safety: SafetySettings;
  login: (id: string, userPin: string) => LoginResult;
  logout: () => void;
  verifyManualPin: (inputPin: string) => { ok: boolean; error?: string };
  showToast: (text: string, type?: 'error' | 'info' | 'success') => void;
  updateSafety: (partial: Partial<SafetySettings>) => void;
  sendAiCommand: (text: string) => void;
  selectWaypoint: (room: string) => void;
  sendDriveVector: (x: number, y: number, speedPercent: number) => void;
  triggerSafetyStop: () => void;
  setRobotState: (state: RobotState) => void;
}

const MiloContext = createContext<MiloContextType | undefined>(undefined);

export const MiloProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState('');
  const [pin, setPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [robotState, setRobotState] = useState<RobotState>('Standby');
  const [batteryPercent] = useState(85);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [safety, setSafety] = useState<SafetySettings>({
    requirePinForManualDrive: true,
    maxDriveSpeed: 50,
    autoPauseOnSignalLoss: true,
  });

  const showToast = (text: string, type: 'error' | 'info' | 'success' = 'error') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const login = (id: string, userPin: string): LoginResult => {
    const cleanId = id.trim();
    const cleanPin = userPin.trim();

    if (!cleanId || !cleanPin) {
      const msg = 'User ID and PIN are required.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const expectedPin = AUTHORIZED_USERS[cleanId];
    if (!expectedPin || expectedPin !== cleanPin) {
      // Generic message: never reveal whether User ID or PIN was wrong
      const msg = 'Invalid User ID or PIN.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    setUserId(cleanId);
    setPin(cleanPin);
    setIsAuthenticated(true);
    setRobotState('Standby');
    showToast(`Connected as ${cleanId}`, 'success');
    return { ok: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUserId('');
    setPin('');
  };

  const verifyManualPin = (inputPin: string): { ok: boolean; error?: string } => {
    const clean = inputPin.trim();
    if (!clean) {
      const msg = 'Please enter your PIN to unlock manual controls.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
    const activePin = pin || AUTHORIZED_USERS['milo-test'];
    if (clean !== activePin) {
      const msg = 'Invalid PIN. Manual controls remain locked.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
    return { ok: true };
  };

  const updateSafety = (partial: Partial<SafetySettings>) => {
    setSafety((prev) => ({ ...prev, ...partial }));
  };

  const sendAiCommand = (text: string) => {
    console.log('[WS -> AI Node] Command:', { type: 'ai_command', payload: text });
    setRobotState('Navigating');
  };

  const selectWaypoint = (room: string) => {
    console.log('[WS -> ROS 2] Waypoint:', { type: 'nav_waypoint', room });
    setRobotState('Navigating');
  };

  const sendDriveVector = (x: number, y: number, speedPercent: number) => {
    console.log('[WS -> ROS 2] Twist:', {
      type: 'cmd_vel',
      linear_x: Number((y * (speedPercent / 100)).toFixed(2)),
      angular_z: Number((-x * (speedPercent / 100)).toFixed(2)),
    });
  };

  const triggerSafetyStop = () => {
    console.warn('[WS -> ROS 2] IMMEDIATE SAFETY STOP');
    setRobotState('Safety Stopped');
  };

  return (
    <MiloContext.Provider
      value={{
        userId,
        pin,
        isAuthenticated,
        robotState,
        batteryPercent,
        safety,
        login,
        logout,
        verifyManualPin,
        showToast,
        updateSafety,
        sendAiCommand,
        selectWaypoint,
        sendDriveVector,
        triggerSafetyStop,
        setRobotState,
      }}
    >
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      {children}
    </MiloContext.Provider>
  );
};

export const useMilo = () => {
  const ctx = useContext(MiloContext);
  if (!ctx) throw new Error('useMilo must be used inside MiloProvider');
  return ctx;
};
