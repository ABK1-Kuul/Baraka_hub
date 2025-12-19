"use client";

import type { FieldType, PaginatedResponse } from "@shared/types";
import { apiClient } from "./api-client";

export type FormFieldOption = {
  label: string;
  value: string;
};

export type FormField = {
  id?: string;
  type: FieldType;
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  order?: number;
  validation?: Record<string, any> | null;
  options?: FormFieldOption[] | null;
  conditionalLogic?: Record<string, any> | null;
  metadata?: Record<string, any> | null;
};

export type FormSummary = {
  id: string;
  title: string;
  description?: string | null;
  isActive: boolean;
  isTemplate: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
  metadata?: Record<string, any> | null;
  _count?: {
    fields: number;
    submissions: number;
    assignments: number;
  };
};

export type FormAssignment = {
  id: string;
  userId?: string | null;
  mosqueId?: string | null;
  regionId?: string | null;
  dueDate?: string | null;
  isActive: boolean;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  mosque?: {
    id: string;
    name: string;
  } | null;
};

export type FormDetail = FormSummary & {
  fields: FormField[];
  assignments?: FormAssignment[];
  creator?: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
  };
  submissions?: Array<{
    id: string;
    createdAt: string;
    user?: {
      id: string;
      email: string;
      firstName?: string | null;
      lastName?: string | null;
    };
    status: string;
  }>;
};

type ListParams = {
  page?: number;
  limit?: number;
  isActive?: boolean;
  isTemplate?: boolean;
  createdById?: string;
};

export const formsApi = {
  list: (params?: ListParams) =>
    apiClient.get<PaginatedResponse<FormSummary>>("/forms", { params }),
  getById: (formId: string, includeSubmissions = false) =>
    apiClient.get<FormDetail>(`/forms/${formId}`, {
      params: { includeSubmissions: includeSubmissions ? "true" : "false" },
    }),
  create: (payload: {
    title: string;
    description?: string;
    isTemplate?: boolean;
    metadata?: Record<string, any>;
    fields: FormField[];
  }) => apiClient.post<FormDetail>("/forms", payload),
  update: (
    formId: string,
    payload: {
      title?: string;
      description?: string;
      isActive?: boolean;
      isTemplate?: boolean;
      metadata?: Record<string, any>;
      fields?: FormField[];
    },
  ) => apiClient.put<FormDetail>(`/forms/${formId}`, payload),
  assign: (payload: {
    formId: string;
    userId?: string;
    mosqueId?: string;
    regionId?: string;
    userIds?: string[];
    mosqueIds?: string[];
    dueDate?: string;
    isActive?: boolean;
  }) => apiClient.post("/forms/assign", payload),
  submissions: (
    formId: string,
    params?: { page?: number; limit?: number; userId?: string; status?: string },
  ) => apiClient.get(`/forms/${formId}/submissions`, { params }),
  exportSubmissions: (formId: string) =>
    apiClient.get(`/forms/${formId}/submissions/export`, {
      responseType: "blob",
    }),
  getAssigned: (includeCompleted = false) =>
    apiClient.get("/forms/assigned", {
      params: { includeCompleted: includeCompleted ? "true" : "false" },
    }),
  submit: (payload: {
    formId: string;
    assignmentId?: string;
    data: Record<string, any>;
    isOffline?: boolean;
    metadata?: Record<string, any>;
  }) => apiClient.post("/forms/submit", payload),
};


