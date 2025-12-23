'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { adminApi, DashboardAnalytics, PaginatedResponse, AuditLog } from '@/lib/admin-api';
import { formsApi, FormDetail, FormSummary, FormField as ApiFormField, FormFieldOption } from '@/lib/forms-api';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { FieldType } from '@shared/types';
import type { LucideIcon } from 'lucide-react';
import { OptionBuilder } from '@/components/option-builder';
import { Option } from '@/components/option-builder/types';
import { createOption } from '@/components/option-builder/utils';
import { ResizableContainer } from '@/components/ui/resizable-panel';
import {
  AlignLeft,
  Calendar,
  CheckSquare,
  Copy,
  FileDown,
  GripVertical,
  Hash,
  Image as ImageIcon,
  ListChecks,
  MapPin,
  Pen,
  PlusCircle,
  Radio,
  Repeat,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
type AdminUser = {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: { name: string };
};

type MemberRecord = {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  role?: { name: string };
  subscription?: { tier: string; status: string };
  isActive: boolean;
  createdAt: string;
  _count?: { formSubmissions: number; posts: number };
};

type SubadminRecord = {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  notes?: string;
  isActive: boolean;
  mosques?: Array<{
    id: string;
    name: string;
    region?: { name: string };
    canCollectData?: boolean;
    notes?: string;
  }>;
};

const tabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'members', label: 'Members' },
  { key: 'subadmins', label: 'Subadmins' },
  { key: 'forms', label: 'Forms' },
  { key: 'audit', label: 'Audit Logs' },
] as const;

type TabKey = (typeof tabs)[number]['key'];

const initialSubadminForm = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  phone: '',
  mosqueIds: '',
  notes: '',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [me, setMe] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [members, setMembers] = useState<PaginatedResponse<MemberRecord> | null>(null);
  const [membersLoading, setMembersLoading] = useState(false);
  const [memberFilters, setMemberFilters] = useState({
    search: '',
    role: 'ALL',
    status: 'ALL',
    page: 1,
  });
  const [subadmins, setSubadmins] = useState<SubadminRecord[]>([]);
  const [subadminLoading, setSubadminLoading] = useState(false);
  const [auditLogs, setAuditLogs] = useState<PaginatedResponse<AuditLog> | null>(null);
  const [auditFilters, setAuditFilters] = useState({
    page: 1,
    action: '',
    entityType: '',
  });
  const [auditLoading, setAuditLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [newSubadmin, setNewSubadmin] = useState(initialSubadminForm);
  const [creatingSubadmin, setCreatingSubadmin] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await adminApi.me();
        if (data.role?.name !== 'ADMIN') {
          router.replace('/');
          return;
        }
        setMe(data);
        fetchAnalytics();
        fetchMembers();
        fetchSubadmins();
        fetchAuditLogs();
      } catch (error) {
        router.replace('/login');
      } finally {
        setCheckingAuth(false);
      }
    };

    init();
  }, [router]);

  const fetchAnalytics = async () => {
    try {
      const { data } = await adminApi.analytics();
      setAnalytics(data);
    } catch (error) {
      setFeedback({ type: 'error', message: 'Unable to load dashboard analytics.' });
    }
  };

  const fetchMembers = async (overrides?: Partial<typeof memberFilters>) => {
    const filters = { ...memberFilters, ...(overrides || {}) };
    setMemberFilters(filters);
    setMembersLoading(true);
    try {
      const params: Record<string, any> = {
        page: filters.page,
        limit: 10,
      };
      if (filters.role !== 'ALL') params.role = filters.role;
      if (filters.status !== 'ALL') params.isActive = filters.status === 'ACTIVE' ? 'true' : 'false';
      if (filters.search) params.search = filters.search;
      const { data } = await adminApi.users(params);
      setMembers(data);
    } catch (error) {
      setFeedback({ type: 'error', message: 'Failed to fetch members.' });
    } finally {
      setMembersLoading(false);
    }
  };

  const fetchSubadmins = async () => {
    setSubadminLoading(true);
    try {
      const { data } = await adminApi.subadmins();
      setSubadmins(data);
    } catch (error) {
      setFeedback({ type: 'error', message: 'Failed to load subadmins.' });
    } finally {
      setSubadminLoading(false);
    }
  };

  const fetchAuditLogs = async (overrides?: Partial<typeof auditFilters>) => {
    const filters = { ...auditFilters, ...(overrides || {}) };
    setAuditFilters(filters);
    setAuditLoading(true);
    try {
      const params: Record<string, any> = {
        page: filters.page,
        limit: 10,
      };
      if (filters.action) params.action = filters.action;
      if (filters.entityType) params.entityType = filters.entityType;
      const { data } = await adminApi.auditLogs(params);
      setAuditLogs(data);
    } catch (error) {
      setFeedback({ type: 'error', message: 'Failed to load audit logs.' });
    } finally {
      setAuditLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    setStatusUpdating(userId);
    try {
      await adminApi.updateUserStatus(userId, !currentStatus);
      setFeedback({
        type: 'success',
        message: `User has been ${!currentStatus ? 'activated' : 'suspended'}.`,
      });
      fetchMembers();
    } catch (error) {
      setFeedback({ type: 'error', message: 'Unable to update user status.' });
    } finally {
      setStatusUpdating(null);
    }
  };

  const handleCreateSubadmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSubadmin(true);
    try {
      await adminApi.createSubadmin({
        email: newSubadmin.email,
        password: newSubadmin.password,
        firstName: newSubadmin.firstName || undefined,
        lastName: newSubadmin.lastName || undefined,
        phone: newSubadmin.phone || undefined,
        notes: newSubadmin.notes || undefined,
        mosqueIds: newSubadmin.mosqueIds
          ? newSubadmin.mosqueIds.split(',').map((id) => id.trim()).filter(Boolean)
          : undefined,
      });
      setFeedback({ type: 'success', message: 'Subadmin account created.' });
      setNewSubadmin(initialSubadminForm);
      fetchSubadmins();
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Unable to create subadmin.';
      setFeedback({ type: 'error', message });
    } finally {
      setCreatingSubadmin(false);
    }
  };

  const currentMembers = members?.data ?? [];
  const currentAuditLogs = auditLogs?.data ?? [];

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100">
        <p className="text-lg text-amber-900 font-semibold animate-pulse">Preparing admin console…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-100 py-10">
      <div className="container mx-auto px-4 space-y-8">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-[0.4em] uppercase text-amber-500">Admin Console</p>
          <h1 className="text-3xl md:text-5xl font-extrabold text-amber-900">
            Welcome back{me?.firstName ? `, ${me.firstName}` : ''}!
          </h1>
          <p className="text-sm text-foreground/70 max-w-2xl mx-auto">
            Monitor community health, manage user access, oversee subadmins, and audit platform activity from a single
            interface.
          </p>
          {feedback && (
            <p
              className={cn(
                'text-sm font-medium',
                feedback.type === 'success' ? 'text-emerald-700' : 'text-red-700',
              )}
            >
              {feedback.message}
            </p>
          )}
        </header>

        <div className="flex flex-wrap gap-3 justify-center">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'default' : 'outline'}
              className={cn(
                'rounded-full px-4',
                activeTab === tab.key
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'border-amber-200 text-amber-800 hover:border-amber-400',
              )}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <OverviewSection analytics={analytics} onRefresh={fetchAnalytics} />
        )}

        {activeTab === 'members' && (
          <MembersSection
            members={currentMembers}
            meta={members}
            loading={membersLoading}
            filters={memberFilters}
            onFiltersChange={fetchMembers}
            onToggleStatus={toggleUserStatus}
            statusUpdating={statusUpdating}
          />
        )}

        {activeTab === 'subadmins' && (
          <SubadminSection
            subadmins={subadmins}
            loading={subadminLoading}
            onRefresh={fetchSubadmins}
            formState={newSubadmin}
            onFormChange={setNewSubadmin}
            onSubmit={handleCreateSubadmin}
            submitting={creatingSubadmin}
          />
        )}

        {activeTab === 'forms' && (
          <FormsSection subadmins={subadmins} />
        )}

        {activeTab === 'audit' && (
          <AuditSection
            logs={currentAuditLogs}
            meta={auditLogs}
            loading={auditLoading}
            filters={auditFilters}
            onFiltersChange={fetchAuditLogs}
          />
        )}
      </div>
    </div>
  );
}

