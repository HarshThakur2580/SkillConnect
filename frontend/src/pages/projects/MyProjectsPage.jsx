import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FolderKanban, Plus, Pencil, Trash2, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { formatStatusLabel, getStatusBadgeClass } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function MyProjectsPage() {
  const { user } = useSelector((state) => state.auth);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadMyProjects = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/projects/my');
      setProjects(data.projects || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyProjects();
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete project "${title}"? This will also remove its team and requests.`)) {
      return;
    }
    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      toast.success('Project deleted.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Spinner label="Loading your projects..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-800">My Projects</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage projects you created and track progress on projects you joined.
          </p>
        </div>
        <Link to="/projects/create" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Publish your own project idea or send a join request to an existing team."
          action={
            <div className="flex gap-3">
              <Link to="/projects/create" className="btn-primary">
                Create Project
              </Link>
              <Link to="/projects" className="btn-secondary">
                Explore Projects
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project) => {
            const isCreator = (project.creator?._id || project.creator) === user?._id;
            return (
              <div key={project._id} className="card-hover flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="badge bg-navy-50 text-navy-700">{project.category}</span>
                    {isCreator && (
                      <span className="badge bg-electric-50 text-electric-700">Creator</span>
                    )}
                  </div>
                  <span className={`badge ${getStatusBadgeClass(project.status)}`}>
                    {formatStatusLabel(project.status)}
                  </span>
                </div>

                <Link
                  to={`/projects/${project._id}`}
                  className="mt-3 text-lg font-semibold text-navy-800 hover:text-electric-600"
                >
                  {project.title}
                </Link>
                <p className="mt-1.5 flex-1 text-xs leading-5 text-slate-600 line-clamp-2">
                  {project.description}
                </p>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">Progress</span>
                    <span className="font-semibold text-navy-800">{project.progress || 0}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-electric-600"
                      style={{ width: `${project.progress || 0}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    {project.members?.length || 1}/{project.teamSize} members
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/projects/${project._id}`}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Open Dashboard
                    </Link>
                    {isCreator && (
                      <>
                        <Link
                          to={`/projects/${project._id}/edit`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 hover:text-navy-800"
                          title="Edit project"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(project._id, project.title)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete project"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
