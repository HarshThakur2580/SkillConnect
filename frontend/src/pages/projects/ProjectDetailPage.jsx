import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Calendar,
  Users,
  CheckCircle2,
  Circle,
  Plus,
  Megaphone,
  Flag,
  Pencil,
  Send,
  Sparkles,
  UsersRound,
  Activity,
  Star,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import Avatar from '../../components/common/Avatar';
import MatchBadge from '../../components/common/MatchBadge';
import StarRating from '../../components/common/StarRating';
import {
  formatStatusLabel,
  getStatusBadgeClass,
  resolveMediaUrl,
} from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [team, setTeam] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [announcementText, setAnnouncementText] = useState('');
  const [joinRole, setJoinRole] = useState('');
  const [joinMessage, setJoinMessage] = useState('');
  const [showJoinBox, setShowJoinBox] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setTeam(data.team);
      setApplicants(data.applicants || []);
      setJoinRole(data.project.requiredRoles?.[0] || 'Contributor');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load project.'));
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  if (loading) return <Spinner label="Loading project dashboard..." />;
  if (!project) return null;

  const isCreator = user && (project.creator?._id || project.creator) === user._id;
  const isMember =
    user && project.members?.some((m) => (m.user?._id || m.user) === user._id);

  const handleProgressChange = async (newVal) => {
    try {
      const { data } = await api.put(`/projects/${id}/progress`, { progress: Number(newVal) });
      setProject((prev) => ({ ...prev, progress: data.progress, status: data.status }));
      toast.success(`Progress updated to ${data.progress}%.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    try {
      const { data } = await api.post(`/projects/${id}/milestones`, { title: milestoneTitle });
      setProject((prev) => ({ ...prev, milestones: data.milestones }));
      setMilestoneTitle('');
      toast.success('Milestone added.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleToggleMilestone = async (milestoneId) => {
    try {
      const { data } = await api.patch(`/projects/${id}/milestones/${milestoneId}`);
      setProject((prev) => ({
        ...prev,
        milestones: data.milestones,
        progress: data.progress,
      }));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleAnnouncement = async (e) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    try {
      const { data } = await api.post(`/projects/${id}/announcements`, {
        message: announcementText,
      });
      setProject((prev) => ({ ...prev, announcements: data.announcements }));
      setAnnouncementText('');
      toast.success('Announcement posted and team notified.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleJoinRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/requests', {
        projectId: project._id,
        type: 'join_project',
        roleRequested: joinRole,
        message: joinMessage,
      });
      toast.success(data.message);
      setShowJoinBox(false);
      setJoinMessage('');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleApplicantAction = async (reqId, action) => {
    try {
      const { data } = await api.patch(`/requests/${reqId}/${action}`);
      toast.success(data.message);
      loadProject();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleReport = async () => {
    const reason = window.prompt('Please describe why you are reporting this project:');
    if (!reason) return;
    try {
      const { data } = await api.post(`/projects/${id}/report`, { reason });
      toast.success(data.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewRating) {
      toast.error('Please select a star rating.');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/projects/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProject((prev) => ({
        ...prev,
        reviews: data.reviews,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      setReviewComment('');
      toast.success(data.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const { data } = await api.delete(`/projects/${id}/reviews/${reviewId}`);
      setProject((prev) => ({
        ...prev,
        reviews: data.reviews,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      toast.success(data.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <div className="flex items-center gap-2">
          {team && isMember && (
            <Link to={`/teams/${team._id}`} className="btn-teal text-xs">
              <UsersRound className="h-4 w-4" />
              Open Team Workspace
            </Link>
          )}
          {isCreator && (
            <Link to={`/projects/${project._id}/edit`} className="btn-secondary text-xs">
              <Pencil className="h-3.5 w-3.5" />
              Edit Project
            </Link>
          )}
          {user && !isCreator && (
            <button onClick={handleReport} className="btn-secondary px-3 py-2 text-xs text-slate-500">
              <Flag className="h-3.5 w-3.5" />
              Report
            </button>
          )}
        </div>
      </div>

      {/* Hero Card */}
      <div className="card overflow-hidden">
        {project.projectImage && (
          <img
            src={resolveMediaUrl(project.projectImage)}
            alt={project.title}
            className="h-56 w-full object-cover"
          />
        )}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-navy-50 text-navy-700">{project.category}</span>
              <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                {formatStatusLabel(project.status)}
              </span>
              <MatchBadge percentage={project.matchInfo?.matchPercentage} />
              {project.reviewCount > 0 && (
                <span className="badge bg-sunlight-400/15 text-sunlight-300 ring-1 ring-inset ring-sunlight-400/30">
                  <Star className="h-3 w-3 fill-sunlight-400 text-sunlight-400" />
                  {Number(project.averageRating).toFixed(1)} ({project.reviewCount})
                </span>
              )}
            </div>
            {project.deadline && (
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Deadline: {new Date(project.deadline).toLocaleDateString()}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-bold text-navy-800 sm:text-3xl">{project.title}</h1>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
            {project.description}
          </p>

          {/* Skill Match Breakdown */}
          {project.matchInfo && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-navy-800">
                  <Sparkles className="h-4 w-4 text-electric-600" />
                  Your Skill Match Breakdown
                </span>
                <span className="text-sm font-bold text-teal-600">
                  {project.matchInfo.matchPercentage}%
                </span>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Matching Skills ({project.matchInfo.matchingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.matchInfo.matchingSkills.length ? (
                      project.matchInfo.matchingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20"
                        >
                          ✓ {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">None matched yet</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Missing Skills ({project.matchInfo.missingSkills.length})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.matchInfo.missingSkills.length ? (
                      project.matchInfo.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-teal-600">You cover every required skill!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Join CTA for non-members */}
          {user && !isMember && project.availablePositions > 0 && project.status === 'open' && (
            <div className="mt-6">
              {!showJoinBox ? (
                <button onClick={() => setShowJoinBox(true)} className="btn-primary">
                  <Send className="h-4 w-4" />
                  Request to Join Team ({project.availablePositions} open)
                </button>
              ) : (
                <form
                  onSubmit={handleJoinRequest}
                  className="rounded-xl border border-electric-200 bg-electric-50/40 p-4 space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Role Applying For</label>
                      <select
                        value={joinRole}
                        onChange={(e) => setJoinRole(e.target.value)}
                        className="input-field"
                      >
                        {(project.requiredRoles?.length
                          ? project.requiredRoles
                          : ['Contributor']
                        ).map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Introduction Message</label>
                    <textarea
                      rows={2}
                      required
                      value={joinMessage}
                      onChange={(e) => setJoinMessage(e.target.value)}
                      placeholder="Introduce yourself and highlight the skills you bring..."
                      className="input-field"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary text-xs">
                      Submit Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJoinBox(false)}
                      className="btn-secondary text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Project Dashboard Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Progress & Milestones */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-800">Project Progress & Milestones</h2>
              <span className="text-sm font-bold text-electric-600">{project.progress || 0}%</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-electric-600 transition-all"
                style={{ width: `${project.progress || 0}%` }}
              />
            </div>

            {isMember && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs text-slate-500">Manual progress:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={project.progress || 0}
                  onChange={(e) => handleProgressChange(e.target.value)}
                  className="flex-1 accent-electric-600"
                />
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {(project.milestones || []).length === 0 ? (
                <p className="text-xs text-slate-400">No milestones added yet.</p>
              ) : (
                project.milestones.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      disabled={!isMember}
                      onClick={() => handleToggleMilestone(m._id)}
                      className="flex items-center gap-2.5 text-left"
                    >
                      {m.completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <span
                        className={`text-sm ${
                          m.completed ? 'text-slate-400 line-through' : 'font-medium text-navy-800'
                        }`}
                      >
                        {m.title}
                      </span>
                    </button>
                  </div>
                ))
              )}
            </div>

            {isMember && (
              <form onSubmit={handleAddMilestone} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="Add a new milestone..."
                  className="input-field flex-1"
                />
                <button type="submit" className="btn-secondary">
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Announcements */}
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-800">
              <Megaphone className="h-4 w-4 text-electric-600" />
              Project Announcements
            </h2>

            {isMember && (
              <form onSubmit={handleAnnouncement} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  placeholder="Post an update for the whole team..."
                  className="input-field flex-1"
                />
                <button type="submit" className="btn-primary text-xs">
                  Post
                </button>
              </form>
            )}

            <div className="mt-4 space-y-3">
              {(project.announcements || []).length === 0 ? (
                <p className="text-xs text-slate-400">No announcements yet.</p>
              ) : (
                project.announcements.map((a) => (
                  <div key={a._id} className="rounded-lg bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-navy-800">
                        {a.author?.name || 'Team Member'}
                      </span>
                      <span>{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{a.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Ratings & Feedback */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-navy-800">
                <Star className="h-4 w-4 fill-sunlight-400 text-sunlight-400" />
                Project Ratings &amp; Feedback
              </h2>
              {project.reviewCount > 0 ? (
                <div className="flex items-center gap-2">
                  <StarRating value={project.averageRating} readOnly size="sm" showValue />
                  <span className="text-xs text-zinc-400">
                    ({project.reviewCount} review{project.reviewCount === 1 ? '' : 's'})
                  </span>
                </div>
              ) : (
                <span className="text-xs text-zinc-400">No ratings yet</span>
              )}
            </div>

            {user && (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-black/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Your Rating
                  </span>
                  <StarRating value={reviewRating} onChange={setReviewRating} size="md" />
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share constructive feedback on this project idea, stack, or collaboration..."
                  className="input-field"
                />
                <div className="flex justify-end">
                  <button type="submit" disabled={submittingReview} className="btn-primary px-4 py-2 text-xs">
                    {submittingReview ? 'Submitting...' : 'Submit Rating & Feedback'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4 space-y-3">
              {(project.reviews || []).length === 0 ? (
                <p className="text-xs text-slate-400">
                  Be the first to rate this project and leave feedback.
                </p>
              ) : (
                project.reviews.map((rev) => {
                  const canDelete =
                    user &&
                    ((rev.user?._id || rev.user) === user._id || user.role === 'admin');
                  return (
                    <div
                      key={rev._id}
                      className="rounded-xl border border-white/10 bg-obsidian-900 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={rev.user?.profileImage}
                            name={rev.user?.name}
                            size="xs"
                          />
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {rev.user?.name || 'Student'}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {rev.user?.college || ''}{' '}
                              {rev.createdAt
                                ? `· ${new Date(rev.createdAt).toLocaleDateString()}`
                                : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StarRating value={rev.rating} readOnly size="xs" />
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev._id)}
                              className="text-zinc-500 transition hover:text-rose-400"
                              title="Delete review"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {rev.comment && (
                        <p className="mt-2.5 text-sm leading-6 text-zinc-300">{rev.comment}</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Applicants (Creator Only) */}
          {isCreator && (
            <div className="card p-6">
              <h2 className="text-base font-bold text-navy-800">
                Project Applicants ({applicants.length})
              </h2>
              {applicants.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No join applications received yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {applicants.map((req) => (
                    <div
                      key={req._id}
                      className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar src={req.sender?.profileImage} name={req.sender?.name} size="sm" />
                        <div>
                          <Link
                            to={`/students/${req.sender?._id}`}
                            className="text-sm font-semibold text-navy-800 hover:text-electric-600"
                          >
                            {req.sender?.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            Applied for <span className="font-medium">{req.roleRequested}</span> ·{' '}
                            {req.sender?.college}
                          </p>
                          {req.message && (
                            <p className="mt-1 text-xs text-slate-600">"{req.message}"</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {req.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleApplicantAction(req._id, 'accept')}
                              className="btn-teal px-3 py-1.5 text-xs"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleApplicantAction(req._id, 'reject')}
                              className="btn-secondary px-3 py-1.5 text-xs text-rose-600"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                            {formatStatusLabel(req.status)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Team & Activity */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-800">
              <Users className="h-4 w-4 text-teal-600" />
              Team Members ({project.members?.length || 1}/{project.teamSize})
            </h2>
            <div className="mt-4 space-y-3">
              {(project.members || []).map((m) => (
                <Link
                  key={m.user?._id || m.user}
                  to={`/students/${m.user?._id || m.user}`}
                  className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-slate-50"
                >
                  <Avatar src={m.user?.profileImage} name={m.user?.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy-800">
                      {m.user?.name || 'Member'}
                    </p>
                    <p className="truncate text-xs text-teal-700 font-medium">{m.role}</p>
                  </div>
                </Link>
              ))}
            </div>

            {project.requiredRoles?.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Target Roles
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.requiredRoles.map((r) => (
                    <span
                      key={r}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-800">
              <Activity className="h-4 w-4 text-electric-600" />
              Recent Activity
            </h2>
            <div className="mt-4 space-y-3">
              {(project.activities || []).slice(0, 8).map((act) => (
                <div key={act._id} className="text-xs text-slate-600">
                  <span className="font-semibold text-navy-800">
                    {act.user?.name || 'Member'}
                  </span>{' '}
                  {act.action}
                  <p className="text-[11px] text-slate-400">
                    {new Date(act.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
