import { useState, useEffect, useCallback } from 'react';
import { notificationService } from '../services/notificationService';
import type { Notification } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';

export interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  markAsRead: (notificationId: string) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => void;
}

export const useNotifications = (): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser?.uid) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    let unsubscribeNotifications = () => {};
    let unsubscribeUnreadCount = () => {};

    try {
      // Subscribe to notifications
      unsubscribeNotifications = notificationService.subscribeToNotifications(
        currentUser.uid,
        (newNotifications) => {
          setNotifications(newNotifications);
          setLoading(false);
          setError(null);
        }
      );

      // Subscribe to unread count
      unsubscribeUnreadCount = notificationService.subscribeToUnreadCount(
        currentUser.uid,
        (count) => {
          setUnreadCount(count);
        }
      );
    } catch (error) {
      console.error('Error setting up notification subscriptions:', error);
      setError('Failed to load notifications');
      setLoading(false);
    }

    return () => {
      unsubscribeNotifications();
      unsubscribeUnreadCount();
    };
  }, [currentUser?.uid]);

  const markAsRead = useCallback(async (notificationId: string): Promise<void> => {
    try {
      await notificationService.markAsRead(notificationId);
    } catch (err) {
      setError('Failed to mark notification as read');
      console.error('Error marking notification as read:', err);
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string): Promise<void> => {
    try {
      await notificationService.deleteNotification(notificationId);
    } catch (err) {
      setError('Failed to delete notification');
      console.error('Error deleting notification:', err);
    }
  }, []);

  const markAllAsRead = useCallback(async (): Promise<void> => {
    if (!currentUser?.uid) return;
    
    try {
      await notificationService.markAllAsRead(currentUser.uid);
    } catch (err) {
      setError('Failed to mark all notifications as read');
      console.error('Error marking all notifications as read:', err);
    }
  }, [currentUser?.uid]);

  const refreshNotifications = useCallback((): void => {
    setLoading(true);
    setError(null);
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    deleteNotification,
    markAllAsRead,
    refreshNotifications
  };
};

// Hook for real-time notification updates
// Hook for real-time notification updates
export const useRealtimeNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    let unsubscribe = () => {};
    
    try {
      unsubscribe = notificationService.subscribeToNotifications(
        userId,
        (newNotifications) => {
          setNotifications(newNotifications);
          setLoading(false);
          setError(null);
        }
      );
    } catch (error) {
      console.error('Error setting up realtime notification subscription:', error);
      setError('Failed to load realtime notifications');
      setLoading(false);
    }

    return () => {
      // Cleanup function to unsubscribe
      unsubscribe();
    };
  }, [userId]);

  return { notifications, loading, error };
};

// Hook for unread notification count
export const useUnreadCount = (userId: string) => {
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setUnreadCount(0);
      return;
    }

    let unsubscribe = () => {};
    
    try {
      unsubscribe = notificationService.subscribeToUnreadCount(
        userId,
        (count) => {
          setUnreadCount(count);
          setError(null);
        }
      );
    } catch (error) {
      console.error('Error setting up unread count subscription:', error);
      setError('Failed to load unread count');
    }

    return () => {
      // Cleanup function to unsubscribe
      unsubscribe();
    };
  }, [userId]);

  return { unreadCount, error };
};

// Hook for notification actions
export const useNotificationActions = () => {
  const { currentUser } = useAuth();

  const createNotification = useCallback(async (
    notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<string | null> => {
    try {
      return await notificationService.createNotification(notification);
    } catch (error) {
      console.error('Error creating notification:', error);
      return null;
    }
  }, []);

  const markAsRead = useCallback(async (notificationId: string): Promise<boolean> => {
    try {
      await notificationService.markAsRead(notificationId);
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string): Promise<boolean> => {
    try {
      await notificationService.deleteNotification(notificationId);
      return true;
    } catch (error) {
      console.error('Error deleting notification:', error);
      return false;
    }
  }, []);

  const markAllAsRead = useCallback(async (): Promise<boolean> => {
    if (!currentUser?.uid) return false;
    
    try {
      await notificationService.markAllAsRead(currentUser.uid);
      return true;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
  }, [currentUser?.uid]);

  return {
    createNotification,
    markAsRead,
    deleteNotification,
    markAllAsRead
  };
};
