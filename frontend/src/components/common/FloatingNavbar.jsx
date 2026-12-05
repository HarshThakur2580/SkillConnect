import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, Layers, Menu, X } from 'lucide-react';
import { logout } from '../../features/auth/authSlice';
import { resetNotifications } from '../../features/notifications/notificationSlice';
import { useToast } from '../../hooks/useToast';

export default function FloatingNavbar({ mode = 'public', onOpenSidebar }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = () => {
    dispatch(resetNotifications());
    dispatch(logout());
    toast.info('You have been signed out.');
    navigate('/login');
  };

  const publicLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/projects', label: 'Projects' },
    { to: '/students', label: 'Students' },
    { to: '/#how-we-build', label: 'How it works', isHash: true },
  ];

  const workspaceLinks = [
    { to: '/dashboard', label: 'Dashboard', end: true },
    { to: '/projects', label: 'Projects' },
    { to: '/students', label: 'Students' },
    { to: '/requests', label: 'Requests' },
    { to: '/teams', label: 'Teams' },
  ];

  if (user?.role === 'admin') {
    workspaceLinks.push({ to: '/admin', label: 'Admin' });
  }

  const navLinks = mode === 'workspace' && user ? workspaceLinks : publicLinks;

  const isHashLinkActive = (item) => {
    if (!item.isHash) return false;
    return location.pathname === '/' && location.hash === '#how-we-build';
  };

  return (
    <header className="sticky top-0 z-30 w-full px-3 pb-2 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border border-white/15 bg-obsidian-850/85 px-3.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-5">
        {/* Left: Mobile trigger + Brand Emblem */}
        <div className="flex items-center gap-2.5">
          {mode === 'workspace' && onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-200 transition hover:bg-white/15 hover:text-white lg:hidden"
              aria-label="Open sidebar menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <Link to={user ? '/dashboard' : '/'} className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sunlight-400 text-black shadow-[0_0_20px_rgba(250,204,21,0.35)] transition-transform duration-200 group-hover:scale-105">
              <Layers className="h-4 w-4 stroke-[2.4]" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              Skill<span className="font-semibold text-sunlight-300">Connect</span>
            </span>
          </Link>
        </div>

        {/* Center: Nested Rounded Pill Dock with White Active Pill (matches reference screenshot) */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1 md:flex">
          {navLinks.map((item) =>
            item.isHash ? (
              <a
                key={item.label}
                href={item.to}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isHashLinkActive(item)
                    ? 'nav-pill-active font-semibold shadow-sm'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'nav-pill-active font-semibold shadow-sm'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Right: Quick Action + User + Notification + Bright Pill CTA */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          {user ? (
            <>
              <Link
                to="/projects/create"
                className="hidden text-sm font-semibold text-sunlight-400 transition hover:text-sunlight-300 lg:inline"
              >
                Add project
              </Link>

              <Link
                to="/notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:border-sunlight-400/50 hover:text-white"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-sunlight-400" />
                )}
              </Link>

              <Link
                to="/profile"
                className="hidden max-w-[120px] truncate text-sm font-medium text-zinc-200 transition hover:text-white sm:inline"
              >
                {user.name}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full bg-sunlight-400 px-4 py-1.5 text-xs font-bold text-black shadow-sm transition hover:bg-sunlight-300 hover:shadow-sun sm:px-5 sm:py-2 sm:text-sm"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-semibold text-sunlight-300 transition hover:text-sunlight-200 sm:text-sm"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-sunlight-400 px-4 py-1.5 text-xs font-bold text-black shadow-sm transition hover:bg-sunlight-300 hover:shadow-sun sm:px-5 sm:py-2 sm:text-sm"
              >
                Get Started
              </Link>
            </>
          )}

          {mode !== 'workspace' && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-200 md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown for Public Pages */}
      {mobileOpen && mode !== 'workspace' && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/15 bg-obsidian-850/95 p-3 shadow-2xl backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) =>
              item.isHash ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-medium ${
                      isActive ? 'nav-pill-active font-semibold' : 'text-zinc-200 hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
