import { create } from 'zustand';

export const MAX_VISIBLE_NOTIFICATIONS = 3;

const DEFAULT_DURATION_MS = 3600;
const ERROR_DURATION_MS = 5200;
const ACTION_DURATION_MS = 6500;
const MAX_NOTIFICATION_ACTIONS = 2;

export type NotificationTone = 'default' | 'error';

export type NotificationAction = {
  label: string;
  onClick: () => void;
};

export type NotificationOverflowAction = NotificationAction & {
  dismissOnClick?: boolean;
  variant?: 'action' | 'link';
};

export type NotificationOverflowSlider = {
  ariaValueText?: (value: number) => string;
  label: string;
  max: number;
  min: number;
  output: (value: number) => string;
  step?: number;
  value: number;
  onChange: (value: number) => void;
};

export type NotificationOverflow = {
  actions: readonly NotificationOverflowAction[];
  label: string;
  slider?: NotificationOverflowSlider;
};

export type NotificationOptions = {
  actions?: readonly NotificationAction[];
  dismissible?: boolean;
  durationMs?: number | null;
  overflow?: NotificationOverflow;
  tone?: NotificationTone;
};

export type InstrumentNotification = {
  id: string;
  actions: readonly NotificationAction[];
  dismissible: boolean;
  durationMs: number | null;
  exitPlacement?: 'flow' | 'overlay';
  message: string;
  overflow?: NotificationOverflow;
  phase: 'active' | 'exiting';
  tone: NotificationTone;
};

type NotificationState = {
  notifications: InstrumentNotification[];
  dismissNotification: (notificationId?: string) => void;
  enqueueNotification: (
    message: string,
    options?: NotificationOptions,
  ) => string;
  removeNotification: (notificationId: string) => void;
};

let nextNotificationId = 0;

export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  dismissNotification: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map((notification) => (
        notification.phase === 'active'
        && (notificationId === undefined || notification.id === notificationId)
          ? {
              ...notification,
              exitPlacement: 'flow',
              phase: 'exiting',
            }
          : notification
      )),
    }));
  },
  enqueueNotification: (message, options = {}) => {
    const notification = createNotification(message, options);

    set((state) => {
      const activeNotifications = state.notifications.filter(
        (candidate) => candidate.phase === 'active',
      );
      const overflowNotification =
        activeNotifications.length >= MAX_VISIBLE_NOTIFICATIONS
          ? findOverflowNotification(activeNotifications)
          : undefined;

      return {
        notifications: [
          notification,
          ...state.notifications.map((candidate) => (
            candidate.id === overflowNotification?.id
              ? {
                  ...candidate,
                  exitPlacement: 'overlay' as const,
                  phase: 'exiting' as const,
                }
              : candidate
          )),
        ],
      };
    });

    return notification.id;
  },
  removeNotification: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.filter(
        (notification) => notification.id !== notificationId,
      ),
    }));
  },
}));

export function notify(
  message: string,
  options?: NotificationOptions,
) {
  return useNotificationStore.getState().enqueueNotification(message, options);
}

export function notifyError(
  message: string,
  options?: Omit<NotificationOptions, 'tone'>,
) {
  return notify(message, { ...options, tone: 'error' });
}

export function dismissNotification(notificationId?: string) {
  useNotificationStore.getState().dismissNotification(notificationId);
}

function createNotification(
  message: string,
  options: NotificationOptions,
): InstrumentNotification {
  const tone = options.tone ?? 'default';

  nextNotificationId += 1;

  return {
    id: `notification-${nextNotificationId}`,
    actions: options.actions?.slice(0, MAX_NOTIFICATION_ACTIONS) ?? [],
    dismissible: options.dismissible ?? false,
    durationMs: resolveDurationMs(options, tone),
    message,
    overflow: options.overflow,
    phase: 'active',
    tone,
  };
}

function resolveDurationMs(
  options: NotificationOptions,
  tone: NotificationTone,
) {
  if (options.durationMs === null) {
    return null;
  }

  if (options.durationMs !== undefined) {
    return Math.max(0, options.durationMs);
  }

  if (options.actions?.length || options.overflow?.actions.length) {
    return ACTION_DURATION_MS;
  }

  return tone === 'error' ? ERROR_DURATION_MS : DEFAULT_DURATION_MS;
}

function findOverflowNotification(
  activeNotifications: InstrumentNotification[],
) {
  return activeNotifications.findLast(
    (notification) => notification.durationMs !== null,
  ) ?? activeNotifications[activeNotifications.length - 1];
}
