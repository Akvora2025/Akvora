import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export const FLOATING_BUTTON_SIZE = 52;
export const FLOATING_BUTTON_IDS = ['linkedin', 'whatsapp', 'whatsapp2'];

const BUTTON_GAP_PX = 12;
const DRAG_THRESHOLD_PX = 6;
const THROW_SPEED_THRESHOLD = 180; // px/s minimum speed to classify as a throw
const MAX_THROW_SPEED = 2400;
const FRICTION_RATE = 4.2; // exponential damping /s
const RESTITUTION = 0.56; // edge bounce elasticity
const GRAVITY = 3000; // px/s^2 for shake-to-fall
const FALL_BOUNCE_RESTITUTION = 0.30;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const createButtonRecordMap = (factory) =>
  FLOATING_BUTTON_IDS.reduce((acc, id, index) => {
    acc[id] = factory(id, index);
    return acc;
  }, {});

const readSafeAreaInsets = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;' +
    'padding-top:env(safe-area-inset-top,0px);' +
    'padding-right:env(safe-area-inset-right,0px);' +
    'padding-bottom:env(safe-area-inset-bottom,0px);' +
    'padding-left:env(safe-area-inset-left,0px);';
  document.body.appendChild(probe);
  const cs = window.getComputedStyle(probe);
  const insets = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0
  };
  probe.remove();
  return insets;
};

export const computeFloatingViewportBounds = (cachedInsets) => {
  if (typeof window === 'undefined') {
    return { minX: 12, maxX: 300, minY: 84, maxY: 500 };
  }
  const insets = cachedInsets || readSafeAreaInsets();
  const headerEl = typeof document !== 'undefined' ? document.querySelector('header') : null;
  const headerHeight = headerEl
    ? Math.round(headerEl.getBoundingClientRect().height)
    : window.innerWidth >= 1024
    ? 80
    : 64;

  const minX = 12 + insets.left;
  const maxX = Math.max(minX, window.innerWidth - insets.right - FLOATING_BUTTON_SIZE - 16);
  const minY = headerHeight + 10 + insets.top;
  const maxY = Math.max(minY, window.innerHeight - insets.bottom - FLOATING_BUTTON_SIZE - 18);
  return { minX, maxX, minY, maxY };
};

export const getDefaultButtonPositions = (bounds) => {
  const step = FLOATING_BUTTON_SIZE + BUTTON_GAP_PX;
  return {
    linkedin: {
      x: bounds.maxX,
      y: Math.max(bounds.minY, bounds.maxY - step * 2)
    },
    whatsapp: {
      x: bounds.maxX,
      y: Math.max(bounds.minY, bounds.maxY - step)
    },
    whatsapp2: {
      x: bounds.maxX,
      y: bounds.maxY
    }
  };
};

const createInitialState = () => {
  const bounds = computeFloatingViewportBounds({ top: 0, right: 0, bottom: 0, left: 0 });
  const defaults = getDefaultButtonPositions(bounds);
  return createButtonRecordMap((id) => ({
    x: defaults[id].x,
    y: defaults[id].y,
    hasCustomPosition: false,
    wasThrown: false,
    thrownAt: 0,
    isDragging: false,
    isFalling: false
  }));
};

/**
 * Shared in-memory physics engine for independent draggable, throwable, and shake-reactive
 * floating social buttons. Zero persistence in localStorage ensures fresh visits reset cleanly.
 */
