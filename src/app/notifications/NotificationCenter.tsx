import { useReducedMotion } from 'motion/react';
import { useNotificationStore } from '../../state/useNotificationStore';
import { NotificationItem } from './NotificationItem';
import './NotificationCenter.css';

export function NotificationCenter() {
  const notifications = useNotificationStore((state) => state.notifications);
  const dismissNotification = useNotificationStore(
    (state) => state.dismissNotification,
  );
  const removeNotification = useNotificationStore(
    (state) => state.removeNotification,
  );
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="notification-center">
      <div className="notification-stack">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            prefersReducedMotion={prefersReducedMotion}
            onDismiss={dismissNotification}
            onExitComplete={removeNotification}
          />
        ))}
      </div>
    </div>
  );
}
