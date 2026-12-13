import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, User as UserIcon } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ComplaintDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminForm, setAdminForm] = useState({
    status: '',
    priority: '',
    resolutionNotes: '',
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await api.get(`/complaints/${id}`);
        const data = res.data.data.complaint;
        setComplaint(data);
        setAdminForm({
          status: data.status,
          priority: data.priority,
          resolutionNotes: data.resolutionNotes || '',
        });
      } catch {
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id, navigate]);

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await api.patch(`/complaints/${id}/status`, adminForm);
      setComplaint(res.data.data.complaint);
    } catch {
      alert('Failed to update complaint status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-slate-400">
          Loading complaint details...
        </div>
      </DashboardLayout>
    );
  }

  if (!complaint) return null;

  return (
    <DashboardLayout>
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#172033] border border-slate-800 rounded-2xl p-6 shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <h1 className="text-xl font-bold">{complaint.title}</h1>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.status} />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-5 pb-4 border-b border-slate-800">
              <span className="inline-flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5" />
                {complaint.user?.name} ({complaint.user?.email})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {new Date(complaint.createdAt).toLocaleString()}
              </span>
              {complaint.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {complaint.location}
                </span>
              )}
            </div>

            <div className="mb-4">
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Category
              </span>
              <p className="text-sm font-medium mt-0.5">{complaint.category}</p>
            </div>

            <div>
              <span className="text-xs uppercase tracking-wider text-slate-400">
                Description
              </span>
              <p className="text-sm text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">
                {complaint.description}
              </p>
            </div>

            {complaint.resolutionNotes && (
              <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-xs font-semibold uppercase text-emerald-400">
                  Resolution Notes
                </span>
                <p className="text-sm text-slate-200 mt-1">
                  {complaint.resolutionNotes}
                </p>
              </div>
            )}
          </div>

          {/* Status History */}
          <div className="bg-[#172033] border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-base font-semibold mb-4">Status History</h2>
            <div className="space-y-4">
              {(complaint.statusHistory || []).map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-slate-400">
                        {new Date(entry.changedAt).toLocaleString()}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-xs text-slate-300 mt-1">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin Action Panel */}
        {user?.role === 'admin' && (
          <div className="bg-[#172033] border border-slate-800 rounded-2xl p-6 h-fit shadow-lg">
            <h2 className="text-base font-semibold mb-4">
              Admin Management
            </h2>
            <form onSubmit={handleAdminUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Status
                </label>
                <select
                  value={adminForm.status}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, status: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020] border border-slate-700 text-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Priority
                </label>
                <select
                  value={adminForm.priority}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, priority: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020] border border-slate-700 text-sm"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Resolution Notes
                </label>
                <textarea
                  rows={4}
                  value={adminForm.resolutionNotes}
                  onChange={(e) =>
                    setAdminForm({
                      ...adminForm,
                      resolutionNotes: e.target.value,
                    })
                  }
                  placeholder="Add notes about investigation or resolution..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020] border border-slate-700 text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm transition-colors disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update Complaint'}
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ComplaintDetailsPage;
