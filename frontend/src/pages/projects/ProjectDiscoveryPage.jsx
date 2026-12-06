import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Compass, Users, Plus, Send, X, CheckCircle2, Star } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import MatchBadge from '../../components/common/MatchBadge';
import Pagination from '../../components/common/Pagination';
import Avatar from '../../components/common/Avatar';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  formatStatusLabel,
  getStatusBadgeClass,
  resolveMediaUrl,
} from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function ProjectDiscoveryPage() {
  const { user } = useSelector((state) => state.auth);
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    skill: searchParams.get('skill') || '',
    category: searchParams.get('category') || '',
    status: searchParams.get('status') || '',
    availablePositions: '',
    sort: searchParams.get('sort') || 'newest',
    page: 1,
  });

  // Join Request Modal
  const [joinTarget, setJoinTarget] = useState(null);
  const [joinForm, setJoinForm] = useState({ roleRequested: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/projects', { params: filters });
      setProjects(data.projects || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadProjects, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const openJoinModal = (project) => {
    setJoinTarget(project);
    setJoinForm({
      roleRequested: project.requiredRoles?.[0] || 'Contributor',
      message: '',
    });
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/requests', {
        projectId: joinTarget._id,
        type: 'join_project',
        roleRequested: joinForm.roleRequested,
        message: joinForm.message,
      });
      toast.success(data.message || 'Join request sent!');
      setJoinTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () =>
    setFilters({
      search: '',
      skill: '',
      category: '',
      status: '',
      availablePositions: '',
      sort: 'newest',
      page: 1,
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">Explore Projects</h1>
          <p className="mt-1 text-sm text-slate-600">
            Discover active student projects ranked by recency or your personalized skill match.
          </p>
        </div>
        {user && (
          <Link to="/projects/create" className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Project
          </Link>
        )}
      </div>

      {/* Search & Filters */}
      <div className="card p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by project title or keyword..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="input-field pl-9"
            />
          </div>

          <input
            type="text"
            placeholder="Skill (e.g. React.js)"
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value, page: 1 })}
            className="input-field"
          />

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="">All Categories</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="">All Statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="newest">Sort: Newest</option>
            <option value="relevance">Sort: Best Skill Match</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={filters.availablePositions === 'true'}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  availablePositions: e.target.checked ? 'true' : '',
                  page: 1,
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
            />
            Only show projects with open positions
          </label>
          <div className="flex items-center gap-4">
            <span>{pagination.total} projects found</span>
            <button
              onClick={resetFilters}
              className="font-semibold text-electric-600 hover:text-electric-700"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>

      {/* Listing */}
      {loading ? (
        <Spinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No projects match your filters"
          description="Try clearing some filters or launch a new project of your own."
          action={
            <button onClick={resetFilters} className="btn-secondary">
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const isCreator = user && (project.creator?._id || project.creator) === user._id;
              const isMember =
                user &&
                project.members?.some((m) => (m.user?._id || m.user) === user._id);
              const spotsLeft = project.availablePositions ?? 0;

              return (
                <div key={project._id} className="card-hover flex flex-col overflow-hidden">
                  {project.projectImage && (
                    <img
                      src={resolveMediaUrl(project.projectImage)}
                      alt={project.title}
                      className="h-36 w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="badge bg-navy-50 text-navy-700">{project.category}</span>
                      <div className="flex items-center gap-1.5">
                        {project.reviewCount > 0 && (
                          <span className="badge bg-sunlight-400/15 text-sunlight-300 ring-1 ring-inset ring-sunlight-400/30">
                            <Star className="h-3 w-3 fill-sunlight-400 text-sunlight-400" />
                            {Number(project.averageRating).toFixed(1)}
                          </span>
                        )}
                        <MatchBadge percentage={project.matchInfo?.matchPercentage} />
                        <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                          {formatStatusLabel(project.status)}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/projects/${project._id}`}
                      className="mt-3 text-lg font-semibold text-navy-800 hover:text-electric-600 line-clamp-1"
                    >
                      {project.title}
                    </Link>

                    <p className="mt-2 flex-1 text-xs leading-5 text-slate-600 line-clamp-3">
                      {project.description}
                    </p>

                    {/* Skills with match indicator */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(project.requiredSkills || []).slice(0, 5).map((skill) => {
                        const matched = project.matchInfo?.matchingSkills?.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                              matched
                                ? 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {matched ? `✓ ${skill}` : skill}
                          </span>
                        );
                      })}
                    </div>

                    {/* Creator & Team size */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar
                          src={project.creator?.profileImage}
                          name={project.creator?.name}
                          size="xs"
                        />
                        <span className="truncate font-medium text-slate-700">
                          {project.creator?.name}
                        </span>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 font-medium">
                        <Users className="h-3.5 w-3.5" />
                        {project.members?.length || 1}/{project.teamSize} ·{' '}
                        <span className={spotsLeft > 0 ? 'text-teal-600' : 'text-slate-400'}>
                          {spotsLeft} open
                        </span>
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2.5">
                      <Link
                        to={`/projects/${project._id}`}
                        className="btn-secondary flex-1 py-2 text-xs"
                      >
                        View Project
                      </Link>
                      {user && !isCreator && !isMember && spotsLeft > 0 && project.status === 'open' && (
                        <button
                          onClick={() => openJoinModal(project)}
                          className="btn-primary flex-1 py-2 text-xs"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Join Request
                        </button>
                      )}
                      {isMember && (
                        <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-teal-50 py-2 text-xs font-semibold text-teal-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Member
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(p) => setFilters({ ...filters, page: p })}
          />
        </>
      )}

      {/* Join Request Modal */}
      {joinTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy-800">Request to Join Project</h3>
              <button
                onClick={() => setJoinTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">{joinTarget.title}</p>

            <form onSubmit={handleJoinSubmit} className="mt-4 space-y-4">
              <div>
                <label className="label-text">Preferred Role</label>
                <select
                  value={joinForm.roleRequested}
                  onChange={(e) => setJoinForm({ ...joinForm, roleRequested: e.target.value })}
                  className="input-field"
                >
                  {(joinTarget.requiredRoles?.length
                    ? joinTarget.requiredRoles
                    : ['Frontend Developer', 'Backend Developer', 'UI/UX Designer', 'Contributor']
                  ).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Why would you be a great fit?</label>
                <textarea
                  rows={3}
                  required
                  value={joinForm.message}
                  onChange={(e) => setJoinForm({ ...joinForm, message: e.target.value })}
                  placeholder="Share your relevant experience, skills, and availability..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setJoinTarget(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
