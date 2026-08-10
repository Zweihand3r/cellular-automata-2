import { CircleAlert } from 'lucide-react';
import { motion } from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  type FocusEvent,
} from 'react';
import type { InstrumentNotification } from '../../state/useNotificationStore';
import './NotificationItem.css';

const layoutTransition = {
  duration: 0.22,
  ease: 'easeOut' as const,
};

const contentTransition = {
  duration: 0.18,
  ease: 'easeOut' as const,
};

const instantTransition = { duration: 0 };

type NotificationItemProps = {
  notification: InstrumentNotification;
  prefersReducedMotion: boolean | null;
  onDismiss: (notificationId: string) => void;
  onExitComplete: (notificationId: string) => void;
};

export function NotificationItem({
  notification,
  onDismiss,
  onExitComplete,
  prefersReducedMotion,
}: NotificationItemProps) {
  const isActive = notification.phase === 'active';
  const liveMode = notification.tone === 'error' ? 'assertive' : 'polite';
  const liveRole = notification.tone === 'error' ? 'alert' : 'status';
  const { pause, resume } = useNotificationTimer({
    durationMs: notification.durationMs,
    enabled: isActive,
    onElapsed: () => onDismiss(notification.id),
  });

  useEffect(() => {
    if (!isActive && prefersReducedMotion) {
      onExitComplete(notification.id);
    }
  }, [isActive, notification.id, onExitComplete, prefersReducedMotion]);

  const positionerClassName = [
    'notification-item-positioner',
    isActive ? '' : 'is-exiting',
    notification.exitPlacement === 'overlay' ? 'is-overlay-exit' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const handleActionClick = () => {
    try {
      notification.action?.onClick();
    } finally {
      onDismiss(notification.id);
    }
  };
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      resume('focus');
    }
  };

  return (
    <motion.div
      className={positionerClassName}
      layout={isActive ? 'position' : false}
      transition={prefersReducedMotion ? instantTransition : layoutTransition}
      onBlurCapture={handleBlur}
      onFocusCapture={() => pause('focus')}
      onPointerEnter={() => pause('pointer')}
      onPointerLeave={() => resume('pointer')}
    >
      <motion.div
        aria-atomic={isActive ? 'true' : undefined}
        aria-hidden={!isActive || undefined}
        aria-live={isActive ? liveMode : undefined}
        className={`notification-item is-${notification.tone}`}
        role={isActive ? liveRole : undefined}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
        animate={isActive
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 0 }}
        transition={prefersReducedMotion ? instantTransition : contentTransition}
        onAnimationComplete={() => {
          if (!isActive) {
            onExitComplete(notification.id);
          }
        }}
      >
        {notification.tone === 'error' && (
          <CircleAlert
            aria-hidden="true"
            className="notification-item-icon"
            size={14}
            strokeWidth={2.2}
          />
        )}
        <span className="notification-item-message">
          {notification.message}
        </span>
        {isActive && notification.action && (
          <button
            className="notification-item-action"
            type="button"
            onClick={handleActionClick}
          >
            {notification.action.label}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}

type PauseReason = 'focus' | 'pointer';

type NotificationTimerOptions = {
  durationMs: number | null;
  enabled: boolean;
  onElapsed: () => void;
};

function useNotificationTimer({
  durationMs,
  enabled,
  onElapsed,
}: NotificationTimerOptions) {
  const onElapsedRef = useRef(onElapsed);
  const pauseReasonsRef = useRef(new Set<PauseReason>());
  const remainingMsRef = useRef(durationMs ?? 0);
  const startedAtRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current === null) {
      return;
    }

    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  }, []);

  const startTimer = useCallback(() => {
    if (
      !enabled
      || durationMs === null
      || pauseReasonsRef.current.size > 0
      || timeoutRef.current !== null
    ) {
      return;
    }

    if (remainingMsRef.current <= 0) {
      onElapsedRef.current();
      return;
    }

    startedAtRef.current = performance.now();
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      remainingMsRef.current = 0;
      onElapsedRef.current();
    }, remainingMsRef.current);
  }, [durationMs, enabled]);

  useEffect(() => {
    onElapsedRef.current = onElapsed;
  }, [onElapsed]);

  useEffect(() => {
    pauseReasonsRef.current.clear();
    remainingMsRef.current = durationMs ?? 0;

    if (enabled && durationMs !== null) {
      startedAtRef.current = performance.now();
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        remainingMsRef.current = 0;
        onElapsedRef.current();
      }, remainingMsRef.current);
    }

    return clearTimer;
  }, [clearTimer, durationMs, enabled]);

  const pause = useCallback((reason: PauseReason) => {
    if (pauseReasonsRef.current.has(reason)) {
      return;
    }

    pauseReasonsRef.current.add(reason);

    if (timeoutRef.current !== null) {
      remainingMsRef.current = Math.max(
        0,
        remainingMsRef.current - (performance.now() - startedAtRef.current),
      );
      clearTimer();
    }
  }, [clearTimer]);

  const resume = useCallback((reason: PauseReason) => {
    pauseReasonsRef.current.delete(reason);

    if (pauseReasonsRef.current.size === 0) {
      startTimer();
    }
  }, [startTimer]);

  return { pause, resume };
}
