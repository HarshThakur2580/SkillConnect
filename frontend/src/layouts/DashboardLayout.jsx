import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FolderKanban,
  Compass,
  Users,
  GitPullRequestArrow,
  UsersRound,
  Bell,
  UserCircle,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Plus,
  Layers,
} from 'lucide-react';
import { logout } from '../features/auth/authSlice';
import {
  fetchNotifications,
  addRealtimeNotification,
  resetNotifications,
} from '../features/notifications/notificationSlice';
import { getSocket } from '../services/socket';
import Avatar from '../components/common/Avatar';
import { useToast } from '../hooks/useToast';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    dispatch(fetchNotifications());
    const socket = getSocket();
    if (socket) {
      const handleNewNotif = (notif) => {
        dispatch(addRealtimeNotification(notif));
        toast.info(notif.message);
      };
      socket.on('notification:new', handleNewNotif);
      return () => {
        socket.off('notification:new', handleNewNotif);
      };
    }
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(resetNotifications());
    dispatch(logout());
    toast.info('You have been logged out.');
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Explore Projects', icon: Compass },
    { to: '/my-projects', label: 'My Projects', icon: FolderKanban },
    { to: '/students', label: 'Discover Students', icon: Users },
    { to: '/requests', label: 'Requests', icon: GitPullRequestArrow },
    { to: '/teams', label: 'Teams', icon: UsersRound },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin Panel', icon: ShieldCheck });
  }

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {navItems.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-electric-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-navy-700 hover:text-white'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </span>
          {badge > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-500 px-1.5 text-[11px] font-semibold text-white">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy-800 text-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-navy-700 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric-600">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <Link to="/dashboard" className="text-lg font-bold tracking-tight text-white">
            Skill<span className="text-teal-400">Connect</span>
          </Link>
        </div>

        <div className="px-3 pt-4">
          <Link
            to="/projects/create"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-500"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-navy-700 p-4">
          <div className="flex items-center gap-3">
            <Avatar src={user?.profileImage} name={user?.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.college}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-navy-600 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-navy-700 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-900/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[80vw] flex-col bg-navy-800 text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-navy-700 px-5">
              <Link
                to="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 text-lg font-bold"
              >
                <Layers className="h-5 w-5 text-electric-400" />
                <span>
                  Skill<span className="text-teal-400">Connect</span>
                </span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-700 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-3 pt-4">
              <Link
                to="/projects/create"
                onClick={() => setSidebarOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                New Project
              </Link>
            </div>
            {renderNavLinks()}
            <div className="border-t border-navy-700 p-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-navy-600 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-navy-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Workspace
              </p>
              <p className="text-sm font-semibold text-navy-800">
                {user?.course} · {user?.branch}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/projects/create"
              className="btn-primary hidden px-3.5 py-2 text-xs sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              Post Project
            </Link>

            <Link
              to="/notifications"
              className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-800"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-600" />
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-lg p-1 pr-2 transition hover:bg-slate-100"
            >
              <Avatar src={user?.profileImage} name={user?.name} size="xs" />
              <span className="hidden text-sm font-medium text-slate-700 md:inline">
                {user?.name?.split(' ')[0]}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
