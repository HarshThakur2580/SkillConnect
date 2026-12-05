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
            `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-white text-black shadow-sun'
                : 'text-zinc-400 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </span>
          {badge > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sunlight-400 px-1.5 text-[11px] font-bold text-black">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="dark-surface flex min-h-screen bg-black text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-obsidian-900 text-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-sunlight-300 p-[1.5px]">
            <div className="flex h-full w-full items-center justify-center rounded-[6px] bg-black">
              <Layers className="h-4 w-4 text-white" />
            </div>
          </div>
          <Link to="/dashboard" className="text-lg font-bold tracking-tight text-white">
            Skill<span className="text-sunlight-300">Connect</span>
          </Link>
        </div>

        <div className="px-3 pt-4">
          <Link
            to="/projects/create"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-sunlight-400 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-sm transition hover:bg-sunlight-300 hover:shadow-sun"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar src={user?.profileImage} name={user?.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-zinc-400">{user?.college}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/40 hover:bg-white/5 hover:text-white"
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
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[80vw] flex-col border-r border-white/10 bg-obsidian-900 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <Link
                to="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 text-lg font-bold"
              >
                <Layers className="h-5 w-5 text-sunlight-300" />
                <span>
                  Skill<span className="text-sunlight-300">Connect</span>
                </span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-3 pt-4">
              <Link
                to="/projects/create"
                onClick={() => setSidebarOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-sunlight-400 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
              >
                <Plus className="h-4 w-4" />
                New Project
              </Link>
            </div>
            {renderNavLinks()}
            <div className="border-t border-white/10 p-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col bg-black">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-black/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sunlight-400">
                Workspace
              </p>
              <p className="text-sm font-semibold text-white">
                {user?.course} · {user?.branch}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/projects/create"
              className="btn-primary hidden px-4 py-2 text-xs sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              Post Project
            </Link>

            <Link
              to="/notifications"
              className="relative rounded-full border border-white/10 p-2 text-zinc-300 transition hover:border-sunlight-300/40 hover:bg-white/10 hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sunlight-300 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sunlight-400" />
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-full border border-white/10 p-1 pr-3 transition hover:border-white/25 hover:bg-white/5"
            >
              <Avatar src={user?.profileImage} name={user?.name} size="xs" />
              <span className="hidden text-xs font-medium text-zinc-200 md:inline">
                {user?.name?.split(' ')[0]}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
