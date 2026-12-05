import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitPullRequestArrow, Check, X, Ban } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import { formatStatusLabel, getStatusBadgeClass } from '../../utils/constants';
import { useToast } from '../../hooks/useToast';

export default function RequestsPage() {
  const [tab, setTab] = useState('received'); // 'received' | 'sent'
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadRequests = async () => {
    setLoading(true);
    try {
      const [recRes, sentRes] = await Promise.all([
        api.get('/requests/received'),
        api.get('/requests/sent'),
      ]);
      setReceived(recRes.data.requests || []);
      setSent(sentRes.data.requests || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      const { data } = await api.patch(`/requests/${id}/${action}`);
      toast.success(data.message);
      loadRequests();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const activeList = tab === 'received' ? received : sent;
  const pendingReceivedCount = received.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-800">Collaboration Requests</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review incoming join requests & invitations or track the status of requests you sent.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('received')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'received'
              ? 'border-electric-600 text-electric-600'
              : 'border-transparent text-slate-500 hover:text-navy-800'
          }`}
        >
          Received ({received.length})
          {pendingReceivedCount > 0 && (
            <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[11px] text-white">
              {pendingReceivedCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab('sent')}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === 'sent'
              ? 'border-electric-600 text-electric-600'
              : 'border-transparent text-slate-500 hover:text-navy-800'
          }`}
        >
          Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading collaboration requests..." />
      ) : activeList.length === 0 ? (
        <EmptyState
          icon={GitPullRequestArrow}
          title={tab === 'received' ? 'No received requests' : 'No sent requests'}
          description={
            tab === 'received'
              ? 'When students apply to your projects or invite you to a team, they will appear here.'
              : 'Explore projects or discover students to send your first collaboration request.'
          }
          action={
            <Link to="/projects" className="btn-primary">
              Explore Projects
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {activeList.map((req) => {
            const peer = tab === 'received' ? req.sender : req.receiver;
            return (
              <div
                key={req._id}
                className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <Avatar src={peer?.profileImage} name={peer?.name} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/students/${peer?._id}`}
                        className="text-sm font-bold text-navy-800 hover:text-electric-600"
                      >
                        {peer?.name}
                      </Link>
                      <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                        {formatStatusLabel(req.status)}
                      </span>
                      <span className="badge bg-slate-100 text-slate-600">
                        {req.type === 'invite_student' ? 'Team Invitation' : 'Join Request'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Project:{' '}
                      <Link
                        to={`/projects/${req.project?._id}`}
                        className="font-semibold text-electric-600 hover:underline"
                      >
                        {req.project?.title}
                      </Link>{' '}
                      · Role: <span className="font-semibold text-navy-800">{req.roleRequested}</span>
                    </p>
                    {req.message && (
                      <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                        "{req.message}"
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {tab === 'received' && req.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleAction(req._id, 'accept')}
                        className="btn-teal px-3.5 py-2 text-xs"
                      >
                        <Check className="h-4 w-4" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction(req._id, 'reject')}
                        className="btn-secondary px-3.5 py-2 text-xs text-rose-600"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </>
                  )}
                  {tab === 'sent' && req.status === 'pending' && (
                    <button
                      onClick={() => handleAction(req._id, 'cancel')}
                      className="btn-secondary px-3.5 py-2 text-xs text-slate-600"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Cancel Request
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
