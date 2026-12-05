import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Crown,
  Save,
  UserMinus,
  Send,
  MessageSquare,
  FolderKanban,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { getSocket } from '../../services/socket';
import Spinner from '../../components/common/Spinner';
import Avatar from '../../components/common/Avatar';
import { TEAM_ROLES, formatStatusLabel, getStatusBadgeClass } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function TeamDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const toast = useToast();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [memberRoles, setMemberRoles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [teamStatus, setTeamStatus] = useState('active');
  const [saving, setSaving] = useState(false);

  // Real-time chat
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef(null);

  const loadTeam = async () => {
    try {
      const { data } = await api.get(`/teams/${id}`);
      const t = data.team;
      setTeam(t);
      setProgress(t.progress || 0);
      setTeamStatus(t.status || 'active');
      setMessages(t.messages || []);

      const roleMap = (t.members || []).map((m) => {
        const existing = (t.memberRoles || []).find(
          (mr) => (mr.user?._id || mr.user) === m._id
        );
        return {
          user: m._id,
          userObj: m,
          role: existing?.role || (m._id === t.leader?._id ? 'Team Leader' : 'Contributor'),
          responsibilities: existing?.responsibilities || '',
        };
      });
      setMemberRoles(roleMap);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load team workspace.'));
      navigate('/teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [id]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !id) return;
    socket.emit('team:join', id);
    const handleIncoming = ({ teamId, message }) => {
      if (teamId === id) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
      }
    };
    socket.on('team:message', handleIncoming);
    return () => {
      socket.emit('team:leave', id);
      socket.off('team:message', handleIncoming);
    };
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (loading) return <Spinner label="Loading team workspace..." />;
  if (!team) return null;

  const isLeader = user && (team.leader?._id || team.leader) === user._id;

  const handleSaveTeam = async () => {
    setSaving(true);
    try {
      const payload = {
        progress,
        status: teamStatus,
        memberRoles: memberRoles.map(({ user: uid, role, responsibilities }) => ({
          user: uid,
          role,
          responsibilities,
        })),
      };
      const { data } = await api.put(`/teams/${id}`, payload);
      setTeam(data.team);
      toast.success('Team roles and progress saved.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleAssignLeader = async (newLeaderId) => {
    if (!window.confirm('Transfer Team Leader role to this member?')) return;
    try {
      const { data } = await api.put(`/teams/${id}`, { leader: newLeaderId });
      setTeam(data.team);
      toast.success('Team leader updated.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (!window.confirm(`Remove ${memberName} from the team?`)) return;
    try {
      await api.delete(`/teams/${id}/members/${memberId}`);
      toast.success(`${memberName} removed from team.`);
      loadTeam();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    setSendingChat(true);
    try {
      const { data } = await api.post(`/teams/${id}/messages`, { content: chatText });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      setChatText('');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/teams"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Teams
        </Link>
        {team.project && (
          <Link to={`/projects/${team.project._id}`} className="btn-secondary text-xs">
            <FolderKanban className="h-4 w-4" />
            View Project Dashboard
          </Link>
        )}
      </div>

      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-navy-800">{team.name}</h1>
              <span className={`badge ${getStatusBadgeClass(team.status)}`}>
                {formatStatusLabel(team.status)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {team.members?.length || 1} members · Leader:{' '}
              <span className="font-semibold text-navy-800">{team.leader?.name}</span>
            </p>
          </div>
          {isLeader && (
            <button onClick={handleSaveTeam} disabled={saving} className="btn-primary text-xs">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Team Changes'}
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600">Overall Team Progress</span>
              <span className="font-bold text-teal-600">{progress}%</span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            {isLeader && (
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="mt-2 w-full accent-teal-600"
              />
            )}
          </div>
          {isLeader && (
            <div>
              <label className="label-text text-xs">Team Status</label>
              <select
                value={teamStatus}
                onChange={(e) => setTeamStatus(e.target.value)}
                className="input-field py-2 text-xs"
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Members & Role Assignments */}
        <div className="lg:col-span-3 card p-6">
          <h2 className="text-base font-bold text-navy-800">Members & Assigned Roles</h2>
          <p className="mt-1 text-xs text-slate-500">
            {isLeader
              ? 'Assign roles, outline responsibilities, or transfer team leadership.'
              : 'Team roster and assigned responsibilities.'}
          </p>

          <div className="mt-5 space-y-4">
            {memberRoles.map((entry, idx) => {
              const member = entry.userObj;
              const isThisLeader = (team.leader?._id || team.leader) === member._id;

              return (
                <div
                  key={member._id}
                  className="rounded-xl border border-slate-200 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      to={`/students/${member._id}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <Avatar src={member.profileImage} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-navy-800">
                          {member.name}
                          {isThisLeader && (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          )}
                        </p>
                        <p className="truncate text-xs text-slate-500">{member.college}</p>
                      </div>
                    </Link>

                    {isLeader && !isThisLeader && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAssignLeader(member._id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                          title="Make Team Leader"
                        >
                          Make Leader
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member._id, member.name)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Remove from team"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Role
                      </label>
                      {isLeader ? (
                        <select
                          value={entry.role}
                          onChange={(e) => {
                            const next = [...memberRoles];
                            next[idx] = { ...next[idx], role: e.target.value };
                            setMemberRoles(next);
                          }}
                          className="input-field mt-1 py-1.5 text-xs"
                        >
                          {TEAM_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="mt-1 text-xs font-semibold text-teal-700">{entry.role}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Responsibilities
                      </label>
                      {isLeader ? (
                        <input
                          type="text"
                          value={entry.responsibilities}
                          onChange={(e) => {
                            const next = [...memberRoles];
                            next[idx] = { ...next[idx], responsibilities: e.target.value };
                            setMemberRoles(next);
                          }}
                          placeholder="e.g., Auth API & database schema"
                          className="input-field mt-1 py-1.5 text-xs"
                        />
                      ) : (
                        <p className="mt-1 text-xs text-slate-600">
                          {entry.responsibilities || 'Core contributor'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-Time Team Chat (Socket.IO) */}
        <div className="lg:col-span-2 card flex h-[520px] flex-col">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <MessageSquare className="h-4 w-4 text-electric-600" />
            <h2 className="text-sm font-bold text-navy-800">Team Chat</h2>
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-teal-600">
              <span className="h-2 w-2 rounded-full bg-teal-500" />
              Live
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No messages yet. Start the conversation with your team!
              </p>
            ) : (
              messages.map((msg) => {
                const isMine = (msg.sender?._id || msg.sender) === user?._id;
                return (
                  <div
                    key={msg._id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <span className="mb-1 text-[11px] font-medium text-slate-400">
                      {isMine ? 'You' : msg.sender?.name || 'Teammate'}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-5 ${
                        isMine
                          ? 'bg-electric-600 text-white'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="flex gap-2 border-t border-slate-100 p-3"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Write a message..."
              className="input-field flex-1 py-2 text-xs"
            />
            <button type="submit" disabled={sendingChat} className="btn-primary px-3 py-2">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
