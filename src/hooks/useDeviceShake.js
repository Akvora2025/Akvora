import { useCallback, useEffect, useRef, useState } from 'react';

const SPIKE_WINDOW_MS = 500;
const MODERATE_SHAKE_THRESHOLD = 15; // m/s^2 linear acceleration
const STRONG_SHAKE_THRESHOLD = 24; // m/s^2 single brisk shake
const SHAKE_COOLDOWN_MS = 1200;

const detectInitialPermissionState = () => {
  if (typeof window === 'undefined' || typeof window.DeviceMotionEvent === 'undefined') {
    return { supported: false, needsPrompt: false, permission: 'unsupported' };
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const platform = typeof navigator !== 'undefined' ? navigator.platform : '';
  const maxTouch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  const isAppleTouch = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouch > 1);
  const requiresPermission =
    isAppleTouch && typeof window.DeviceMotionEvent.requestPermission === 'function';
  return {
    supported: true,
    needsPrompt: requiresPermission,
    permission: requiresPermission ? 'prompt' : 'granted'
  };
};

/**
 * Mobile DeviceMotion shake detector with iOS permission flow, gravity-removal high-pass
 * filtering, cooldown debouncing, and safe fallback when sensors are unavailable.
 */
export const useDeviceShake = (onShake, { enabled = true } = {}) => {
  const initial = detectInitialPermissionState();
  const [supported] = useState(initial.supported);
  const [needsPermission] = useState(initial.needsPrompt);
  const [permissionState, setPermissionState] = useState(initial.permission);

  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;

  const lastShakeAtRef = useRef(0);
  const lastSpikeAtRef = useRef(0);
  const gravityRef = useRef({ x: 0, y: 0, z: 0, initialized: false });

  const requestPermission = useCallback(async () => {
    if (
      typeof window === 'undefined' ||
      typeof window.DeviceMotionEvent === 'undefined' ||
      typeof window.DeviceMotionEvent.requestPermission !== 'function'
    ) {
      setPermissionState(supported ? 'granted' : 'unsupported');
      return supported ? 'granted' : 'unsupported';
    }

    try {
      const response = await window.DeviceMotionEvent.requestPermission();
      const next = response === 'granted' ? 'granted' : 'denied';
      setPermissionState(next);
      return next;
    } catch {
      setPermissionState('denied');
      return 'denied';
    }
  }, [supported]);

  useEffect(() => {
    if (!enabled || !supported || permissionState !== 'granted') return;

    const handleDeviceMotion = (event) => {
      const acc = event.acceleration;
      let ax = 0;
      let ay = 0;
      let az = 0;

      if (acc && (acc.x !== null || acc.y !== null || acc.z !== null)) {
        ax = acc.x || 0;
        ay = acc.y || 0;
        az = acc.z || 0;
      } else if (event.accelerationIncludingGravity) {
        const gAcc = event.accelerationIncludingGravity;
        const rx = gAcc.x || 0;
        const ry = gAcc.y || 0;
        const rz = gAcc.z || 0;

        if (!gravityRef.current.initialized) {
          gravityRef.current = { x: rx, y: ry, z: rz, initialized: true };
          return;
        }

        const alpha = 0.8;
        gravityRef.current.x = alpha * gravityRef.current.x + (1 - alpha) * rx;
        gravityRef.current.y = alpha * gravityRef.current.y + (1 - alpha) * ry;
        gravityRef.current.z = alpha * gravityRef.current.z + (1 - alpha) * rz;

        ax = rx - gravityRef.current.x;
        ay = ry - gravityRef.current.y;
        az = rz - gravityRef.current.z;
      } else {
        return;
      }

      const magnitude = Math.hypot(ax, ay, az);
      if (magnitude < MODERATE_SHAKE_THRESHOLD) return;

      const now = Date.now();
      if (now - lastShakeAtRef.current < SHAKE_COOLDOWN_MS) return;

      const isStrongSingleShake = magnitude >= STRONG_SHAKE_THRESHOLD;
      const isSecondConsecutiveSpike =
        lastSpikeAtRef.current > 0 && now - lastSpikeAtRef.current <= SPIKE_WINDOW_MS;

      if (isStrongSingleShake || isSecondConsecutiveSpike) {
        lastShakeAtRef.current = now;
        lastSpikeAtRef.current = 0;
        if (typeof onShakeRef.current === 'function') {
          onShakeRef.current();
        }
      } else {
        lastSpikeAtRef.current = now;
      }
    };

    window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [enabled, supported, permissionState]);

  return {
    supported,
    needsPermission,
    permissionState,
    requestPermission
  };
};
