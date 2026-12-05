import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Layers, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { loginUser, clearAuthError } from '../../features/auth/authSlice';
import FloatingNavbar from '../../components/common/FloatingNavbar';
import { useToast } from '../../hooks/useToast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { loading, error, user } = useSelector((state) => state.auth);

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, navigate, from, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload.user.name}!`);
    }
  };

  return (
    <div className="dark-surface relative flex min-h-screen flex-col overflow-hidden bg-black">
      <FloatingNavbar mode="public" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(253,224,71,0.16) 0%, rgba(245,158,11,0.04) 48%, transparent 72%)',
          filter: 'blur(30px)',
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sunlight-400 text-black shadow-[0_0_24px_rgba(250,204,21,0.35)]">
              <Layers className="h-5 w-5 stroke-[2.4]" />
            </div>
            <span className="text-2xl font-extrabold text-white">
              Skill<span className="text-sunlight-300">Connect</span>
            </span>
          </div>
          <h1 className="mt-6 text-center text-3xl font-bold tracking-tight text-white">
            Sign in to your account
          </h1>
          <p className="mt-2 text-center text-sm text-zinc-400">
            New to SkillConnect?{' '}
            <Link to="/register" className="font-semibold text-sunlight-300 hover:text-sunlight-200">
              Create a student account
            </Link>
          </p>
        </div>

        <div className="mx-auto mt-8 w-full max-w-md">
          <div className="card p-8">
            {error && (
              <div className="mb-5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label-text">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@university.edu"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-sunlight-300 hover:text-sunlight-200"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter your password"
                    className="input-field pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-6 rounded-xl border border-white/10 bg-black/60 p-4 text-xs text-zinc-400">
              <p className="font-semibold text-sunlight-300">Demo Accounts (when seeded):</p>
              <p className="mt-1">Student: aarav@student.edu / Password123!</p>
              <p>Admin: admin@skillconnect.edu / Password123!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
