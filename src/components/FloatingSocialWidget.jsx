import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Smartphone, X } from 'lucide-react';
import { FLOATING_BUTTON_SIZE, useFloatingPhysics } from '../hooks/useFloatingPhysics';
import { useDeviceShake } from '../hooks/useDeviceShake';

const WHATSAPP_PRIMARY_URL = 'https://wa.me/919361992041';
const WHATSAPP_SECONDARY_URL = 'https://wa.me/918056963761';
const LINKEDIN_URL = 'https://linkedin.com/company/akvora';

const WhatsAppBrandIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="w-6 h-6"
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.59-.36.79-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.03.9 2.18.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
  </svg>
);

const LinkedInBrandIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="w-5 h-5"
  >
    <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
  </svg>
);

const SOCIAL_BUTTONS = [
  {
    id: 'linkedin',
    label: 'Follow Akvora Technology Solutions on LinkedIn',
    title: 'LinkedIn',
    href: LINKEDIN_URL,
    renderIcon: () => <LinkedInBrandIcon />,
    bgClass:
      'bg-[#0A66C2] hover:bg-[#0958A8] text-white shadow-[0_8px_22px_rgba(10,102,194,0.34)] hover:shadow-[0_12px_28px_rgba(10,102,194,0.45)] focus-visible:ring-[#0A66C2]',
    floatDelay: '0ms'
  },
  {
    id: 'whatsapp',
    label: 'Chat with Akvora on WhatsApp (+91 93619 92041)',
    title: 'WhatsApp (+91 93619 92041)',
    href: WHATSAPP_PRIMARY_URL,
    renderIcon: () => <WhatsAppBrandIcon />,
    // Lighter vibrant WhatsApp green
    bgClass:
      'bg-[#25D366] hover:bg-[#22C55E] text-white shadow-[0_8px_22px_rgba(37,211,102,0.34)] hover:shadow-[0_12px_28px_rgba(34,197,94,0.45)] focus-visible:ring-[#22C55E]',
    floatDelay: '350ms'
  },
  {
    id: 'whatsapp2',
    label: 'Chat with Akvora on WhatsApp (+91 80569 63761)',
    title: 'WhatsApp (+91 80569 63761)',
    href: WHATSAPP_SECONDARY_URL,
    renderIcon: () => <WhatsAppBrandIcon />,
    // Deeper emerald green to visually differentiate the two numbers
    bgClass:
      'bg-[#15803D] hover:bg-[#166534] text-white shadow-[0_8px_22px_rgba(21,128,61,0.36)] hover:shadow-[0_12px_28px_rgba(22,101,52,0.48)] focus-visible:ring-[#15803D]',
    floatDelay: '700ms'
  }
];

/**
 * Root-level persistent floating WhatsApp & LinkedIn buttons supporting independent drag,
 * velocity throw + boundary bounce physics, session-only persistence across routes, and mobile
 * shake-to-drop for thrown buttons.
 */
const FloatingSocialWidget = () => {
  const prefersReducedMotion = useReducedMotion();
  const [promptDismissed, setPromptDismissed] = useState(false);

  const { buttonsState, registerElement, getPointerHandlers, triggerShakeFall } =
    useFloatingPhysics();

  const hasAnyThrownButton = Object.values(buttonsState).some((item) => item.wasThrown);

  const { needsPermission, permissionState, requestPermission } = useDeviceShake(triggerShakeFall, {
    enabled: hasAnyThrownButton
  });

  const showShakePermissionChip =
    needsPermission && permissionState === 'prompt' && hasAnyThrownButton && !promptDismissed;

  return (
    <div
      data-testid="floating-social-widget"
      aria-label="Quick social contact controls"
      className="fixed inset-0 pointer-events-none z-50"
    >
      {SOCIAL_BUTTONS.map(({ id, label, title, href, renderIcon, bgClass, floatDelay }) => {
        const state = buttonsState[id];
        const handlers = getPointerHandlers(id);
        const isMoving = state.isDragging || state.isFalling;
        const canFloat = !prefersReducedMotion && !isMoving;

        return (
          <div
            key={id}
            ref={registerElement(id)}
            data-testid={`floating-btn-${id}`}
            data-was-thrown={state.wasThrown ? 'true' : 'false'}
            data-falling={state.isFalling ? 'true' : 'false'}
            data-x={Math.round(state.x)}
            data-y={Math.round(state.y)}
            style={{
              width: `${FLOATING_BUTTON_SIZE}px`,
              height: `${FLOATING_BUTTON_SIZE}px`,
              touchAction: 'none',
              willChange: 'transform'
            }}
            className="fixed top-0 left-0 pointer-events-auto select-none"
          >
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              aria-label={label}
              title={title}
              data-testid={`floating-link-${id}`}
              {...handlers}
              style={canFloat ? { animationDelay: floatDelay } : undefined}
              className={`w-full h-full rounded-full flex items-center justify-center border-2 border-white/90 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${bgClass} ${
                state.isDragging
                  ? 'cursor-grabbing scale-110 ring-4 ring-sky-400/35'
                  : 'cursor-grab hover:scale-105 active:scale-95'
              } ${canFloat ? 'akvora-social-float' : ''}`}
            >
              {renderIcon()}
            </a>
          </div>
        );
      })}

      {showShakePermissionChip && (
        <div
          data-testid="shake-permission-prompt"
          style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed left-4 max-w-[calc(100vw-6rem)] pointer-events-auto bg-white/95 backdrop-blur-md border border-blue-200 rounded-full shadow-lg px-3.5 py-2 flex items-center gap-2 text-xs text-slate-700"
        >
          <Smartphone className="w-4 h-4 text-tech-blue flex-shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={requestPermission}
            title="Optional motion sensor access lets you shake your phone to drop thrown buttons."
            className="font-semibold text-tech-blue hover:underline text-left cursor-pointer"
          >
            Enable shake-to-drop
          </button>
          <button
            type="button"
            onClick={() => setPromptDismissed(true)}
            aria-label="Dismiss motion permission prompt"
            className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FloatingSocialWidget;
