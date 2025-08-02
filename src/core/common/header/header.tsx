/* eslint-disable */
import { Link, useNavigate } from "react-router";
import ImageWithBasePath from "../../imageWithBasePath";
import { useEffect, useState } from "react";
import { updateTheme } from "../../redux/themeSlice";
import { useDispatch, useSelector } from "react-redux";
import { setMobileSidebar } from "../../redux/sidebarSlice";
import { all_routes } from "../../../feature-module/routes/all_routes";
import { useAuth } from "../../../contexts/AuthContext";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "date-fns";
import { useNotificationContext } from "../../../contexts/NotificationContext";
import type { Notification } from "../../../services/notificationService";
import SearchBar from "../search/SearchBar";

const Header = () => {

  const dispatch = useDispatch();
  const themeSettings = useSelector((state: any) => state.theme.themeSettings);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isHiddenLayoutActive, setIsHiddenLayoutActive] = useState(() => {
    const saved = localStorage.getItem("hiddenLayoutActive");
    return saved ? JSON.parse(saved) : false;
  });
  
  const [showNotifications, setShowNotifications] = useState(false);
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    deleteNotification: deleteNotificationAction,
    markAllAsRead 
  } = useNotificationContext();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Successfully logged out");
      navigate(all_routes.loginCover);
    } catch (error) {
      console.error("Failed to log out", error);
      toast.error("Failed to log out. Please try again.");
    }
  };


  
  useEffect(() => {
    const htmlElement: any = document.documentElement;
    Object.entries(themeSettings).forEach(([key, value]) => {
      htmlElement.setAttribute(key, value);
    });
  }, [themeSettings]);
  
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read when clicked
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    // Navigate if there's an action URL
    if (notification.metadata?.actionUrl) {
      navigate(notification.metadata.actionUrl);
    }
    
    // Close the dropdown
    setShowNotifications(false);
  };
  
  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };
  
  const handleDeleteNotification = async (e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation(); // Prevent triggering the notification click
    try {
      await deleteNotificationAction(notificationId);
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const handleUpdateTheme = (key: string, value: string) => {
    if (themeSettings["dir"] === "rtl" && key !== "dir") {
      dispatch(updateTheme({ dir: "ltr" }));
    }
    dispatch(updateTheme({ [key]: value }));
  };

  const mobileSidebar = useSelector(
    (state: any) => state.sidebarSlice.mobileSidebar
  );

  const toggleMobileSidebar = () => {
    dispatch(setMobileSidebar(!mobileSidebar));
  };

  const handleToggleHiddenLayout = () => {
    // Only apply this functionality when layout is "hidden"
    if (themeSettings["data-layout"] === "hidden") {
      const newState = !isHiddenLayoutActive;
      setIsHiddenLayoutActive(newState);
      localStorage.setItem("hiddenLayoutActive", JSON.stringify(newState));
    }
  };

  // Sync body class with hidden layout state
  useEffect(() => {
    const bodyElement = document.body;
    if (themeSettings["data-layout"] === "hidden") {
      if (isHiddenLayoutActive) {
        bodyElement.classList.add("hidden-layout");
      } else {
        bodyElement.classList.remove("hidden-layout");
      }
    } else {
      bodyElement.classList.remove("hidden-layout");
      setIsHiddenLayoutActive(false);
      localStorage.removeItem("hiddenLayoutActive");
    }
  }, [isHiddenLayoutActive, themeSettings["data-layout"]]);

  return (
    <>
      {/* Topbar Start */}
      <header className="navbar-header">
        <div className="page-container topbar-menu">
          <div className="d-flex align-items-center gap-2">
            {/* Logo */}
            <Link to={all_routes.dashboard} className="logo">
              {/* Logo Normal */}
              <span className="logo-light">
                <span className="logo-lg">
                  <ImageWithBasePath src="assets/img/logo.svg" alt="logo" />
                </span>
                <span className="logo-sm">
                  <ImageWithBasePath
                    src="assets/img/logo-small.svg"
                    alt="small logo"
                  />
                </span>
              </span>
              {/* Logo Dark */}
              <span className="logo-dark">
                <span className="logo-lg">
                  <ImageWithBasePath
                    src="assets/img/logo-white.svg"
                    alt="dark logo"
                  />
                </span>
              </span>
            </Link>
            {/* Sidebar Mobile Button */}
            <Link
              id="mobile_btn"
              className="mobile-btn"
              to="#"
              onClick={toggleMobileSidebar}
            >
              <i className="ti ti-menu-deep fs-24" />
            </Link>
            <button
              className="sidenav-toggle-btn btn border-0 p-0 active"
              id="toggle_btn2"
              onClick={handleToggleHiddenLayout}
            >
              <i className="ti ti-arrow-right" />
            </button>
            {/* Search Bar */}
            <div className="me-auto d-flex align-items-center d-lg-flex d-none">
              <SearchBar 
                className="header-search" 
                placeholder="Search patients, doctors, appointments..."
              />
            </div>
          </div>
          <div className="d-flex align-items-center">
            {/* Search for Mobile */}
            <div className="header-item d-flex d-lg-none me-2">
              <button
                className="topbar-link btn btn-icon"
                data-bs-toggle="modal"
                data-bs-target="#searchModal"
                type="button"
              >
                <i className="ti ti-search fs-16" />
              </button>
            </div>
            {/* AI Assistance */}
            <Link
              to="#"
              className="btn btn-liner-gradient me-3 d-lg-flex d-none"
            >
              AI Assistance
              <i className="ti ti-chart-bubble-filled ms-1" />
            </Link>
            {/* AI Assistance */}
            {/* Appointment */}
            <div className="header-item">
              <div className="dropdown me-2">
                <Link to={all_routes.newAppointment} className="btn topbar-link">
                  <i className="ti ti-calendar-due" />
                </Link>
              </div>
            </div>
            {/* Appointment */}
            {/* Settings */}
            <div className="header-item">
              <div className="dropdown me-2">
                <Link to={all_routes.profilesettings} className="btn topbar-link">
                  <i className="ti ti-settings-2" />
                </Link>
              </div>
            </div>
            {/* Settings */}
            {/* Light/Dark Mode Button */}
            <div className="header-item d-none d-sm-flex me-2">
              <Link
                to="#"
                id="dark-mode-toggle"
                className={`topbar-link btn btn-icon topbar-link header-togglebtn ${
                  themeSettings["data-bs-theme"] === "dark" ? "activate" : ""
                }`}
                onClick={() => handleUpdateTheme("data-bs-theme", "light")}
              >
                <i className="ti ti-sun fs-16" />
              </Link>
              {/* Light Mode Toggle */}
              <Link
                to="#"
                id="light-mode-toggle"
                className={`topbar-link btn btn-icon topbar-link header-togglebtn ${
                  themeSettings["data-bs-theme"] === "light" ? "activate" : ""
                }`}
                onClick={() => handleUpdateTheme("data-bs-theme", "dark")}
              >
                <i className="ti ti-moon fs-16" />
              </Link>
            </div>
            {/* Notification Dropdown */}
            <div className="header-item">
              <div className="dropdown me-3">
                <button
                  className={`topbar-link btn btn-icon topbar-link dropdown-toggle drop-arrow-none ${showNotifications ? 'show' : ''}`}
                  onClick={() => setShowNotifications(!showNotifications)}
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={showNotifications}
                >
                  <i className="ti ti-bell-check fs-16 animate-ring" />
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {unreadCount > 9 ? '9+' : unreadCount}
                      <span className="visually-hidden">unread notifications</span>
                    </span>
                  )}
                </button>
                <div
                  className={`dropdown-menu p-0 dropdown-menu-end dropdown-menu-lg ${showNotifications ? 'show' : ''}`}
                  style={{
                    minHeight: 300,
                    maxHeight: '70vh',
                    overflowY: 'auto',
                    minWidth: '350px',
                    maxWidth: '90vw',
                    marginTop: '10px',
                    border: '1px solid rgba(0,0,0,.15)',
                    boxShadow: '0 0.5rem 1rem rgba(0, 0, 0, 0.15)',
                    right: 0,
                    left: 'auto',
                    position: 'absolute',
                    margin: 0,
                    transform: showNotifications ? 'translateY(0) translateX(0) !important' : 'translateY(-10px) translateX(10px) !important',
                    opacity: showNotifications ? 1 : 0,
                    visibility: showNotifications ? 'visible' : 'hidden',
                    transition: 'all 0.2s ease-in-out',
                    display: 'block',
                    pointerEvents: showNotifications ? 'auto' : 'none'
                  }}
                >
                  <div className="p-2 border-bottom d-flex justify-content-between align-items-center">
                    <h6 className="m-0 fs-16 fw-semibold">
                      Notifications
                    </h6>
                    {unreadCount > 0 && (
                      <button 
                        className="btn btn-sm btn-link text-primary p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAllAsRead();
                        }}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  
                  {/* Notification Body */}
                  <div className="notification-body position-relative z-2 rounded-0">
                    {notifications.length === 0 ? (
                      <div className="text-center p-4 text-muted">
                        <i className="ti ti-bell-off fs-24 mb-2 d-block" />
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`dropdown-item notification-item py-3 text-wrap border-bottom ${!notification.isRead ? 'bg-light' : ''}`}
                          onClick={() => handleNotificationClick(notification)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex align-items-start">
                            <div className="me-3 position-relative flex-shrink-0">
                              <ImageWithBasePath
                                src={notification.metadata?.avatar || 'assets/img/doctors/doctor-01.jpg'}
                                className="avatar-md rounded-circle"
                                alt=""
                                width={40}
                                height={40}
                              />
                              {!notification.isRead && (
                                <span className="position-absolute top-0 end-0 bg-danger rounded-circle p-1 border border-2 border-white"></span>
                              )}
                            </div>
                            <div className="flex-grow-1 overflow-hidden">
                              <div className="d-flex justify-content-between align-items-start">
                                <p className="mb-1 fw-medium text-dark text-truncate">{notification.title}</p>
                                <button
                                  className="btn btn-link p-0 ms-2 flex-shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteNotification(e, notification.id);
                                  }}
                                >
                                  <i className="ti ti-x text-muted" />
                                </button>
                              </div>
                              <p className="mb-1 text-muted small">
                                {notification.message}
                              </p>
                              <div className="d-flex align-items-center">
                                <i className="ti ti-clock fs-12 text-muted me-1" />
                                <span className="fs-12 text-muted">
                                  {notification.createdAt ? formatDistanceToNow(notification.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  {/* View All Link */}
                  <div className="p-2 rounded-bottom border-top text-center">
                    <Link
                      to={all_routes.notifications}
                      className="text-center text-decoration-underline fs-14 mb-0"
                      onClick={() => setShowNotifications(false)}
                    >
                      View All Notifications
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            {/* User Dropdown */}
            <div className="dropdown profile-dropdown d-flex align-items-center justify-content-center">
              <Link
                to="#"
                className="topbar-link dropdown-toggle drop-arrow-none position-relative"
                data-bs-toggle="dropdown"
                data-bs-offset="0,22"
                aria-haspopup="false"
                aria-expanded="false"
              >
                <ImageWithBasePath
                  src={currentUser?.photoURL || 'assets/img/users/user-01.jpg'}
                  width={32}
                  height={32}
                  className="rounded-circle d-flex"
                  alt={currentUser?.displayName || 'User'}
                />
                <span className="online text-success">
                  <i className="ti ti-circle-filled d-flex bg-white rounded-circle border border-1 border-white" />
                </span>
              </Link>
              <div className="dropdown-menu dropdown-menu-end dropdown-menu-md p-2">
                <div className="d-flex align-items-center bg-light rounded-3 p-2 mb-2">
                  <ImageWithBasePath
                    src={currentUser?.photoURL || 'assets/img/users/user-01.jpg'}
                    className="rounded-circle"
                    width={42}
                    height={42}
                    alt={currentUser?.displayName || 'User'}
                  />
                  <div className="ms-2">
                    <p className="fw-medium text-dark mb-0">
                      {currentUser?.displayName || 'User'}
                    </p>
                    <span className="d-block fs-13">
                      {currentUser?.email}
                    </span>
                  </div>
                </div>
                {/* Item*/}
                <Link to={all_routes.profilesettings} className="dropdown-item">
                  <i className="ti ti-user-circle me-1 align-middle" />
                  <span className="align-middle">Profile Settings</span>
                </Link>
                {/* Item*/}
                <Link to={all_routes.profilesettings} className="dropdown-item">
                  <i className="ti ti-settings me-1 align-middle" />
                  <span className="align-middle">Account Settings</span>
                </Link>
                {/* Item*/}
                <div className="pt-2 mt-2 border-top">
                  <button 
                    onClick={handleLogout}
                    className="dropdown-item text-danger w-100 text-start"
                  >
                    <i className="ti ti-logout me-1 fs-17 align-middle" />
                    <span className="align-middle">Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      {/* Topbar End */}
      {/* Search Modal */}
      <div className="modal fade" id="searchModal">
        <div className="modal-dialog modal-lg">
          <div className="modal-content bg-transparent">
            <div className="card shadow-none mb-0">
              <div
                className="px-3 py-2 d-flex flex-row align-items-center"
                id="search-top"
              >
                <i className="ti ti-search fs-22" />
                <input
                  type="search"
                  className="form-control border-0"
                  placeholder="Search"
                />
                <button
                  type="button"
                  className="btn p-0"
                  data-bs-dismiss="modal"
                  aria-label="Close"
                >
                  <i className="ti ti-x fs-22" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
