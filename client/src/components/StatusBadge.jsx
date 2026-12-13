const statusStyles = {
  Pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'In Progress': 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

const priorityStyles = {
  Low: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  Medium: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  High: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Critical: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
      statusStyles[status] || statusStyles.Pending
    }`}
  >
    {status}
  </span>
);

export const PriorityBadge = ({ priority }) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
      priorityStyles[priority] || priorityStyles.Medium
    }`}
  >
    {priority}
  </span>
);
