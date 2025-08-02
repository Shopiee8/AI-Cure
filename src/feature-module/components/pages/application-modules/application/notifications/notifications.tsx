import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";

import { useNotificationContext } from "../../../../../../contexts/NotificationContext";
import ImageWithBasePath from "../../../../../../core/imageWithBasePath";
import type { Notification } from "../../../../../../services/notificationService";

// Create a simple date picker component since the original is missing
const PredefinedDatePicker = ({
  selected,
  onChange,
  className = "",
}: {
  selected: Date | null;
  onChange: (date: Date | null) => void;
  className?: string;
}) => (
  <input
    type="date"
    className={`form-control ${className}`}
    value={selected ? format(selected, 'yyyy-MM-dd') : ''}
    onChange={(e) => onChange(e.target.value ? new Date(e.target.value) : null)}
  />
);

// Create a simple modals component since the original is missing
const Modals = () => null;

const Notifications = () => {
  const {
    notifications,
    loading: isLoading,
    markAsRead,
    deleteNotification,
    markAllAsRead,
  } = useNotificationContext();

  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);

  // Filter notifications by selected date
  useEffect(() => {
    if (selectedDate) {
      const filtered = notifications.filter((notification) => {
        const notificationDate = notification.createdAt instanceof Timestamp 
          ? notification.createdAt.toDate() 
          : new Date(notification.createdAt);
        return notificationDate.toDateString() === selectedDate.toDateString();
      });
      setFilteredNotifications(filtered);
    } else {
      setFilteredNotifications(notifications);
    }
  }, [notifications, selectedDate]);

  // Sync select all state
  useEffect(() => {
    setIsSelectAll(
      selectedNotifications.length > 0 && selectedNotifications.length === notifications.length
    );
  }, [selectedNotifications, notifications.length]);

  const handleMarkAsRead = useCallback(
    async (notificationId?: string) => {
      try {
        if (notificationId) {
          await markAsRead(notificationId);
        } else if (selectedNotifications.length > 0) {
          await Promise.all(selectedNotifications.map((id) => markAsRead(id)));
          setSelectedNotifications([]);
        } else {
          await markAllAsRead();
        }
        toast.success("Notifications updated successfully");
      } catch (error) {
        console.error("Error updating notifications:", error);
        toast.error("Failed to update notifications");
      }
    },
    [markAsRead, markAllAsRead, selectedNotifications]
  );

  const handleDeleteNotification = useCallback(
    async (notificationId?: string) => {
      try {
        if (notificationId) {
          await deleteNotification(notificationId);
        } else if (selectedNotifications.length > 0) {
          await Promise.all(selectedNotifications.map((id) => deleteNotification(id)));
          setSelectedNotifications([]);
        } else {
          await Promise.all(notifications.map((n) => deleteNotification(n.id)));
        }
        toast.success("Notification(s) deleted successfully");
      } catch (error) {
        console.error("Error deleting notifications:", error);
        toast.error("Failed to delete notifications");
      }
    },
    [deleteNotification, notifications, selectedNotifications]
  );

  const toggleNotificationSelect = (notificationId: string) => {
    setSelectedNotifications((prev) =>
      prev.includes(notificationId)
        ? prev.filter((id) => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const toggleSelectAll = () => {
    if (isSelectAll) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map((notif) => notif.id));
    }
    setIsSelectAll(!isSelectAll);
  };

  if (isLoading) {
    return (
      <div className="page-wrapper">
        <div className="content">
          <div className="page-header">
            <div className="page-title">
              <h4>Notifications</h4>
              <h6>Manage your notifications</h6>
            </div>
          </div>
          <div className="card">
            <div className="card-body text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading notifications...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="content">
        <div className="mb-3 pb-3 border-bottom mb-4">
          <h4 className="fw-bold mb-0">Notifications</h4>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="notification-header mb-3 d-flex justify-content-between align-items-center flex-wrap">
              <div className="d-flex align-items-center">
                <div className="position-relative me-3">
                  <span className="input-icon-addon fs-14 text-dark">
                    <i className="ti ti-calendar" />
                  </span>
                  <PredefinedDatePicker 
                    selected={selectedDate}
                    onChange={(date) => setSelectedDate(date)}
                  />
                  {selectedDate && (
                    <button
                      className="btn btn-sm btn-link position-absolute end-0 top-50 translate-middle-y me-2"
                      onClick={() => setSelectedDate(null)}
                    >
                      <i className="ti ti-x" />
                    </button>
                  )}
                </div>

                <div className="form-check me-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={isSelectAll}
                    onChange={toggleSelectAll}
                  />
                  <label className="form-check-label">Select All</label>
                </div>
              </div>

              <div className="btn-group" role="group">
                <button
                  className="btn btn-outline-primary"
                  onClick={() => handleMarkAsRead()}
                  disabled={notifications.every((n) => n.isRead)}
                >
                  <i className="feather-check me-1" /> Mark as Read
                </button>
                <button
                  className="btn btn-outline-danger ms-2"
                  onClick={() => handleDeleteNotification()}
                  disabled={notifications.length === 0}
                >
                  <i className="feather-trash-2 me-1" /> Delete
                </button>
              </div>
            </div>

            <div className="notication-list">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-5">
                  <i className="ti ti-bell-off fs-48 text-muted mb-3 d-block" />
                  <h5>No notifications found</h5>
                  <p className="text-muted">
                    {selectedDate
                      ? "No notifications for the selected date."
                      : "You have no notifications yet."}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notication-item ${!notification.isRead ? "unread" : ""}`}
                  >
                    <div className="row g-3 align-items-center">
                      <div className="col-auto">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={selectedNotifications.includes(notification.id)}
                            onChange={() => toggleNotificationSelect(notification.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>
                      <div className="col">
                        <div className="notication-content d-flex align-items-start">
                          <div className="flex-shrink-0 me-3">
                            <ImageWithBasePath
                              src={notification.metadata?.avatar || "assets/img/doctors/doctor-01.jpg"}
                              className="rounded-circle"
                              alt={notification.title}
                              width={40}
                              height={40}
                            />
                          </div>
                          <div className="flex-grow-1">
                            <p className="text-dark fw-semibold mb-1">{notification.title}</p>
                            <p className="notify-time mb-0 text-muted">{notification.message}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-auto">
                        <div className="d-flex align-items-center">
                          <div className="btn-group" role="group">
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNotification(notification.id);
                              }}
                              title="Delete"
                            >
                              <i className="ti ti-trash" />
                            </button>
                            {!notification.isRead && (
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(notification.id);
                                }}
                                title="Mark as read"
                              >
                                <i className="ti ti-check" />
                              </button>
                            )}
                          </div>
                          <div className="ms-3">
                            <small className="text-muted">
                              {notification.createdAt
                                ? format(
                                    notification.createdAt instanceof Timestamp 
                                      ? notification.createdAt.toDate() 
                                      : new Date(notification.createdAt), 
                                    "MMM d, yyyy h:mm a"
                                  )
                                : "Just now"}
                            </small>
                            {!notification.isRead && (
                              <span className="badge bg-primary ms-2">New</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="footer text-center bg-white p-2 border-top">
            <p className="text-dark mb-0">
              2025 &copy;{" "}
              <Link to="#" className="link-primary">
                Preclinic
              </Link>
              , All Rights Reserved
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modals />
    </div>
  );
};

export default Notifications;
