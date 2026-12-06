import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FolderKanban,
  GitPullRequestArrow,
  UsersRound,
  Bell,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Plus,
  Star,
  Send,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import Avatar from '../../components/common/Avatar';
import MatchBadge from '../../components/common/MatchBadge';
import StarRating from '../../components/common/StarRating';
import { useToast } from '../../hooks/useToast';

export default function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    category: 'Platform Experience',
    message: '',
  });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const toast = useToast();

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (feedbackForm.message.trim().length < 5) {
      toast.error('Please write at least 5 characters of feedback.');
      return;
    }
    setSubmittingFeedback(true);
    try {
      const { data: res } = await api.post('/feedback', feedbackForm);
      toast.success(res.message || 'Thank you for your feedback!');
      setFeedbackForm({ rating: 5, category: 'Platform Experience', message: '' });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    api
      .get('/users/dashboard')
      .then((res) => {
        if (mounted) setData(res.data.dashboard);
      })
      .catch((err) => {
        if (mounted) toast.error(getErrorMessage(err, 'Failed to load dashboard.'));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading your workspace..." />;

  const completion = data?.profileCompletion ?? user?.profileCompletion ?? 0;
  const stats = data?.stats || {
    totalProjects: 0,
    pendingRequests: 0,
    activeTeams: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here is an overview of your projects, skill matches, and active collaborations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/projects" className="btn-secondary">
            Explore Projects
          </Link>
          <Link to="/projects/create" className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Project
          </Link>
        </div>
      </div>

      {/* Profile Completion Banner */}
      <div className="card p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-navy-800">Profile Completion</span>
              <span className="text-sm font-bold text-teal-600">{completion}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {completion < 100
                ? 'Add your skills, bio, social links, and past projects to unlock better project and teammate matches.'
                : 'Your profile is complete! You are receiving maximum-accuracy skill recommendations.'}
            </p>
          </div>
          <Link to="/profile" className="btn-secondary shrink-0 text-xs">
            {completion < 100 ? 'Complete Profile' : 'Edit Profile'}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Projects',
            value: stats.totalProjects,
            icon: FolderKanban,
            color: 'bg-electric-50 text-electric-600',
            to: '/my-projects',
          },
          {
            label: 'Pending Requests',
            value: stats.pendingRequests,
            icon: GitPullRequestArrow,
            color: 'bg-amber-50 text-amber-600',
            to: '/requests',
          },
          {
            label: 'Active Teams',
            value: stats.activeTeams,
            icon: UsersRound,
            color: 'bg-teal-50 text-teal-600',
            to: '/teams',
          },
          {
            label: 'Skills Listed',
            value: user?.skills?.length || 0,
            icon: CheckCircle2,
            color: 'bg-navy-50 text-navy-700',
            to: '/profile',
          },
        ].map(({ label, value, icon: Icon, color, to }) => (
          <Link key={label} to={to} className="card-hover flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-navy-800">{value}</p>
              <p className="text-xs font-medium text-slate-500">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recommended Projects */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy-800">
              <Sparkles className="h-5 w-5 text-electric-600" />
              Recommended Projects for You
            </h2>
            <Link
              to="/projects?sort=relevance"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data?.recommendedProjects?.length ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              No open project recommendations yet. Add technical skills to your profile or explore all projects.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.recommendedProjects.map((project) => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="card-hover flex flex-col p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge bg-slate-100 text-slate-700">{project.category}</span>
                    <MatchBadge percentage={project.matchInfo?.matchPercentage} />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-navy-800 line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-5 text-slate-600 line-clamp-2">
                    {project.description}
                  </p>
                  {project.matchInfo && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.matchInfo.matchingSkills.slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700"
                        >
                          ✓ {s}
                        </span>
                      ))}
                      {project.matchInfo.missingSkills.slice(0, 2).map((s) => (
                        <span
                          key={s}
                          className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>{project.availablePositions} spots open</span>
                    <span className="font-semibold text-electric-600">Inspect →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Recommended Teammates */}
          <div className="pt-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-800">Recommended Teammates</h2>
              <Link
                to="/students"
                className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
              >
                Discover students
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!data?.recommendedStudents?.length ? (
              <div className="card p-8 text-center text-sm text-slate-500">
                No teammate recommendations available yet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {data.recommendedStudents.map((student) => (
                  <Link
                    key={student._id}
                    to={`/students/${student._id}`}
                    className="card-hover flex items-start gap-3.5 p-4"
                  >
                    <Avatar src={student.profileImage} name={student.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-navy-800">
                          {student.name}
                        </p>
                        <MatchBadge percentage={student.matchInfo?.matchPercentage} />
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {student.branch} · {student.college}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(student.skills || []).slice(0, 3).map((s) => (
                          <span
                            key={s.name}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Notifications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy-800">
              <Bell className="h-5 w-5 text-teal-600" />
              Recent Notifications
            </h2>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-electric-600 hover:text-electric-700"
            >
              See all
            </Link>
          </div>

          <div className="card divide-y divide-slate-100">
            {!data?.recentNotifications?.length ? (
              <div className="p-6 text-center text-sm text-slate-500">
                You are all caught up! No recent notifications.
              </div>
            ) : (
              data.recentNotifications.map((notif) => (
                <Link
                  key={notif._id}
                  to={notif.link || '/notifications'}
                  className={`block p-4 transition hover:bg-slate-50 ${
                    !notif.isRead ? 'bg-electric-50/40' : ''
                  }`}
                >
                  <p className="text-sm text-slate-800">{notif.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </p>
                </Link>
              ))
            )}
          </div>

          {/* Platform Rating & Feedback Card */}
          <div className="pt-2">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-navy-800">
              <Star className="h-5 w-5 fill-sunlight-400 text-sunlight-400" />
              Rate SkillConnect
            </h2>
            <form onSubmit={handleFeedbackSubmit} className="card space-y-3.5 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Your Rating
                </span>
                <StarRating
                  value={feedbackForm.rating}
                  onChange={(r) => setFeedbackForm((prev) => ({ ...prev, rating: r }))}
                  size="md"
                />
              </div>
              <div>
                <label className="label-text">Topic</label>
                <select
                  value={feedbackForm.category}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                  className="input-field py-2 text-xs"
                >
                  <option value="Platform Experience">Platform Experience</option>
                  <option value="Skill Matching">Skill Matching</option>
                  <option value="Team Collaboration">Team Collaboration</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Feature Request">Feature Request</option>
                </select>
              </div>
              <div>
                <label className="label-text">Feedback</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={feedbackForm.message}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Tell us what you love or what we can improve..."
                  className="input-field text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submittingFeedback}
                className="btn-primary w-full py-2.5 text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                {submittingFeedback ? 'Submitting...' : 'Submit Rating & Feedback'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
