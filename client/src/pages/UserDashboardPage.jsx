import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Loader2,
  CheckCircle2,
  PlusCircle,
  Bell,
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

const STATUS_COLORS = ['#F59E0B', '#38BDF8', '#22C55E', '#EF4444'];

const UserDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, notifRes] = await Promise.all([
          api.get('/complaints/stats'),
          api.get('/notifications'),
        ]);
        setStats(statsRes.data.data);
        setNotifications((notifRes.data.data.notifications || []).slice(0, 4));
      } catch {
        // handled silently
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-slate-400">
          Loading dashboard...
        </div>
      </DashboardLayout>
    );
  }

  const summary = stats?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  };

  const cards = [
    {
      label: 'Total Complaints',
      value: summary.total,
      icon: FileText,
      color: 'text-violet-400 bg-violet-500/10',
    },
    {
      label: 'Pending',
      value: summary.pending,
      icon: Clock,
      color: 'text-amber-400 bg-amber-500/10',
    },
    {
      label: 'In Progress',
      value: summary.inProgress,
      icon: Loader2,
      color: 'text-sky-400 bg-sky-500/10',
    },
    {
      label: 'Resolved',
      value: summary.resolved,
      icon: CheckCircle2,
      color: 'text-emerald-400 bg-emerald-500/10',
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-400">
            Overview of your submitted complaints and resolution progress
          </p>
        </div>
        <Link
          to="/submit-complaint"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium shadow-lg shadow-violet-600/20 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          New Complaint
        </Link>
      </div>

      {/* Stat Cards */}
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-semibold mb-4">Status Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.statusDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {(stats?.statusDistribution || []).map((_, index) => (
                    <Cell
                      key={index}
                      fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                    />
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
            Priority Distribution
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.priorityDistribution || []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="value" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Complaints & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Recent Complaints</h2>
            <Link
              to="/my-complaints"
              className="text-xs text-violet-400 hover:underline"
            >
              View all
            </Link>
          </div>
          {stats?.recentComplaints?.length ? (
            <div className="space-y-3">
              {stats.recentComplaints.map((c) => (
                <Link
                  key={c._id}
                  to={`/complaints/${c._id}`}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B1020]/70 border border-slate-800/80 hover:border-violet-500/40 transition-all"
                >
                  <div className="min-w-0 pr-4">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {c.category} •{' '}
                      {new Date(c.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-6 text-center">
              No complaints submitted yet.
            </p>
          )}
        </div>

        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Recent Notifications</h2>
            <Link
              to="/notifications"
              className="text-xs text-violet-400 hover:underline"
            >
              View all
            </Link>
          </div>
          {notifications.length ? (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className="p-3 rounded-xl bg-[#0B1020]/70 border border-slate-800/80"
                >
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <p className="text-xs font-semibold truncate">{n.title}</p>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-6 text-center">
              No notifications yet.
            </p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserDashboardPage;
