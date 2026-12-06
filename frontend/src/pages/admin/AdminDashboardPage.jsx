import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  FolderKanban,
  UsersRound,
  Flag,
  Trash2,
  UserX,
  UserCheck,
  Search,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import StarRating from '../../components/common/StarRating';
import { formatStatusLabel, getStatusBadgeClass } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview'); // overview | users | projects | reports
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [reports, setReports] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [feedbackSummary, setFeedbackSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadOverview = async () => {
    const { data } = await api.get('/admin/stats');
    setStats(data.stats);
    setRecentUsers(data.recentUsers || []);
    setRecentProjects(data.recentProjects || []);
  };

  const loadUsers = async (search = userSearch) => {
    const { data } = await api.get('/admin/users', { params: { search, limit: 30 } });
    setUsers(data.users || []);
  };

  const loadProjects = async () => {
    const { data } = await api.get('/admin/projects', { params: { limit: 30 } });
    setProjects(data.projects || []);
  };

  const loadReports = async () => {
    const { data } = await api.get('/admin/reports');
    setReports(data.reports || []);
  };

  const loadFeedback = async () => {
    const { data } = await api.get('/feedback?limit=50');
    setFeedbackList(data.feedback || []);
    setFeedbackSummary(data.summary || { averageRating: 0, totalReviews: 0 });
  };

  useEffect(() => {
    Promise.all([loadOverview(), loadUsers(''), loadProjects(), loadReports(), loadFeedback()])
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load admin console.')))
      .finally(() => setLoading(false));
  }, []);

  const toggleUserStatus = async (userObj) => {
    const nextStatus = userObj.status === 'active' ? 'suspended' : 'active';
    try {
      const { data } = await api.patch(`/admin/users/${userObj._id}/status`, {
        status: nextStatus,
      });
      toast.success(data.message);
      loadUsers();
      loadOverview();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteProject = async (projectId, title) => {
    if (!window.confirm(`Permanently delete project "${title}"?`)) return;
    try {
      const { data } = await api.delete(`/admin/projects/${projectId}`);
      toast.success(data.message);
      loadProjects();
      loadOverview();
      loadReports();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleReportStatus = async (projectId, reportId, status) => {
    try {
      const { data } = await api.patch(`/admin/reports/${projectId}/${reportId}`, { status });
      toast.success(data.message);
      loadReports();
      loadOverview();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm('Delete this feedback entry?')) return;
    try {
      const { data } = await api.delete(`/feedback/${feedbackId}`);
      toast.success(data.message);
      loadFeedback();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Spinner label="Loading admin console..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sunlight-400/30 bg-sunlight-400/15 text-sunlight-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">Admin Dashboard</h1>
          <p className="text-sm text-slate-600">
            Monitor platform health, manage student accounts, and moderate projects & reports.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users },
          { label: 'Total Projects', value: stats?.totalProjects || 0, icon: FolderKanban },
          { label: 'Active Teams', value: stats?.totalTeams || 0, icon: UsersRound },
          { label: 'Open Reports', value: stats?.openReportsCount || 0, icon: Flag },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-navy-800">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { key: 'overview', label: 'Overview & Activity' },
          { key: 'users', label: `Students (${users.length})` },
          { key: 'projects', label: `Projects (${projects.length})` },
          { key: 'reports', label: `Reported Content (${reports.length})` },
          { key: 'feedback', label: `Ratings & Feedback (${feedbackList.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.key
                ? 'border-electric-600 text-electric-600'
                : 'border-transparent text-slate-500 hover:text-navy-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-base font-bold text-navy-800">Recently Registered Students</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {recentUsers.map((u) => (
                <div key={u._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy-800">{u.name}</p>
                    <p className="text-xs text-slate-500">
                      {u.email} · {u.college}
                    </p>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(u.status)}`}>
                    {formatStatusLabel(u.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-navy-800">Recently Created Projects</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {recentProjects.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy-800">{p.title}</p>
                    <p className="text-xs text-slate-500">
                      By {p.creator?.name} · {p.category}
                    </p>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(p.status)}`}>
                    {formatStatusLabel(p.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 border-b border-slate-100 p-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  loadUsers(e.target.value);
                }}
                placeholder="Search students by name, email, or college..."
                className="input-field py-2 pl-9 text-xs"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-800">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{u.college}</td>
                    <td className="px-4 py-3 text-xs capitalize text-slate-600">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${getStatusBadgeClass(u.status)}`}>
                        {formatStatusLabel(u.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => toggleUserStatus(u)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            u.status === 'active'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                          }`}
                        >
                          {u.status === 'active' ? (
                            <>
                              <UserX className="h-3.5 w-3.5" /> Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" /> Activate
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Projects Moderation */}
      {tab === 'projects' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Creator</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-navy-800">{p.title}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.creator?.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.category}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${getStatusBadgeClass(p.status)}`}>
                      {formatStatusLabel(p.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteProject(p._id, p.title)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reported Content */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              No reported projects at this time.
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-navy-800">{r.projectTitle}</p>
                    <span className={`badge ${getStatusBadgeClass(r.status)}`}>
                      {formatStatusLabel(r.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Reported by {r.reporter?.name || 'Student'}: "{r.reason}"
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReportStatus(r.projectId, r._id, 'resolved')}
                    className="btn-teal px-3 py-1.5 text-xs"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={() => handleReportStatus(r.projectId, r._id, 'dismissed')}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => handleDeleteProject(r.projectId, r.projectTitle)}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    Delete Project
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      {/* Ratings & Feedback */}
      {tab === 'feedback' && (
        <div className="space-y-4">
          <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Platform Average Rating
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                <span className="text-2xl font-bold text-white">
                  {feedbackSummary.averageRating ? feedbackSummary.averageRating.toFixed(1) : '—'}
                </span>
                <StarRating value={feedbackSummary.averageRating} readOnly size="md" />
              </div>
            </div>
            <span className="text-xs text-zinc-400">
              {feedbackSummary.totalReviews} total submission
              {feedbackSummary.totalReviews === 1 ? '' : 's'}
            </span>
          </div>

          {feedbackList.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              No student ratings or feedback submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <div
                  key={fb._id}
                  className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-semibold text-navy-800">{fb.user?.name || 'Student'}</p>
                      <StarRating value={fb.rating} readOnly size="xs" />
                      <span className="badge bg-white/10 text-zinc-300">{fb.category}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-300">"{fb.message}"</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {fb.user?.college || ''} · {new Date(fb.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteFeedback(fb._id)}
                    className="btn-danger shrink-0 px-3 py-1.5 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
