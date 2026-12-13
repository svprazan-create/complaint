import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  Users,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import api from '../services/api';

const COLORS = ['#F59E0B', '#38BDF8', '#22C55E', '#EF4444'];

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.data);
      } catch {
        // handled silently
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-slate-400">
          Loading admin analytics...
        </div>
      </DashboardLayout>
    );
  }

  const summary = data?.summary || {};
  const cards = [
    {
      label: 'Total Complaints',
      value: summary.totalComplaints || 0,
      icon: FileText,
      color: 'text-violet-400 bg-violet-500/10',
    },
    {
      label: 'Pending Review',
      value: summary.pending || 0,
      icon: Clock,
      color: 'text-amber-400 bg-amber-500/10',
    },
    {
      label: 'Resolved',
      value: summary.resolved || 0,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/10',
    },
    {
      label: 'Registered Users',
      value: summary.totalUsers || 0,
      icon: Users,
      color: 'text-sky-400 bg-sky-500/10',
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Analytics</h1>
          <p className="text-sm text-slate-400">
            System-wide complaint metrics and user activity
          </p>
        </div>
        <Link
          to="/admin/complaints"
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium"
        >
          Manage Complaints
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-400">{card.label}</span>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-bold">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-semibold mb-4">Status Breakdown</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.statusDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {(data?.statusDistribution || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-semibold mb-4">
            Complaints by Category
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryDistribution || []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="value" fill="#38BDF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
        <h2 className="text-base font-semibold mb-4">Recent Submissions</h2>
        <div className="space-y-3">
          {(data?.recentComplaints || []).map((c) => (
            <Link
              key={c._id}
              to={`/complaints/${c._id}`}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B1020]/70 border border-slate-800/80 hover:border-violet-500/40 transition-all"
            >
              <div className="min-w-0 pr-4">
                <p className="text-sm font-medium truncate">{c.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  By {c.user?.name} • {c.category}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <PriorityBadge priority={c.priority} />
                <StatusBadge status={c.status} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
