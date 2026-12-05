import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UsersRound, Crown, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import { formatStatusLabel, getStatusBadgeClass } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    api
      .get('/teams')
      .then(({ data }) => setTeams(data.teams || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading your teams..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-800">My Teams</h1>
        <p className="mt-1 text-sm text-slate-600">
          Coordinate roles, responsibilities, progress, and real-time discussions with your teammates.
        </p>
      </div>

      {teams.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No active teams yet"
          description="Create a project or get accepted into a project team to unlock your team workspace."
          action={
            <Link to="/projects" className="btn-primary">
              Explore Projects
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {teams.map((team) => (
            <div key={team._id} className="card-hover flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-navy-800">{team.name}</h2>
                  <p className="text-xs text-slate-500">
                    Project: {team.project?.title || 'Untitled Project'}
                  </p>
                </div>
                <span className={`badge ${getStatusBadgeClass(team.status)}`}>
                  {formatStatusLabel(team.status)}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
                <Crown className="h-3.5 w-3.5 text-amber-500" />
                <span>Leader:</span>
                <span className="font-semibold text-navy-800">{team.leader?.name}</span>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Team Progress</span>
                  <span className="font-semibold text-navy-800">{team.progress || 0}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${team.progress || 0}%` }}
                  />
                </div>
              </div>

              {/* Member avatars */}
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex -space-x-2">
                  {(team.members || []).slice(0, 6).map((member) => (
                    <Avatar
                      key={member._id}
                      src={member.profileImage}
                      name={member.name}
                      size="xs"
                    />
                  ))}
                </div>
                <Link
                  to={`/teams/${team._id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
                >
                  Open Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
