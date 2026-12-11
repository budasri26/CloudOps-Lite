
import { useEffect, useState, useCallback } from "react";
import {
    Bell,
    CheckCheck,
    Trash2,
    Rocket,
    AlertTriangle,
    CheckCircle,
    Info,
    X,
    RefreshCw
} from "lucide-react";

import api from "../services/api";

function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/notifications");

            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load notifications."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 30000);

        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const markRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            await fetchNotifications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to mark notification as read."
            );
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch("/notifications/read-all");
            await fetchNotifications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update notifications."
            );
        }
    };

    const deleteNotification = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            await fetchNotifications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete notification."
            );
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case "deployment_success":
                return <Rocket size={19} />;

            case "deployment_failed":
            case "incident_created":
                return <AlertTriangle size={19} />;

            case "incident_resolved":
                return <CheckCircle size={19} />;

            default:
                return <Info size={19} />;
        }
    };

    const formatDate = (date) => {
        if (!date) return "Recently";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Recently";
        }

        return parsedDate.toLocaleString();
    };

    return (
        <div className="notification-wrapper">
            <button
                className="notification-bell-button"
                onClick={() => {
                    setOpen((previous) => !previous);

                    if (!open) {
                        fetchNotifications();
                    }
                }}
                aria-label="Open notifications"
            >
                <Bell size={22} />

                {unreadCount > 0 && (
                    <span className="notification-count">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <>
                    <button
                        className="notification-backdrop"
                        onClick={() => setOpen(false)}
                        aria-label="Close notifications"
                    />

                    <div className="notification-panel">
                        <div className="notification-panel-header">
                            <div>
                                <h3>Notifications</h3>
                                <p>
                                    {unreadCount} unread notifications
                                </p>
                            </div>

                            <button
                                className="notification-close"
                                onClick={() => setOpen(false)}
                                aria-label="Close"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {error && (
                            <p className="notification-error">
                                {error}
                            </p>
                        )}

                        <div className="notification-toolbar">
                            <button onClick={fetchNotifications}>
                                <RefreshCw size={15} />
                                Refresh
                            </button>

                            <button
                                onClick={markAllRead}
                                disabled={unreadCount === 0}
                            >
                                <CheckCheck size={15} />
                                Mark all as read
                            </button>
                        </div>

                        <div className="notification-list">
                            {loading && notifications.length === 0 ? (
                                <div className="notification-empty">
                                    Loading notifications...
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="notification-empty">
                                    <Bell size={35} />
                                    <h4>No notifications yet</h4>
                                    <p>
                                        New deployment and incident
                                        alerts will appear here.
                                    </p>
                                </div>
                            ) : (
                                notifications.map((item) => (
                                    <div
                                        key={item._id}
                                        className={`notification-item ${
                                            item.isRead ? "read" : "unread"
                                        }`}
                                    >
                                        <div
                                            className={`notification-icon ${item.type}`}
                                        >
                                            {getIcon(item.type)}
                                        </div>

                                        <div className="notification-content">
                                            <h4>{item.title}</h4>
                                            <p>{item.message}</p>

                                            <span>
                                                {formatDate(item.createdAt)}
                                            </span>

                                            {!item.isRead && (
                                                <button
                                                    className="notification-read-button"
                                                    onClick={() =>
                                                        markRead(item._id)
                                                    }
                                                >
                                                    Mark as read
                                                </button>
                                            )}
                                        </div>

                                        <button
                                            className="notification-delete"
                                            onClick={() =>
                                                deleteNotification(item._id)
                                            }
                                            aria-label="Delete notification"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default NotificationBell;