export const useFloatingPhysics = () => {
  const prefersReducedMotion = useReducedMotion();
  const [buttonsState, setButtonsState] = useState(createInitialState);
  const stateRef = useRef(buttonsState);
  stateRef.current = buttonsState;

  const insetsRef = useRef({ top: 0, right: 0, bottom: 0, left: 0 });
  const boundsRef = useRef(computeFloatingViewportBounds(insetsRef.current));
  const elementsRef = useRef(createButtonRecordMap(() => null));
  const animRafRef = useRef(createButtonRecordMap(() => 0));
  const dragSessionRef = useRef(createButtonRecordMap(() => null));
  const suppressClickRef = useRef(createButtonRecordMap(() => false));
  const throwSeqRef = useRef(0);

  const refreshBounds = useCallback(() => {
    insetsRef.current = readSafeAreaInsets();
    boundsRef.current = computeFloatingViewportBounds(insetsRef.current);
    return boundsRef.current;
  }, []);

  const applyTransformToDom = useCallback((id, x, y) => {
    const el = elementsRef.current[id];
    if (el) {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }, []);

  const stopAnimation = useCallback((id) => {
    const rafId = animRafRef.current[id];
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      animRafRef.current[id] = 0;
    }
  }, []);

  const patchButton = useCallback((id, patch) => {
    setButtonsState((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch }
    }));
  }, []);

  // Recompute safe viewport boundaries on mount, window resize, and orientation change
  useEffect(() => {
    const syncViewportBounds = () => {
      const bounds = refreshBounds();
      const defaults = getDefaultButtonPositions(bounds);

      setButtonsState((prev) => {
        const next = { ...prev };
        for (const id of FLOATING_BUTTON_IDS) {
          const item = prev[id];
          if (!item.hasCustomPosition && !item.isDragging && !item.isFalling) {
            next[id] = { ...item, x: defaults[id].x, y: defaults[id].y };
            applyTransformToDom(id, defaults[id].x, defaults[id].y);
          } else {
            const clampedX = clamp(item.x, bounds.minX, bounds.maxX);
            const clampedY = clamp(item.y, bounds.minY, bounds.maxY);
            next[id] = { ...item, x: clampedX, y: clampedY };
            applyTransformToDom(id, clampedX, clampedY);
          }
        }
        return next;
      });
    };

    const rafInit = window.requestAnimationFrame(syncViewportBounds);
    window.addEventListener('resize', syncViewportBounds, { passive: true });
    window.addEventListener('orientationchange', syncViewportBounds, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafInit);
      window.removeEventListener('resize', syncViewportBounds);
      window.removeEventListener('orientationchange', syncViewportBounds);
    };
  }, [applyTransformToDom, refreshBounds]);

  useEffect(() => {
    const activeRafs = animRafRef.current;
    return () => {
      for (const id of FLOATING_BUTTON_IDS) {
        if (activeRafs[id]) {
          window.cancelAnimationFrame(activeRafs[id]);
        }
      }
    };
  }, []);

  const runMomentumThrow = useCallback(
    (id, startX, startY, initialVx, initialVy) => {
      stopAnimation(id);
      const bounds = refreshBounds();
      let x = startX;
      let y = startY;
      let vx = clamp(initialVx, -MAX_THROW_SPEED, MAX_THROW_SPEED);
      let vy = clamp(initialVy, -MAX_THROW_SPEED, MAX_THROW_SPEED);
      let lastTime = performance.now();

      const step = (now) => {
        const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const damping = Math.exp(-FRICTION_RATE * dt);
        vx *= damping;
        vy *= damping;
        x += vx * dt;
        y += vy * dt;

        if (x < bounds.minX) {
          x = bounds.minX;
          vx = Math.abs(vx) * RESTITUTION;
        } else if (x > bounds.maxX) {
          x = bounds.maxX;
          vx = -Math.abs(vx) * RESTITUTION;
        }

        if (y < bounds.minY) {
          y = bounds.minY;
          vy = Math.abs(vy) * RESTITUTION;
        } else if (y > bounds.maxY) {
          y = bounds.maxY;
          vy = -Math.abs(vy) * RESTITUTION;
        }

        applyTransformToDom(id, x, y);

        if (Math.hypot(vx, vy) < 16) {
          animRafRef.current[id] = 0;
          patchButton(id, { x, y, isDragging: false });
          return;
        }

        animRafRef.current[id] = window.requestAnimationFrame(step);
      };

      animRafRef.current[id] = window.requestAnimationFrame(step);
    },
    [applyTransformToDom, patchButton, refreshBounds, stopAnimation]
  );

  const triggerShakeFall = useCallback(() => {
    const current = stateRef.current;
    const candidates = FLOATING_BUTTON_IDS
      .map((id) => ({ id, ...current[id] }))
      .filter((item) => item.wasThrown && !item.isFalling && !item.isDragging);

    if (candidates.length === 0) return false;

    // Single most recently thrown eligible button reacts to one shake
    candidates.sort((a, b) => b.thrownAt - a.thrownAt);
    const target = candidates[0];
    const id = target.id;

    stopAnimation(id);
    patchButton(id, { isFalling: true });

    const bounds = refreshBounds();
    let x = clamp(target.x, bounds.minX, bounds.maxX);
    let y = clamp(target.y, bounds.minY, bounds.maxY);

    if (prefersReducedMotion) {
      const restingY = bounds.maxY;
      applyTransformToDom(id, x, restingY);
      patchButton(id, {
        x,
        y: restingY,
        hasCustomPosition: true,
        wasThrown: false,
        thrownAt: 0,
        isFalling: false
      });
      return true;
    }

    let vx = 0;
    let vy = y >= bounds.maxY - 20 ? -280 : 90;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const liveBounds = boundsRef.current;

      vy += GRAVITY * dt;
      vx *= Math.exp(-3 * dt);
      x = clamp(x + vx * dt, liveBounds.minX, liveBounds.maxX);
      y += vy * dt;

      if (y >= liveBounds.maxY) {
        y = liveBounds.maxY;
        if (Math.abs(vy) > 190) {
          vy = -Math.abs(vy) * FALL_BOUNCE_RESTITUTION;
        } else {
          vy = 0;
        }
      }

      applyTransformToDom(id, x, y);

      if (Math.abs(y - liveBounds.maxY) < 2 && Math.abs(vy) < 20) {
        animRafRef.current[id] = 0;
        patchButton(id, {
          x,
          y: liveBounds.maxY,
          hasCustomPosition: true,
          wasThrown: false,
          thrownAt: 0,
          isFalling: false
        });
        return;
      }

      animRafRef.current[id] = window.requestAnimationFrame(step);
    };

    animRafRef.current[id] = window.requestAnimationFrame(step);
    return true;
  }, [applyTransformToDom, patchButton, prefersReducedMotion, refreshBounds, stopAnimation]);

  const refCallbacks = useMemo(
    () =>
      createButtonRecordMap((id) => (node) => {
        elementsRef.current[id] = node;
        if (node) {
          const s = stateRef.current[id];
          node.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
        }
      }),
    []
  );

  const registerElement = useCallback((id) => refCallbacks[id], [refCallbacks]);

  const buildHandlersFor = useCallback(
    (id) => ({
      onPointerDown: (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        stopAnimation(id);
        refreshBounds();
        suppressClickRef.current[id] = false;

        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Safe fallback on synthetic test events
        }

        const current = stateRef.current[id];
        const now = performance.now();
        dragSessionRef.current[id] = {
          pointerId: e.pointerId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          offsetX: e.clientX - current.x,
          offsetY: e.clientY - current.y,
          lastX: current.x,
          lastY: current.y,
          dragStarted: false,
          samples: [{ x: current.x, y: current.y, t: now }]
        };
      },

      onPointerMove: (e) => {
        const session = dragSessionRef.current[id];
        if (!session || session.pointerId !== e.pointerId) return;

        const dist = Math.hypot(e.clientX - session.startClientX, e.clientY - session.startClientY);
        if (!session.dragStarted) {
          if (dist < DRAG_THRESHOLD_PX) return;
          session.dragStarted = true;
          suppressClickRef.current[id] = true;
          patchButton(id, { isDragging: true, isFalling: false });
        }

        const bounds = boundsRef.current;
        const nextX = clamp(e.clientX - session.offsetX, bounds.minX, bounds.maxX);
        const nextY = clamp(e.clientY - session.offsetY, bounds.minY, bounds.maxY);

        session.lastX = nextX;
        session.lastY = nextY;

        const now = performance.now();
        session.samples.push({ x: nextX, y: nextY, t: now });
        while (session.samples.length > 2 && now - session.samples[0].t > 110) {
          session.samples.shift();
        }

        applyTransformToDom(id, nextX, nextY);
      },

      onPointerUp: (e) => {
        const session = dragSessionRef.current[id];
        if (!session || session.pointerId !== e.pointerId) return;
        dragSessionRef.current[id] = null;

        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Safe fallback
        }

        if (!session.dragStarted) {
          suppressClickRef.current[id] = false;
          return;
        }

        const samples = session.samples;
        let vx = 0;
        let vy = 0;
        if (samples.length >= 2) {
          const oldest = samples[0];
          const latest = samples[samples.length - 1];
          const dtSec = Math.max(0.012, (latest.t - oldest.t) / 1000);
          vx = (latest.x - oldest.x) / dtSec;
          vy = (latest.y - oldest.y) / dtSec;
        }

        const speed = Math.hypot(vx, vy);
        const wasThrown = speed >= THROW_SPEED_THRESHOLD;
        const nextThrownAt = wasThrown ? ++throwSeqRef.current : stateRef.current[id].thrownAt;

        patchButton(id, {
          x: session.lastX,
          y: session.lastY,
          hasCustomPosition: true,
          wasThrown: wasThrown || stateRef.current[id].wasThrown,
          thrownAt: nextThrownAt,
          isDragging: false
        });

        if (!prefersReducedMotion && speed >= 70) {
          runMomentumThrow(id, session.lastX, session.lastY, vx, vy);
        }

        window.setTimeout(() => {
          suppressClickRef.current[id] = false;
        }, 80);
      },

      onPointerCancel: () => {
        const session = dragSessionRef.current[id];
        if (!session) return;
        dragSessionRef.current[id] = null;
        if (session.dragStarted) {
          patchButton(id, {
            x: session.lastX,
            y: session.lastY,
            hasCustomPosition: true,
            isDragging: false
          });
        }
        window.setTimeout(() => {
          suppressClickRef.current[id] = false;
        }, 80);
      },

      onClick: (e) => {
        if (suppressClickRef.current[id]) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }),
    [applyTransformToDom, patchButton, prefersReducedMotion, refreshBounds, runMomentumThrow, stopAnimation]
  );

  const handlersById = useMemo(
    () => createButtonRecordMap((id) => buildHandlersFor(id)),
    [buildHandlersFor]
  );

  const getPointerHandlers = useCallback((id) => handlersById[id], [handlersById]);

  return {
    buttonsState,
    registerElement,
    getPointerHandlers,
    triggerShakeFall
  };
};
