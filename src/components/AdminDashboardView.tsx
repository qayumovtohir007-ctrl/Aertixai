import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Search, ShieldAlert, X } from 'lucide-react';
import type { AdminUserRecord, ServerAiStatus } from '../types';
import {
  ADMIN_REQUESTS_SEED,
  ADMIN_USERS_SEED,
  PROVIDER_RECORDS_BASE,
  TOOL_DISTRIBUTION_DATA,
  WEEKLY_USAGE_DATA,
} from '../services/demoData';
import { filterAdminUsers } from '../utils/chatLogic';

interface AdminDashboardViewProps {
  serverStatus: ServerAiStatus;
}

type AdminTab = 'overview' | 'users' | 'requests' | 'providers';

export function AdminDashboardView({ serverStatus }: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [requestSearch, setRequestSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);

  const filteredUsers = useMemo(
    () => filterAdminUsers(ADMIN_USERS_SEED, userSearch, roleFilter, statusFilter),
    [userSearch, roleFilter, statusFilter],
  );

  const filteredRequests = useMemo(() => {
    const q = requestSearch.trim().toLowerCase();
    if (!q) return ADMIN_REQUESTS_SEED;
    return ADMIN_REQUESTS_SEED.filter(
      (r) =>
        r.userEmail.toLowerCase().includes(q) ||
        r.tool.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q),
    );
  }, [requestSearch]);

  const providers = PROVIDER_RECORDS_BASE.map((p) => {
    if (p.id === 'prov_gemini') {
      return {
        ...p,
        status: serverStatus.geminiConfigured ? ('Connected' as const) : ('Unconfigured' as const),
      };
    }
    return p;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
            Admin Console · Demo Data
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Platform Operations & Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Illustrative SaaS telemetry prepared for future Django REST + PostgreSQL aggregation.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'users', label: 'Users' },
              { id: 'requests', label: 'AI Requests' },
              { id: 'providers', label: 'Providers' },
            ] as Array<{ id: AdminTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit Demo Data Banner */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-200">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Demo Data Notice:</strong> Metrics, accounts, and request logs below are
          deterministic sample records for client presentation. Provider status reflects live
          server configuration.
        </span>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Weekly AI requests', value: '20,580', delta: '+14.2% vs prior wk' },
              { label: 'Active seats (demo)', value: '590', delta: 'Enterprise & Pro' },
              { label: 'Tokens processed', value: '12.4M', delta: 'Illustrative total' },
              {
                label: 'Live Gemini gateway',
                value: serverStatus.geminiConfigured ? 'Ready' : 'Not Set',
                delta: serverStatus.geminiConfigured ? 'gemini-helium' : 'Demo mode available',
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
              >
                <p className="text-xs text-[var(--text-secondary)]">{kpi.label}</p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-1 text-xs text-[var(--text-tertiary)]">{kpi.delta}</p>
              </div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Request volume (7-day demo trend)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">Daily workspace calls across all tools</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={WEEKLY_USAGE_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="reqFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7865FF" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#7865FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,155,178,0.16)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#151C2E',
                        border: '1px solid rgba(245,246,255,0.12)',
                        borderRadius: '10px',
                        color: '#F5F6FF',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="requests" stroke="#7865FF" strokeWidth={2.5} fill="url(#reqFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Tool share
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">Percentage of demo requests</p>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={TOOL_DISTRIBUTION_DATA}
                      dataKey="share"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {TOOL_DISTRIBUTION_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#151C2E',
                        border: '1px solid rgba(245,246,255,0.12)',
                        borderRadius: '10px',
                        color: '#F5F6FF',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {TOOL_DISTRIBUTION_DATA.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <span className="truncate text-[var(--text-secondary)]">{item.name}</span>
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">{item.share}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Token Bar Chart + Recent Activity */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Active users by day (demo)
              </h2>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WEEKLY_USAGE_DATA} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,155,178,0.16)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#151C2E',
                        border: '1px solid rgba(245,246,255,0.12)',
                        borderRadius: '10px',
                        color: '#F5F6FF',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="activeUsers" fill="#23C8E8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
                <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Recent activity
                </h2>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {ADMIN_REQUESTS_SEED.slice(0, 5).map((req) => (
                  <div key={req.id} className="px-6 py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text-primary)] truncate">{req.tool}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {req.userEmail} · {req.status}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--text-tertiary)] tabular-nums shrink-0">
                      {req.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name, email, or plan..."
                aria-label="Search users"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
            >
              <option value="All">All roles</option>
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                <tr>
                  <th className="py-3 px-5 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Plan</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Requests (30d)</th>
                  <th className="py-3 px-5 font-medium text-right">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className="hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-5">
                      <p className="font-medium text-[var(--text-primary)]">{u.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{u.role}</td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{u.plan}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-medium ${
                          u.status === 'Active'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : u.status === 'Pending'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {u.requests30d.toLocaleString()}
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-[var(--text-tertiary)] tabular-nums">
                      {u.lastActive}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[var(--text-secondary)]">
                      No accounts match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={requestSearch}
              onChange={(e) => setRequestSearch(e.target.value)}
              placeholder="Filter requests by email, tool, or ID..."
              aria-label="Filter AI requests"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
            />
          </div>

          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                <tr>
                  <th className="py-3 px-5 font-medium">Request ID</th>
                  <th className="py-3 px-4 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Tool</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Tokens</th>
                  <th className="py-3 px-5 font-medium text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="py-3 px-5 font-mono text-xs text-[var(--text-secondary)]">{r.id}</td>
                    <td className="py-3 px-4 text-xs text-[var(--text-primary)]">{r.userEmail}</td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{r.tool}</td>
                    <td className="py-3 px-4 text-xs font-medium text-[var(--text-primary)]">{r.status}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{r.tokens.toLocaleString()}</td>
                    <td className="py-3 px-5 text-right font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      {r.latencyMs > 0 ? `${r.latencyMs} ms` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'providers' && (
        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
          {providers.map((prov) => (
            <div key={prov.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {prov.name}
                </h3>
                <p className="font-mono text-xs text-[var(--text-secondary)]">{prov.endpoint}</p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {prov.capability} · {prov.note}
                </p>
              </div>
              <span
                className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                  prov.status === 'Connected'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : prov.status === 'Planned (Django)'
                      ? 'text-[#7865FF] dark:text-[#23C8E8]'
                      : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {prov.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-title"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="user-detail-title" className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {selectedUser.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm border-t border-b border-[var(--border-subtle)] py-4">
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Role</p>
                <p className="font-medium mt-0.5">{selectedUser.role}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Plan</p>
                <p className="font-medium mt-0.5">{selectedUser.plan}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Status</p>
                <p className="font-medium mt-0.5">{selectedUser.status}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Requests (30d)</p>
                <p className="font-mono tabular-nums font-medium mt-0.5">
                  {selectedUser.requests30d.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Joined</p>
                <p className="font-mono text-xs mt-0.5">{selectedUser.joinedAt}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Last active</p>
                <p className="text-xs mt-0.5">{selectedUser.lastActive}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">
              Demo record only. Role changes and account suspension require the future Django admin API.
            </p>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="w-full py-2 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] text-white text-sm font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
