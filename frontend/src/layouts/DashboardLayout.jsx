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
import FloatingNavbar from '../components/common/FloatingNavbar';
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
    toast.info('You have been signed out.');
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
            `flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'nav-pill-active font-semibold shadow-sun'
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
        <div className="flex h-20 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sunlight-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.3)]">
            <Layers className="h-4 w-4 stroke-[2.4]" />
          </div>
          <Link to="/dashboard" className="text-lg font-extrabold tracking-tight text-white">
            Skill<span className="text-sunlight-300">Connect</span>
          </Link>
        </div>

        <div className="px-3 pt-4">
          <Link to="/projects/create" className="btn-primary w-full py-2.5 text-xs">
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

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[82vw] flex-col border-r border-white/10 bg-obsidian-900 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <Link
                to="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 text-lg font-bold"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sunlight-400 text-black">
                  <Layers className="h-4 w-4" />
                </div>
                <span>
                  Skill<span className="text-sunlight-300">Connect</span>
                </span>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-3 pt-4">
              <Link
                to="/projects/create"
                onClick={() => setSidebarOpen(false)}
                className="btn-primary w-full py-2.5 text-xs"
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

      {/* Main Content with Floating Pill Glass Navbar */}
      <div className="flex min-w-0 flex-1 flex-col bg-black">
        <FloatingNavbar mode="workspace" onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
