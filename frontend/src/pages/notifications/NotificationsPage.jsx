import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../../features/notifications/notificationSlice';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, unreadCount, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600">
            Stay updated on collaboration requests, team invites, and project announcements.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => dispatch(markAllNotificationsRead())}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4 text-teal-600" />
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will be notified here whenever someone interacts with your projects or teams."
        />
      ) : (
        <div className="card divide-y divide-slate-100">
          {items.map((notif) => (
            <div
              key={notif._id}
              className={`flex items-start justify-between gap-4 p-4 transition ${
                !notif.isRead ? 'bg-electric-50/40' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <Circle
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 ${
                    !notif.isRead ? 'fill-electric-600 text-electric-600' : 'text-transparent'
                  }`}
                />
                <div>
                  <p className="text-sm text-navy-800">{notif.message}</p>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400">
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                    {notif.link && (
                      <Link
                        to={notif.link}
                        onClick={() => {
                          if (!notif.isRead) dispatch(markNotificationRead(notif._id));
                        }}
                        className="font-semibold text-electric-600 hover:underline"
                      >
                        Open →
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={() => dispatch(markNotificationRead(notif._id))}
                  className="shrink-0 text-xs font-medium text-slate-500 hover:text-navy-800"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
