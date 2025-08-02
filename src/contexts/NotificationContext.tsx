import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useNotifications, useNotificationActions } from '../hooks/useNotifications';
import type { Notification } from '../services/notificationService';

interface NotificationContextType {
  // From useNotifications
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refreshNotifications: () => void;
  
  // From useNotificationActions
  createNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  markAsRead: (notificationId: string) => Promise<boolean>;
  deleteNotification: (notificationId: string) => Promise<boolean>;
  markAllAsRead: () => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextType>({} as NotificationContextType);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const notificationState = useNotifications();
  const notificationActions = useNotificationActions();

  return (
    <NotificationContext.Provider
      value={{
        ...notificationState,
        ...notificationActions,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};
