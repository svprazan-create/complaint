import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, AlertCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const CATEGORIES = [
  'Technical Issue',
  'Service Issue',
  'Billing Issue',
  'Infrastructure',
  'Other',
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const SubmitComplaintPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technical Issue',
    priority: 'Medium',
    location: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/complaints', formData);
      navigate(`/complaints/${res.data.data.complaint._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit complaint.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Submit a Complaint</h1>
        <p className="text-sm text-slate-400 mb-6">
          Provide clear details so our team can resolve your issue quickly
        </p>

        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-6 shadow-lg">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-rose-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={120}
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Brief summary of the issue"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-slate-700 focus:border-violet-500 focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-slate-700 focus:border-violet-500 focus:outline-none text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-slate-700 focus:border-violet-500 focus:outline-none text-sm"
                >
                  {PRIORITIES.map((pri) => (
                    <option key={pri} value={pri}>
                      {pri}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Location (Optional)
              </label>
              <input
                type="text"
                maxLength={120}
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="Building, floor, or system module"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-slate-700 focus:border-violet-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Detailed Description *
              </label>
              <textarea
                required
                rows={5}
                minLength={10}
                maxLength={2000}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe what happened, when it started, and any relevant details..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B1020] border border-slate-700 focus:border-violet-500 focus:outline-none text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-violet-600/25 transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubmitComplaintPage;