function OverviewSection({
  analytics,
  onRefresh,
}: {
  analytics: DashboardAnalytics | null;
  onRefresh: () => void;
}) {
  const overviewCards = useMemo(
    () => [
      { label: 'Members', value: analytics?.overview.totalUsers ?? 0 },
      { label: 'Subadmins', value: analytics?.overview.totalSubadmins ?? 0 },
      { label: 'Active Subscriptions', value: analytics?.overview.activeSubscriptions ?? 0 },
      { label: 'Payments (completed)', value: analytics?.overview.totalPayments ?? 0 },
      { label: 'Published Events', value: analytics?.overview.totalEvents ?? 0 },
      { label: 'Published Stories', value: analytics?.overview.totalPosts ?? 0 },
      { label: 'Forms', value: analytics?.overview.totalForms ?? 0 },
      { label: 'Form Submissions', value: analytics?.overview.totalSubmissions ?? 0 },
    ],
    [analytics],
  );

  return (
    <section className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-amber-900">Platform insights</h2>
          <p className="text-sm text-foreground/70">Snapshot of the entire ecosystem.</p>
        </div>
        <Button variant="outline" onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewCards.map((card) => (
          <Card key={card.label} className="border-amber-100 shadow-sm">
            <CardHeader className="pb-2">
              <p className="text-xs uppercase tracking-wide text-amber-500">{card.label}</p>
              <CardTitle className="text-3xl text-amber-900">{card.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-amber-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-amber-900">Members by Region</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(analytics?.membersByRegion ?? []).map((entry) => (
                <li key={entry.region} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{entry.region}</span>
                  <span className="text-amber-700 font-semibold">{entry.count}</span>
                </li>
              ))}
              {!analytics && <p className="text-sm text-foreground/60">Loading region data…</p>}
            </ul>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-amber-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-amber-900">Forms by Status</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs uppercase tracking-wide text-amber-500">Active</p>
                <p className="text-2xl font-bold text-amber-900">
                  {analytics?.formsByStatus.active ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-foreground/50">Inactive</p>
                <p className="text-2xl font-bold text-foreground/80">
                  {analytics?.formsByStatus.inactive ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-foreground/50">Templates</p>
                <p className="text-2xl font-bold text-foreground/80">
                  {analytics?.formsByStatus.templates ?? '—'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-amber-900">Payments by Provider</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(analytics?.paymentsByProvider ?? []).map((provider) => (
                <div
                  key={provider.provider}
                  className="flex items-center justify-between text-sm border-b border-amber-50 pb-2"
                >
                  <div>
                    <p className="font-semibold text-foreground">{provider.provider}</p>
                    <p className="text-xs text-foreground/60">{provider.count} transactions</p>
                  </div>
                  <p className="text-amber-700 font-semibold">{provider.totalAmount?.toFixed?.(2) ?? provider.totalAmount}</p>
                </div>
              ))}
              {!analytics && <p className="text-sm text-foreground/60">Loading payment data…</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function MembersSection({
  members,
  meta,
  loading,
  filters,
  onFiltersChange,
  onToggleStatus,
  statusUpdating,
}: {
  members: MemberRecord[];
  meta: PaginatedResponse<MemberRecord> | null;
  loading: boolean;
  filters: { search: string; role: string; status: string; page: number };
  onFiltersChange: (next?: Partial<{ search: string; role: string; status: string; page: number }>) => void;
  onToggleStatus: (userId: string, current: boolean) => void;
  statusUpdating: string | null;
}) {
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onFiltersChange({ search: String(formData.get('search') || ''), page: 1 });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-amber-900">Membership Management</h2>
          <p className="text-sm text-foreground/70">
            Search, filter, and control access for every user in the ecosystem.
          </p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            name="search"
            placeholder="Search by name or email"
            defaultValue={filters.search}
            className="w-64"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="w-full md:w-48">
          <p className="text-xs text-foreground/60 mb-1">Role</p>
          <Select
            value={filters.role}
            onValueChange={(value) => onFiltersChange({ role: value, page: 1 })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="USER">Members</SelectItem>
              <SelectItem value="SUBADMIN">Subadmins</SelectItem>
              <SelectItem value="ADMIN">Admins</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full md:w-48">
          <p className="text-xs text-foreground/60 mb-1">Status</p>
          <Select
            value={filters.status}
            onValueChange={(value) => onFiltersChange({ status: value, page: 1 })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-amber-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-amber-50 text-amber-900 uppercase text-xs tracking-wide">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-foreground/60">
                  Loading members…
                </td>
              </tr>
            )}
            {!loading && members.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-foreground/60">
                  No members match this filter.
                </td>
              </tr>
            )}
            {!loading &&
              members.map((member) => (
                <tr key={member.id} className="border-t border-amber-50">
                  <td className="px-4 py-3 font-medium">
                    {member.firstName || member.lastName
                      ? `${member.firstName ?? ''} ${member.lastName ?? ''}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">{member.email}</td>
                  <td className="px-4 py-3">{member.role?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                        member.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
                      )}
                    >
                      {member.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-foreground/70">
                    {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={statusUpdating === member.id}
                      onClick={() => onToggleStatus(member.id, member.isActive)}
                    >
                      {member.isActive ? 'Suspend' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex justify-between items-center text-sm text-foreground/60">
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page === 1}
              onClick={() => onFiltersChange({ page: meta.page - 1 })}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page === meta.totalPages}
              onClick={() => onFiltersChange({ page: meta.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function SubadminSection({
  subadmins,
  loading,
  onRefresh,
  formState,
  onFormChange,
  onSubmit,
  submitting,
}: {
  subadmins: SubadminRecord[];
  loading: boolean;
  onRefresh: () => void;
  formState: typeof initialSubadminForm;
  onFormChange: (next: typeof initialSubadminForm) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-amber-900">Subadmin Network</h2>
          <p className="text-sm text-foreground/70">
            Delegate responsibilities by creating regional subadmins and tracking their coverage.
          </p>
        </div>
        <Button variant="outline" onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-amber-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-amber-900">Active subadmins</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
            {loading && <p className="text-sm text-foreground/60">Loading subadmins…</p>}
            {!loading && subadmins.length === 0 && (
              <p className="text-sm text-foreground/60">No subadmins have been added yet.</p>
            )}
            {!loading &&
              subadmins.map((subadmin) => (
                <div key={subadmin.id} className="border border-amber-50 rounded-lg p-4 space-y-2">
                  <div className="flex flex-wrap gap-2 items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">
                        {subadmin.firstName || subadmin.lastName
                          ? `${subadmin.firstName ?? ''} ${subadmin.lastName ?? ''}`
                          : subadmin.email}
                      </p>
                      <p className="text-xs text-foreground/60">{subadmin.email}</p>
                    </div>
                    <span
                      className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full',
                        subadmin.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
                      )}
                    >
                      {subadmin.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/60">
                    Assigned mosques: {subadmin.mosques?.length ?? 0}
                  </p>
                  {subadmin.mosques && subadmin.mosques.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {subadmin.mosques.map((mosque) => (
                        <span
                          key={mosque.id}
                          className="text-xs bg-amber-50 border border-amber-100 text-amber-800 px-2 py-0.5 rounded-full"
                        >
                          {mosque.name}
                          {mosque.region?.name ? ` (${mosque.region.name})` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="border-amber-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-amber-900">Create subadmin</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={onSubmit}>
              <Input
                placeholder="Email"
                type="email"
                value={formState.email}
                onChange={(e) => onFormChange({ ...formState, email: e.target.value })}
                required
              />
              <Input
                placeholder="Temporary password"
                type="password"
                value={formState.password}
                onChange={(e) => onFormChange({ ...formState, password: e.target.value })}
                required
              />
              <Input
                placeholder="First name"
                value={formState.firstName}
                onChange={(e) => onFormChange({ ...formState, firstName: e.target.value })}
              />
              <Input
                placeholder="Last name"
                value={formState.lastName}
                onChange={(e) => onFormChange({ ...formState, lastName: e.target.value })}
              />
              <Input
                placeholder="Phone"
                value={formState.phone}
                onChange={(e) => onFormChange({ ...formState, phone: e.target.value })}
              />
              <Input
                placeholder="Comma-separated mosque IDs"
                value={formState.mosqueIds}
                onChange={(e) => onFormChange({ ...formState, mosqueIds: e.target.value })}
              />
              <Input
                placeholder="Notes"
                value={formState.notes}
                onChange={(e) => onFormChange({ ...formState, notes: e.target.value })}
              />
              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700"
                disabled={submitting}
              >
                {submitting ? 'Creating…' : 'Create Subadmin'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

type BuilderMeta = {
  title: string;
  description: string;
  isTemplate: boolean;
  isActive: boolean;
  category: string;
  tags: string;
};

type FormFilters = {
  search: string;
  status: 'ALL' | 'ACTIVE' | 'INACTIVE';
  template: 'ALL' | 'TEMPLATE' | 'STANDARD';
  page: number;
};

type AssignmentState = {
  userIds: string[];
  dueDate: string;
  isActive: boolean;
};

type FieldCatalogItem = {
  type: FieldType;
  label: string;
  description: string;
  icon: LucideIcon;
};

type BuilderField = Omit<ApiFormField, 'options'> & {
  clientId: string;
  validation?: Record<string, any> | null;
  options?: Option[] | null;
};

const initialBuilderMeta: BuilderMeta = {
  title: '',
  description: '',
  isTemplate: false,
  isActive: true,
  category: '',
  tags: '',
};

const uniqueId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const fieldTypeLabels: Record<FieldType, string> = {
  TEXT: 'Text input',
  TEXTAREA: 'Paragraph',
  NUMBER: 'Number',
  SELECT: 'Dropdown',
  RADIO: 'Radio group',
  CHECKBOX: 'Checkbox group',
  FILE_UPLOAD: 'File upload',
  IMAGE: 'Image upload',
  SIGNATURE: 'Signature pad',
  DATE: 'Date picker',
  GPS: 'GPS location',
  REPEATABLE_SECTION: 'Repeatable section',
};

const FIELD_LIBRARY: FieldCatalogItem[] = [
  { type: 'TEXT', label: 'Text input', description: 'Single-line text response', icon: Type },
  { type: 'TEXTAREA', label: 'Paragraph', description: 'Multi-line text field', icon: AlignLeft },
  { type: 'NUMBER', label: 'Number', description: 'Numeric responses', icon: Hash },
  { type: 'SELECT', label: 'Dropdown', description: 'Pick one option', icon: ListChecks },
  { type: 'RADIO', label: 'Radio group', description: 'Single choice list', icon: Radio },
  { type: 'CHECKBOX', label: 'Checkbox group', description: 'Select multiple options', icon: CheckSquare },
  { type: 'DATE', label: 'Date picker', description: 'Capture dates', icon: Calendar },
  { type: 'FILE_UPLOAD', label: 'File upload', description: 'Upload files or documents', icon: Upload },
  { type: 'IMAGE', label: 'Image upload', description: 'Allow image attachments', icon: ImageIcon },
  { type: 'SIGNATURE', label: 'Signature pad', description: 'Capture e-signatures', icon: Pen },
  { type: 'GPS', label: 'GPS location', description: 'Latitude/Longitude input', icon: MapPin },
  { type: 'REPEATABLE_SECTION', label: 'Repeatable section', description: 'Collect repeating blocks', icon: Repeat },
];

const requiresOptions = (type: FieldType) => ['SELECT', 'RADIO', 'CHECKBOX'].includes(type);

const createFieldFromType = (type: FieldType): BuilderField => {
  const label = fieldTypeLabels[type];
  const baseName = type.toLowerCase().replace(/[^a-z0-9]/g, '_');
  return {
    clientId: uniqueId(),
    type,
    label,
    name: `${baseName}_${Date.now().toString(36)}`,
    placeholder: ['CHECKBOX', 'RADIO', 'REPEATABLE_SECTION', 'GPS', 'FILE_UPLOAD', 'IMAGE', 'SIGNATURE'].includes(type)
      ? undefined
      : `Enter ${label.toLowerCase()}`,
    required: false,
    validation: {},
    options: requiresOptions(type)
      ? [
        { label: 'Option 1', value: 'option_1' },
        { label: 'Option 2', value: 'option_2' },
      ]
      : undefined,
    metadata: type === 'REPEATABLE_SECTION' ? { repeatLabel: 'Repeat group' } : {},
  };
};

const builderMetaFromForm = (form: FormDetail): BuilderMeta => ({
  title: form.title,
  description: form.description || '',
  isTemplate: form.isTemplate,
  isActive: form.isActive,
  category: (form.metadata as Record<string, any> | undefined)?.category || '',
  tags: Array.isArray((form.metadata as Record<string, any> | undefined)?.tags)
    ? ((form.metadata as Record<string, any>)?.tags as string[]).join(', ')
    : (form.metadata as Record<string, any> | undefined)?.tags || '',
});

const optionsToText = (options?: FormFieldOption[] | null) =>
  (options || [])
    .map((option) => `${option.label}${option.value && option.value !== option.label ? ` | ${option.value}` : ''}`)
    .join('\n');

const parseOptionsFromText = (value: string): FormFieldOption[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, optionValue] = line.split('|').map((part) => part.trim());
      return {
        label,
        value: optionValue || label.toLowerCase().replace(/\s+/g, '_'),
      };
    });

const buildMetadataPayload = (meta: BuilderMeta) => {
  const payload: Record<string, any> = {};
  if (meta.category) payload.category = meta.category;
  if (meta.tags.trim()) {
    payload.tags = meta.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return Object.keys(payload).length ? payload : undefined;
};

const sanitizeFieldsForPayload = (fields: BuilderField[]) =>
  fields.map((field, index) => ({
    type: field.type,
    label: field.label,
    name: field.name,
    placeholder: field.placeholder,
    required: field.required,
    order: index,
    validation: field.validation && Object.keys(field.validation).length ? field.validation : undefined,
    options: field.options && field.options.length ? field.options.map(o => ({ label: o.label, value: o.value })) : undefined,
    metadata: field.metadata && Object.keys(field.metadata).length ? field.metadata : undefined,
  }));

/**
 * Convert FormFieldOption[] to Option[] for OptionBuilder
 */
const convertToOptionBuilderFormat = (options: FormFieldOption[] | Option[]): Option[] => {
  if (!options || !Array.isArray(options)) return [];
  // If already option builder format (has IDs), return as is
  if (options.length > 0 && 'id' in options[0]) {
    return options as Option[];
  }
  // Convert API format to builder format
  return (options as FormFieldOption[]).map((opt) => createOption(opt.label, opt.value));
};

/**
 * Convert Option[] back to FormFieldOption[]
 */
const convertFromOptionBuilderFormat = (options: Option[]): FormFieldOption[] => {
  return options.map((opt) => ({
    label: opt.label,
    value: opt.value,
  }));
};

function FormsSection({ subadmins }: { subadmins: SubadminRecord[] }) {
  const { toast } = useToast();
  const [formsResponse, setFormsResponse] = useState<PaginatedResponse<FormSummary> | null>(null);
  const [formsLoading, setFormsLoading] = useState(false);
  const [filters, setFilters] = useState<FormFilters>({
    search: '',
    status: 'ALL',
    template: 'ALL',
    page: 1,
  });
  const [selectedForm, setSelectedForm] = useState<FormDetail | null>(null);
  const [builderMeta, setBuilderMeta] = useState<BuilderMeta>(initialBuilderMeta);
  const [builderFields, setBuilderFields] = useState<BuilderField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [builderSaving, setBuilderSaving] = useState(false);
  const [builderLoading, setBuilderLoading] = useState(false);
  const [draggingFieldId, setDraggingFieldId] = useState<string | null>(null);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [assignmentTarget, setAssignmentTarget] = useState<{ formId: string; formTitle: string } | null>(null);
  const [assignmentState, setAssignmentState] = useState<AssignmentState>({
    userIds: [],
    dueDate: '',
    isActive: true,
  });
  const [assignmentSubmitting, setAssignmentSubmitting] = useState(false);

  const loadForms = async (overrides?: Partial<FormFilters>) => {
    const nextFilters = { ...filters, ...(overrides || {}) };
    setFilters(nextFilters);
    setFormsLoading(true);
    try {
      const params: Record<string, any> = {
        page: nextFilters.page,
        limit: 10,
      };
      if (nextFilters.status !== 'ALL') {
        params.isActive = nextFilters.status === 'ACTIVE';
      }
      if (nextFilters.template !== 'ALL') {
        params.isTemplate = nextFilters.template === 'TEMPLATE';
      }
      const { data } = await formsApi.list(params);
      setFormsResponse(data);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Unable to load forms',
        description: error?.response?.data?.message || 'Please try again shortly.',
      });
    } finally {
      setFormsLoading(false);
    }
  };

  useEffect(() => {
    loadForms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredForms = useMemo(() => {
    if (!formsResponse) return [];
    const query = filters.search.trim().toLowerCase();
    if (!query) return formsResponse.data;
    return formsResponse.data.filter((form) => {
      const haystack = `${form.title} ${form.description || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [formsResponse, filters.search]);

  const selectedField = selectedFieldId
    ? builderFields.find((field) => field.clientId === selectedFieldId) || null
    : null;

  const resetBuilder = () => {
    setSelectedForm(null);
    setBuilderMeta(initialBuilderMeta);
    setBuilderFields([]);
    setSelectedFieldId(null);
  };

  const handleSelectForm = async (formId: string) => {
    setBuilderLoading(true);
    try {
      const { data } = await formsApi.getById(formId, true);
      setSelectedForm(data);
      setBuilderMeta(builderMetaFromForm(data));
      setBuilderFields(
        (data.fields || []).map((field) => ({
          ...field,
          validation: field.validation || {},
          validation: field.validation || {},
          options: field.options ? convertToOptionBuilderFormat(field.options) : undefined,
          clientId: uniqueId(),
        })),
      );
      setSelectedFieldId(null);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Unable to load form',
        description: error?.response?.data?.message || 'Please try again.',
      });
    } finally {
      setBuilderLoading(false);
    }
  };

  const handleAddField = (type: FieldType) => {
    const newField = createFieldFromType(type);
    setBuilderFields((prev) => [...prev, newField]);
    setSelectedFieldId(newField.clientId);
  };

  const handleFieldChange = (clientId: string, patch: Partial<BuilderField>) => {
    setBuilderFields((prev) =>
      prev.map((field) => (field.clientId === clientId ? { ...field, ...patch } : field)),
    );
  };

  const handleFieldValidationChange = (clientId: string, key: string, value?: string | number) => {
    setBuilderFields((prev) =>
      prev.map((field) => {
        if (field.clientId !== clientId) return field;
        const validation = { ...(field.validation || {}) };
        if (value === undefined || value === '' || value === null) {
          delete validation[key];
        } else {
          validation[key] = value;
        }
        return { ...field, validation };
      }),
    );
  };

  const handleDeleteField = (clientId: string) => {
    setBuilderFields((prev) => prev.filter((field) => field.clientId !== clientId));
    if (selectedFieldId === clientId) {
      setSelectedFieldId(null);
    }
  };

  const handleDuplicateField = (clientId: string) => {
    setBuilderFields((prev) => {
      const index = prev.findIndex((field) => field.clientId === clientId);
      if (index === -1) return prev;
      const field = prev[index];
      const duplicated: BuilderField = {
        ...field,
        clientId: uniqueId(),
        name: `${field.name}_copy`,
        label: `${field.label} (copy)`,
        options: field.options ? field.options.map((option) => ({ ...option, id: uniqueId() })) : field.options,
        validation: field.validation ? { ...field.validation } : field.validation,
      };
      const next = [...prev];
      next.splice(index + 1, 0, duplicated);
      return next;
    });
  };

  const handleFieldDragStart = (event: React.DragEvent<HTMLDivElement>, clientId: string) => {
    setDraggingFieldId(clientId);
    event.dataTransfer.setData('application/x-existing-field', clientId);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleFieldDragOver = (event: React.DragEvent<HTMLDivElement>, targetId: string) => {
    event.preventDefault();
    if (!draggingFieldId || draggingFieldId === targetId) return;
    setBuilderFields((prev) => {
      const currentIndex = prev.findIndex((field) => field.clientId === draggingFieldId);
      const targetIndex = prev.findIndex((field) => field.clientId === targetId);
      if (currentIndex === -1 || targetIndex === -1) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(currentIndex, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });
  };

  const handleCanvasDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/x-field-type') as FieldType;
    if (type) {
      handleAddField(type);
    }
    setDraggingFieldId(null);
  };

  const handlePaletteDragStart = (event: React.DragEvent<HTMLButtonElement>, type: FieldType) => {
    event.dataTransfer.setData('application/x-field-type', type);
    event.dataTransfer.effectAllowed = 'copy';
  };

  const handleSaveForm = async () => {
    if (!builderMeta.title.trim()) {
      toast({ variant: 'destructive', title: 'Form title is required.' });
      return;
    }
    if (builderFields.length === 0) {
      toast({ variant: 'destructive', title: 'Add at least one field before saving.' });
      return;
    }
    const names = builderFields.map((field) => field.name.trim());
    const hasDuplicates = names.some((name, index) => names.indexOf(name) !== index);
    if (hasDuplicates) {
      toast({
        variant: 'destructive',
        title: 'Field names must be unique.',
        description: 'Please adjust duplicate field names before saving.',
      });
      return;
    }
    setBuilderSaving(true);
    try {
      const payload = {
        title: builderMeta.title.trim(),
        description: builderMeta.description.trim() || undefined,
        isTemplate: builderMeta.isTemplate,
        metadata: buildMetadataPayload(builderMeta),
        fields: sanitizeFieldsForPayload(builderFields),
      };
      let savedForm: FormDetail;
      if (selectedForm) {
        const { data } = await formsApi.update(selectedForm.id, {
          ...payload,
          isActive: builderMeta.isActive,
        });
        savedForm = data;
      } else {
        const { data } = await formsApi.create(payload);
        savedForm = data;
      }
      setSelectedForm(savedForm);
      setBuilderMeta(builderMetaFromForm(savedForm));
      loadForms();
      toast({
        title: `Form ${selectedForm ? 'updated' : 'created'} successfully`,
        description: 'You can assign it to collectors whenever you are ready.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Unable to save form',
        description: error?.response?.data?.message || 'Please verify the inputs and try again.',
      });
    } finally {
      setBuilderSaving(false);
    }
  };

  const handleExportSubmissions = async (form: FormSummary) => {
    try {
      const response = await formsApi.exportSubmissions(form.id);
      if (typeof window === 'undefined') return;
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${form.title.replace(/\s+/g, '_')}-submissions.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast({ title: 'Export started', description: 'CSV download should begin momentarily.' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Unable to export submissions',
        description: error?.response?.data?.message || 'Please try again later.',
      });
    }
  };

  const handleExportPDF = async (form: FormSummary) => {
    try {
      toast({ title: 'Generating PDF...' });

      const [detailsRes, submissionsRes] = await Promise.all([
        formsApi.getById(form.id),
        formsApi.submissions(form.id, { limit: 1000 })
      ]);

      const formDetails = detailsRes.data;
      const submissions = (submissionsRes.data as any).data || (Array.isArray(submissionsRes.data) ? submissionsRes.data : []);

      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.text(formDetails.title, 14, 15);

      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 22);
      doc.text(`Total Records: ${submissions.length}`, 14, 27);

      const headers = ['Submission Date', 'Submitted By', ...formDetails.fields.map(f => f.label)];
      const rows = submissions.map((s: any) => {
        const dateStr = s.createdAt ? new Date(s.createdAt).toLocaleString() : '';
        const submitter = s.user ? `${s.user.firstName || ''} ${s.user.lastName || ''} (${s.user.email})`.trim() : 'Anonymous';

        const fieldValues = formDetails.fields.map(f => {
          const val = s.data?.[f.name];
          if (Array.isArray(val)) return val.join(', ');
          if (typeof val === 'boolean') return val ? 'Yes' : 'No';
          if (val === null || val === undefined) return '';
          if (typeof val === 'object') return JSON.stringify(val);
          return String(val);
        });

        return [dateStr, submitter, ...fieldValues];
      });

      autoTable(doc, {
        head: [headers],
        body: rows,
        startY: 35,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [217, 119, 6] },
        alternateRowStyles: { fillColor: [255, 251, 235] },
      });

      doc.save(`${formDetails.title.replace(/\s+/g, '_')}_export.pdf`);
      toast({ title: 'PDF exported successfully' });

    } catch (error: any) {
      console.error('PDF Export Error:', error);
      toast({
        variant: 'destructive',
        title: 'Unable to export PDF',
        description: error?.message || 'Could not generate report.',
      });
    }
  };

  const openAssignmentDialog = (form: FormSummary | FormDetail) => {
    setAssignmentTarget({ formId: form.id, formTitle: form.title });
    setAssignmentState({
      userIds: [],
      dueDate: '',
      isActive: true,
    });
    setAssignmentDialogOpen(true);
  };

  const handleAssignmentToggle = (userId: string, checked: boolean | string) => {
    setAssignmentState((prev) => {
      if (checked === true) {
        if (prev.userIds.includes(userId)) return prev;
        return { ...prev, userIds: [...prev.userIds, userId] };
      }
      return { ...prev, userIds: prev.userIds.filter((id) => id !== userId) };
    });
  };

  const handleAssignmentSubmit = async () => {
    if (!assignmentTarget) return;
    if (assignmentState.userIds.length === 0) {
      toast({ variant: 'destructive', title: 'Select at least one subadmin to assign the form.' });
      return;
    }
    setAssignmentSubmitting(true);
    try {
      await formsApi.assign({
        formId: assignmentTarget.formId,
        userIds: assignmentState.userIds,
        dueDate: assignmentState.dueDate ? new Date(assignmentState.dueDate).toISOString() : undefined,
        isActive: assignmentState.isActive,
      });
      toast({ title: 'Form assigned successfully.' });
      setAssignmentDialogOpen(false);
      loadForms();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Unable to assign form',
        description: error?.response?.data?.message || 'Please retry in a moment.',
      });
    } finally {
      setAssignmentSubmitting(false);
    }
  };

  const handleAssignmentDialogChange = (open: boolean) => {
    setAssignmentDialogOpen(open);
    if (!open) {
      setAssignmentTarget(null);
      setAssignmentState({
        userIds: [],
        dueDate: '',
        isActive: true,
      });
    }
  };

  const assignmentsForSelected = selectedForm?.assignments || [];

  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-amber-900">Forms library</CardTitle>
                <p className="text-sm text-foreground/60">Manage templates, drafts, and published forms.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => loadForms()}>
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Input
                placeholder="Search by title or description"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              />
              <div className="flex flex-col gap-3 lg:flex-row">
                <div className="flex-1">
                  <Label className="text-xs uppercase text-foreground/50">Status</Label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) => loadForms({ status: value as FormFilters['status'], page: 1 })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="INACTIVE">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Label className="text-xs uppercase text-foreground/50">Mode</Label>
                  <Select
                    value={filters.template}
                    onValueChange={(value) => loadForms({ template: value as FormFilters['template'], page: 1 })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All</SelectItem>
                      <SelectItem value="STANDARD">Published</SelectItem>
                      <SelectItem value="TEMPLATE">Templates</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 max-h-[520px] overflow-auto pr-2">
              {formsLoading && <p className="text-sm text-foreground/60">Loading forms…</p>}
              {!formsLoading && filteredForms.length === 0 && (
                <p className="text-sm text-foreground/60">No forms match this filter.</p>
              )}
              {!formsLoading &&
                filteredForms.map((form) => (
                  <div
                    key={form.id}
                    className={cn(
                      'rounded-lg border p-4 text-sm transition hover:border-amber-400',
                      selectedForm?.id === form.id ? 'border-amber-500 bg-amber-50/60' : 'border-amber-100 bg-white',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{form.title}</p>
                        <p className="text-xs text-foreground/60 line-clamp-2">
                          {form.description || 'No description added yet.'}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={form.isActive ? 'secondary' : 'destructive'}>
                          {form.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {form.isTemplate && <Badge variant="outline">Template</Badge>}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-foreground/60">
                      <span>{form._count?.fields ?? 0} fields</span>
                      <span>{form._count?.submissions ?? 0} submissions</span>
                      <span>{form._count?.assignments ?? 0} assignments</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleSelectForm(form.id)}>
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openAssignmentDialog(form)}>
                        Assign
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <FileDown className="mr-1 h-4 w-4" />
                            Export
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleExportSubmissions(form)}>
                            Export as CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExportPDF(form)}>
                            Export as PDF
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
            </div>

            {formsResponse && formsResponse.totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-foreground/60">
                <span>
                  Page {formsResponse.page} of {formsResponse.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={formsResponse.page === 1}
                    onClick={() => loadForms({ page: formsResponse.page - 1 })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={formsResponse.page === formsResponse.totalPages}
                    onClick={() => loadForms({ page: formsResponse.page + 1 })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <CardTitle className="text-amber-900">Form builder</CardTitle>
                <p className="text-sm text-foreground/60">Drag fields, adjust settings, and preview instantly.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={resetBuilder}>
                  <PlusCircle className="mr-1 h-4 w-4" />
                  New form
                </Button>
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700"
                  onClick={handleSaveForm}
                  disabled={builderSaving}
                >
                  {builderSaving ? 'Saving…' : selectedForm ? 'Update form' : 'Create form'}
                </Button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="form-title">Title</Label>
                <Input
                  id="form-title"
                  placeholder="Community census form"
                  value={builderMeta.title}
                  onChange={(e) => setBuilderMeta((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="form-category">Category</Label>
                <Input
                  id="form-category"
                  placeholder="e.g. Mosque data"
                  value={builderMeta.category}
                  onChange={(e) => setBuilderMeta((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="form-description">Description</Label>
                <Textarea
                  id="form-description"
                  rows={2}
                  placeholder="Provide context for your data collectors…"
                  value={builderMeta.description}
                  onChange={(e) => setBuilderMeta((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="form-tags">Tags</Label>
                <Input
                  id="form-tags"
                  placeholder="finance, mosque, youth"
                  value={builderMeta.tags}
                  onChange={(e) => setBuilderMeta((prev) => ({ ...prev, tags: e.target.value }))}
                />
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id="form-active"
                    checked={builderMeta.isActive}
                    onCheckedChange={(checked) => setBuilderMeta((prev) => ({ ...prev, isActive: checked === true }))}
                    disabled={!selectedForm}
                  />
                  <Label htmlFor="form-active">Active</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="form-template"
                    checked={builderMeta.isTemplate}
                    onCheckedChange={(checked) =>
                      setBuilderMeta((prev) => ({ ...prev, isTemplate: checked === true }))
                    }
                  />
                  <Label htmlFor="form-template">Template</Label>
                </div>
              </div>
            </div>
            {builderLoading && (
              <div className="rounded-lg border border-amber-100 bg-amber-50/80 px-4 py-2 text-sm text-amber-900">
                Loading form details…
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-6 overflow-hidden">
            <ResizableContainer
              leftDefaultWidth={220}
              leftMinWidth={180}
              leftMaxWidth={350}
              rightDefaultWidth={300}
              rightMinWidth={250}
              rightMaxWidth={450}
              leftPanel={
                <div className="h-full">
                  <p className="mb-3 text-sm font-semibold text-amber-900">Field library</p>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                    {FIELD_LIBRARY.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        className="w-full rounded-lg border border-amber-100 bg-white px-3 py-2 text-left text-sm transition hover:border-amber-400"
                        onClick={() => handleAddField(item.type)}
                        draggable
                        onDragStart={(event) => handlePaletteDragStart(event, item.type)}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="h-4 w-4 text-amber-600" />
                          <div>
                            <p className="font-medium text-foreground">{item.label}</p>
                            <p className="text-xs text-foreground/60">{item.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              }
              centerPanel={
                <div
                  className={cn(
                    'min-h-[360px] space-y-3 rounded-xl border border-dashed border-amber-200 bg-white p-4',
                    draggingFieldId && 'border-amber-400',
                  )}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleCanvasDrop}
                >
                  {builderFields.length === 0 && (
                    <div className="flex h-full items-center justify-center text-sm text-foreground/60">
                      Drag fields here or tap any field to add it to the canvas.
                    </div>
                  )}
                  {builderFields.map((field, index) => (
                    <div
                      key={field.clientId}
                      draggable
                      onDragStart={(event) => handleFieldDragStart(event, field.clientId)}
                      onDragOver={(event) => handleFieldDragOver(event, field.clientId)}
                      onDragEnd={() => setDraggingFieldId(null)}
                      onClick={() => setSelectedFieldId(field.clientId)}
                      className={cn(
                        'flex items-center justify-between rounded-lg border px-3 py-2 text-sm shadow-sm transition hover:border-amber-400',
                        selectedFieldId === field.clientId
                          ? 'border-amber-500 bg-amber-50 cursor-grabbing'
                          : 'border-amber-100 bg-white cursor-grab',
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <GripVertical className="h-4 w-4 text-amber-400" />
                        <div>
                          <p className="font-semibold text-foreground">{field.label}</p>
                          <p className="text-xs text-foreground/60">
                            {index + 1}. {fieldTypeLabels[field.type]} • {field.required ? 'Required' : 'Optional'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDuplicateField(field.clientId);
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDeleteField(field.clientId);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              }
              rightPanel={
                <div className="h-full rounded-xl border border-amber-100 bg-white p-4 overflow-y-auto max-h-[600px]">
                  <p className="mb-3 text-sm font-semibold text-amber-900">Field settings</p>
                  {!selectedField ? (
                    <p className="text-sm text-foreground/60">Select a field to edit its configuration.</p>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="field-label">Label</Label>
                        <Input
                          id="field-label"
                          value={selectedField.label}
                          onChange={(e) => handleFieldChange(selectedField.clientId, { label: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="field-name">Data key</Label>
                        <Input
                          id="field-name"
                          value={selectedField.name}
                          onChange={(e) => handleFieldChange(selectedField.clientId, { name: e.target.value })}
                        />
                      </div>
                      {!['CHECKBOX', 'RADIO', 'REPEATABLE_SECTION', 'GPS', 'FILE_UPLOAD', 'IMAGE', 'SIGNATURE'].includes(
                        selectedField.type,
                      ) && (
                          <div className="space-y-1.5">
                            <Label htmlFor="field-placeholder">Placeholder</Label>
                            <Input
                              id="field-placeholder"
                              value={selectedField.placeholder || ''}
                              onChange={(e) => handleFieldChange(selectedField.clientId, { placeholder: e.target.value })}
                            />
                          </div>
                        )}
                      <div className="flex items-center gap-2">
                        <Switch
                          id="field-required"
                          checked={selectedField.required}
                          onCheckedChange={(checked) =>
                            handleFieldChange(selectedField.clientId, { required: checked === true })
                          }
                        />
                        <Label htmlFor="field-required">Required field</Label>
                      </div>
                      {requiresOptions(selectedField.type) && (
                        <div className="space-y-1.5">
                          <OptionBuilder
                            fieldType={selectedField.type as 'SELECT' | 'RADIO' | 'CHECKBOX'}
                            options={convertToOptionBuilderFormat(selectedField.options || [])}
                            onChange={(newOptions) => {
                              handleFieldChange(selectedField.clientId, {
                                options: newOptions,
                              });
                            }}
                            minOptions={1}
                            maxOptions={50}
                          />
                        </div>
                      )}
                      {selectedField.type === 'NUMBER' && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1.5">
                            <Label htmlFor="field-min">Min</Label>
                            <Input
                              id="field-min"
                              type="number"
                              value={(selectedField.validation as any)?.min ?? ''}
                              onChange={(e) =>
                                handleFieldValidationChange(
                                  selectedField.clientId,
                                  'min',
                                  e.target.value ? Number(e.target.value) : undefined,
                                )
                              }
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="field-max">Max</Label>
                            <Input
                              id="field-max"
                              type="number"
                              value={(selectedField.validation as any)?.max ?? ''}
                              onChange={(e) =>
                                handleFieldValidationChange(
                                  selectedField.clientId,
                                  'max',
                                  e.target.value ? Number(e.target.value) : undefined,
                                )
                              }
                            />
                          </div>
                        </div>
                      )}
                      {['TEXT', 'TEXTAREA'].includes(selectedField.type) && (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1.5">
                            <Label htmlFor="field-minlen">Min length</Label>
                            <Input
                              id="field-minlen"
                              type="number"
                              value={(selectedField.validation as any)?.minLength ?? ''}
                              onChange={(e) =>
                                handleFieldValidationChange(
                                  selectedField.clientId,
                                  'minLength',
                                  e.target.value ? Number(e.target.value) : undefined,
                                )
                              }
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="field-maxlen">Max length</Label>
                            <Input
                              id="field-maxlen"
                              type="number"
                              value={(selectedField.validation as any)?.maxLength ?? ''}
                              onChange={(e) =>
                                handleFieldValidationChange(
                                  selectedField.clientId,
                                  'maxLength',
                                  e.target.value ? Number(e.target.value) : undefined,
                                )
                              }
                            />
                          </div>
                        </div>
                      )}
                      {selectedField.type === 'REPEATABLE_SECTION' && (
                        <div className="space-y-1.5">
                          <Label htmlFor="repeat-label">Repeat label</Label>
                          <Input
                            id="repeat-label"
                            value={(selectedField.metadata as any)?.repeatLabel || ''}
                            onChange={(e) =>
                              handleFieldChange(selectedField.clientId, {
                                metadata: { ...(selectedField.metadata || {}), repeatLabel: e.target.value },
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              }
            />
          </CardContent>
          <Separator />
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-amber-900">Live preview</h4>
              <p className="text-xs text-foreground/60">Submit is disabled in preview mode.</p>
            </div>
            <FormRenderer fields={builderFields} />
            {assignmentsForSelected.length > 0 && (
              <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-4">
                <p className="text-sm font-semibold text-amber-900">Recent assignments</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {assignmentsForSelected.map((assignment) => (
                    <Badge key={assignment.id} variant="outline" className="bg-white/50">
                      {(assignment.user?.firstName || assignment.user?.lastName) &&
                        (assignment.user?.firstName || assignment.user?.lastName)
                        ? `${assignment.user?.firstName ?? ''} ${assignment.user?.lastName ?? ''}`.trim()
                        : assignment.user?.email ||
                        assignment.mosque?.name ||
                        (assignment.regionId ? `Region ${assignment.regionId}` : 'Assignment')}
                      {assignment.dueDate ? ` · due ${new Date(assignment.dueDate).toLocaleDateString()}` : ''}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Dialog open={assignmentDialogOpen} onOpenChange={handleAssignmentDialogChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Assign form</DialogTitle>
            <DialogDescription>
              Select the subadmins or data collectors who should receive{' '}
              <span className="font-semibold text-foreground">{assignmentTarget?.formTitle}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Due date (optional)</Label>
                <Input
                  type="date"
                  value={assignmentState.dueDate}
                  onChange={(e) => setAssignmentState((prev) => ({ ...prev, dueDate: e.target.value }))}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="assignment-active"
                  checked={assignmentState.isActive}
                  onCheckedChange={(checked) =>
                    setAssignmentState((prev) => ({ ...prev, isActive: checked === true }))
                  }
                />
                <Label htmlFor="assignment-active">Active assignment</Label>
              </div>
            </div>
            <div className="rounded-lg border border-amber-100 bg-amber-50/40 p-4">
              <p className="text-sm font-semibold text-amber-900">
                Subadmins ({assignmentState.userIds.length} selected)
              </p>
              <div className="mt-3 flex max-h-64 flex-col gap-2 overflow-auto pr-2">
                {subadmins.length === 0 && (
                  <p className="text-sm text-foreground/60">No subadmins available yet. Create one first.</p>
                )}
                {subadmins.map((subadmin) => (
                  <label
                    key={subadmin.id}
                    className="flex items-center justify-between rounded-md border border-amber-100 bg-white px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {subadmin.firstName || subadmin.lastName
                          ? `${subadmin.firstName ?? ''} ${subadmin.lastName ?? ''}`.trim()
                          : subadmin.email}
                      </p>
                      <p className="text-xs text-foreground/60">{subadmin.email}</p>
                    </div>
                    <Checkbox
                      checked={assignmentState.userIds.includes(subadmin.id)}
                      onCheckedChange={(checked) => handleAssignmentToggle(subadmin.id, checked)}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignmentDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700"
              onClick={handleAssignmentSubmit}
              disabled={assignmentSubmitting}
            >
              {assignmentSubmitting ? 'Assigning…' : 'Assign form'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section >
  );
}

function FormRenderer({ fields }: { fields: BuilderField[] }) {
  if (fields.length === 0) {
    return <p className="text-sm text-foreground/60">Add fields to visualize the collector experience.</p>;
  }

  const baseInputClasses =
    'w-full rounded-md border border-amber-100 bg-white px-3 py-2 text-sm text-foreground/80 focus:outline-none focus:ring-2 focus:ring-amber-200';

  return (
    <form className="space-y-4">
      {fields.map((field) => (
        <div key={field.clientId} className="space-y-1.5">
          <Label className="text-sm font-medium text-foreground">
            {field.label}
            {field.required && <span className="ml-1 text-red-600">*</span>}
          </Label>
          {(() => {
            switch (field.type) {
              case 'TEXT':
                return <input type="text" disabled placeholder={field.placeholder} className={baseInputClasses} />;
              case 'TEXTAREA':
                return (
                  <textarea
                    disabled
                    rows={3}
                    placeholder={field.placeholder}
                    className={`${baseInputClasses} resize-none`}
                  />
                );
              case 'NUMBER':
                return <input type="number" disabled placeholder="0" className={baseInputClasses} />;
              case 'DATE':
                return <input type="date" disabled className={baseInputClasses} />;
              case 'SELECT':
                return (
                  <select disabled className={baseInputClasses}>
                    <option>Select an option</option>
                    {(field.options || []).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                );
              case 'RADIO':
                return (
                  <div className="space-y-2">
                    {(field.options || []).map((option) => (
                      <label key={option.value} className="flex items-center gap-2 text-sm text-foreground/70">
                        <input type="radio" disabled />
                        {option.label}
                      </label>
                    ))}
                    {(!field.options || field.options.length === 0) && (
                      <p className="text-xs text-foreground/50">Add options to preview this field.</p>
                    )}
                  </div>
                );
              case 'CHECKBOX':
                return (
                  <div className="space-y-2">
                    {(field.options || []).map((option) => (
                      <label key={option.value} className="flex items-center gap-2 text-sm text-foreground/70">
                        <input type="checkbox" disabled />
                        {option.label}
                      </label>
                    ))}
                    {(!field.options || field.options.length === 0) && (
                      <p className="text-xs text-foreground/50">Add options to preview this field.</p>
                    )}
                  </div>
                );
              case 'FILE_UPLOAD':
                return (
                  <div className="rounded-md border border-dashed border-amber-200 bg-white px-3 py-4 text-center text-sm text-foreground/60">
                    File upload input (preview)
                  </div>
                );
              case 'IMAGE':
                return (
                  <div className="rounded-md border border-dashed border-amber-200 bg-white px-3 py-4 text-center text-sm text-foreground/60">
                    Image upload input (preview)
                  </div>
                );
              case 'SIGNATURE':
                return (
                  <div className="rounded-md border border-dashed border-amber-200 bg-white px-3 py-6 text-center text-sm text-foreground/60">
                    Signature pad placeholder
                  </div>
                );
              case 'GPS':
                return (
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" disabled placeholder="Latitude" className={baseInputClasses} />
                    <input type="text" disabled placeholder="Longitude" className={baseInputClasses} />
                  </div>
                );
              case 'REPEATABLE_SECTION':
                return (
                  <div className="rounded-md border border-dashed border-amber-200 bg-white px-3 py-4 text-sm text-foreground/60">
                    Repeatable section placeholder — collectors will be able to duplicate this block.
                  </div>
                );
              default:
                return <input type="text" disabled className={baseInputClasses} />;
            }
          })()}
        </div>
      ))}
      <Button type="button" disabled className="bg-amber-300 text-amber-800 hover:bg-amber-300">
        Submit (preview only)
      </Button>
    </form>
  );
}

function AuditSection({
  logs,
  meta,
  loading,
  filters,
  onFiltersChange,
}: {
  logs: AuditLog[];
  meta: PaginatedResponse<AuditLog> | null;
  loading: boolean;
  filters: { page: number; action: string; entityType: string };
  onFiltersChange: (next?: Partial<{ page: number; action: string; entityType: string }>) => void;
}) {
  const handleFilterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onFiltersChange({
      action: String(data.get('action') || ''),
      entityType: String(data.get('entityType') || ''),
      page: 1,
    });
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-amber-900">Audit trail</h2>
        <p className="text-sm text-foreground/70">Every sensitive action is logged for transparency.</p>
      </div>

      <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          name="action"
          placeholder="Filter by action"
          defaultValue={filters.action}
        />
        <Input
          name="entityType"
          placeholder="Filter by entity type"
          defaultValue={filters.entityType}
        />
        <Button type="submit" variant="outline">
          Apply Filters
        </Button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-amber-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-amber-50 text-amber-900 uppercase text-xs tracking-wide">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-foreground/60">
                  Fetching logs…
                </td>
              </tr>
            )}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-foreground/60">
                  No audit entries found for this filter.
                </td>
              </tr>
            )}
            {!loading &&
              logs.map((log) => (
                <tr key={log.id} className="border-t border-amber-50">
                  <td className="px-4 py-3 font-medium text-foreground">{log.action}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{log.entityType}</p>
                    <p className="text-xs text-foreground/60">{log.entityId}</p>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {log.user
                      ? `${log.user.firstName ?? ''} ${log.user.lastName ?? ''} (${log.user.email})`
                      : 'System'}
                  </td>
                  <td className="px-4 py-3 text-xs text-foreground/60">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="flex justify-between items-center text-sm text-foreground/60">
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page === 1}
              onClick={() => onFiltersChange({ page: meta.page - 1 })}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page === meta.totalPages}
              onClick={() => onFiltersChange({ page: meta.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}


