import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Users, Send, X, Building2, Filter } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Avatar from '../../components/common/Avatar';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import MatchBadge from '../../components/common/MatchBadge';
import { SKILL_PROFICIENCIES, TEAM_ROLES } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function StudentDiscoveryPage() {
  const { user } = useSelector((state) => state.auth);
  const toast = useToast();

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    skill: '',
    college: '',
    proficiency: '',
    interest: '',
    page: 1,
  });

  // Invite Modal state
  const [inviteTarget, setInviteTarget] = useState(null);
  const [myProjects, setMyProjects] = useState([]);
  const [inviteForm, setInviteForm] = useState({
    projectId: '',
    roleRequested: 'Frontend Developer',
    message: '',
  });
  const [sendingInvite, setSendingInvite] = useState(false);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', { params: filters });
      setStudents(data.users || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load students.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadStudents, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const openInviteModal = async (student) => {
    setInviteTarget(student);
    try {
      const { data } = await api.get('/projects/my');
      const createdByMe = (data.projects || []).filter(
        (p) => (p.creator?._id || p.creator) === user?._id
      );
      setMyProjects(createdByMe);
      setInviteForm({
        projectId: createdByMe[0]?._id || '',
        roleRequested: createdByMe[0]?.requiredRoles?.[0] || 'Frontend Developer',
        message: `Hi ${student.name.split(' ')[0]}, your skills would be a great fit for our project team!`,
      });
    } catch {
      setMyProjects([]);
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.projectId) {
      toast.error('Please select one of your projects first.');
      return;
    }
    setSendingInvite(true);
    try {
      const { data } = await api.post('/requests', {
        projectId: inviteForm.projectId,
        receiverId: inviteTarget._id,
        type: 'invite_student',
        roleRequested: inviteForm.roleRequested,
        message: inviteForm.message,
      });
      toast.success(data.message || 'Invitation sent!');
      setInviteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSendingInvite(false);
    }
  };

  const resetFilters = () =>
    setFilters({ search: '', skill: '', college: '', proficiency: '', interest: '', page: 1 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-800">Discover Students</h1>
        <p className="mt-1 text-sm text-slate-600">
          Find peers with complementary technical skills and invite them to collaborate.
        </p>
      </div>

      {/* Filters */}
      <div className="card p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="input-field pl-9"
            />
          </div>
          <input
            type="text"
            placeholder="Filter by skill (e.g., React)"
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value, page: 1 })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Filter by college"
            value={filters.college}
            onChange={(e) => setFilters({ ...filters, college: e.target.value, page: 1 })}
            className="input-field"
          />
          <select
            value={filters.proficiency}
            onChange={(e) => setFilters({ ...filters, proficiency: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="">All Proficiencies</option>
            {SKILL_PROFICIENCIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Filter by interest"
            value={filters.interest}
            onChange={(e) => setFilters({ ...filters, interest: e.target.value, page: 1 })}
            className="input-field"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            {pagination.total} students found
          </span>
          <button
            onClick={resetFilters}
            className="font-semibold text-electric-600 hover:text-electric-700"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <Spinner label="Searching students..." />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching students found"
          description="Try broadening your skill, college, or proficiency filters."
          action={
            <button onClick={resetFilters} className="btn-secondary">
              Clear Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <div key={student._id} className="card-hover flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={student.profileImage} name={student.name} size="md" />
                    <div className="min-w-0">
                      <Link
                        to={`/students/${student._id}`}
                        className="block truncate text-base font-semibold text-navy-800 hover:text-electric-600"
                      >
                        {student.name}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {student.course} · {student.branch} ({student.year})
                      </p>
                    </div>
                  </div>
                  <MatchBadge percentage={student.matchInfo?.matchPercentage} />
                </div>

                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Building2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{student.college}</span>
                </p>

                <p className="mt-3 flex-1 text-xs leading-5 text-slate-600 line-clamp-2">
                  {student.bio || 'Student developer open to collaborative projects.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(student.skills || []).slice(0, 5).map((s) => (
                    <span
                      key={s.name}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {s.name}
                      <span className="ml-1 text-[10px] text-slate-400">· {s.proficiency[0]}</span>
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                  <Link
                    to={`/students/${student._id}`}
                    className="btn-secondary flex-1 py-2 text-xs"
                  >
                    View Profile
                  </Link>
                  {user && (
                    <button
                      onClick={() => openInviteModal(student)}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Invite
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(p) => setFilters({ ...filters, page: p })}
          />
        </>
      )}

      {/* Invite Modal */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy-800">
                Invite {inviteTarget.name}
              </h3>
              <button
                onClick={() => setInviteTarget(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {myProjects.length === 0 ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-600">
                  You need to create a project before inviting teammates.
                </p>
                <Link to="/projects/create" className="btn-primary w-full">
                  Create a Project
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSendInvite} className="mt-4 space-y-4">
                <div>
                  <label className="label-text">Select Project</label>
                  <select
                    value={inviteForm.projectId}
                    onChange={(e) => setInviteForm({ ...inviteForm, projectId: e.target.value })}
                    className="input-field"
                    required
                  >
                    {myProjects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Proposed Role</label>
                  <select
                    value={inviteForm.roleRequested}
                    onChange={(e) =>
                      setInviteForm({ ...inviteForm, roleRequested: e.target.value })
                    }
                    className="input-field"
                  >
                    {TEAM_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Personal Message</label>
                  <textarea
                    rows={3}
                    value={inviteForm.message}
                    onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setInviteTarget(null)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={sendingInvite} className="btn-primary">
                    {sendingInvite ? 'Sending...' : 'Send Invitation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
