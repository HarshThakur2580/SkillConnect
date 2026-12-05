import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [devToken, setDevToken] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
        setToken(data.devResetToken);
      }
      setStep('reset');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token.trim()}`, { password });
      toast.success(data.message);
      setStep('done');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-2xl font-bold text-navy-800">
            Skill<span className="text-electric-600">Connect</span>
          </span>
        </Link>

        <div className="card mt-8 p-8">
          {step === 'request' && (
            <>
              <h1 className="text-xl font-bold text-navy-800">Reset your password</h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Enter your registered email address to generate a password reset token.
              </p>
              <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
                <div>
                  <label className="label-text">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Sending...' : 'Request Reset Token'}
                </button>
              </form>
            </>
          )}

          {step === 'reset' && (
            <>
              <h1 className="text-xl font-bold text-navy-800">Set a new password</h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Enter your reset token and choose a strong new password.
              </p>
              {devToken && (
                <div className="mt-4 rounded-lg border border-electric-200 bg-electric-50 p-3 text-xs text-electric-800">
                  <strong>Development Mode Token:</strong> <code className="break-all">{devToken}</code>
                </div>
              )}
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                <div>
                  <label className="label-text">Reset Token</label>
                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Updating...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          {step === 'done' && (
            <div className="text-center py-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-teal-600" />
              <h2 className="mt-3 text-lg font-bold text-navy-800">Password Updated</h2>
              <p className="mt-1 text-sm text-slate-600">
                Your password has been reset. You can now sign in with your new credentials.
              </p>
              <Link to="/login" className="btn-primary mt-6 w-full">
                Back to Sign In
              </Link>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
