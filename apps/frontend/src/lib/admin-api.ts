"use client";

import { apiClient } from "./api-client";

export type DashboardAnalytics = {
  overview: {
    totalUsers: number;
    totalSubadmins: number;
    activeSubscriptions: number;
    totalPayments: number;
    totalForms: number;
    totalSubmissions: number;
    totalEvents: number;
    totalPosts: number;
  };
  membersByRegion: Array<{ region: string; count: number }>;
  formsByStatus: { active: number; inactive: number; templates: number };
  paymentsByProvider: Array<{ provider: string; count: number; totalAmount: number }>;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, any> | null;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
  };
};

export const adminApi = {
  me: () => apiClient.get('/auth/me'),
  analytics: () => apiClient.get<DashboardAnalytics>('/admin/dashboard/analytics'),
  users: (params?: {
    page?: number;
    limit?: number;
    role?: string;
    isActive?: string;
    search?: string;
  }) => apiClient.get('/admin/users', { params }),
  updateUserStatus: (userId: string, isActive: boolean) =>
    apiClient.put(`/admin/users/${userId}/status`, { isActive }),
  subadmins: () => apiClient.get('/admin/subadmins'),
  createSubadmin: (payload: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    mosqueIds?: string[];
    regionIds?: string[];
    canCollectData?: boolean;
    notes?: string;
  }) => apiClient.post('/admin/subadmins', payload),
  updateSubadmin: (subadminId: string, payload: any) =>
    apiClient.put(`/admin/subadmins/${subadminId}`, payload),
  deleteSubadmin: (subadminId: string) => apiClient.delete(`/admin/subadmins/${subadminId}`),
  auditLogs: (params?: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: string;
    entityType?: string;
  }) => apiClient.get('/admin/audit-logs', { params }),
};



