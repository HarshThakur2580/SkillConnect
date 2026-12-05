import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Layers, Mail, Lock, ArrowRight } from 'lucide-react';
import { loginUser, clearAuthError } from '../../features/auth/authSlice';
import { useToast } from '../../hooks/useToast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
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
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-2xl font-bold text-navy-800">
            Skill<span className="text-electric-600">Connect</span>
          </span>
        </Link>
        <h1 className="mt-6 text-center text-2xl font-bold tracking-tight text-navy-800">
          Sign in to your account
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          New to SkillConnect?{' '}
          <Link to="/register" className="font-semibold text-electric-600 hover:text-electric-700">
            Create a student account
          </Link>
        </p>
      </div>

      <div className="mx-auto mt-8 w-full max-w-md">
        <div className="card p-8">
          {error && (
            <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label-text">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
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
                <label className="text-sm font-medium text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-electric-600 hover:text-electric-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-semibold text-navy-800">Seeded Demo Accounts (if seeded):</p>
            <p className="mt-1">Student: aarav@student.edu / Password123!</p>
            <p>Admin: admin@skillconnect.edu / Password123!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
