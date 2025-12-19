// User types
export type UserRole = 'ADMIN' | 'SUBADMIN' | 'USER';

export type SubscriptionTier = 'FREE' | 'STANDARD' | 'PREMIUM' | 'LIFETIME';

export type PaymentProvider = 'TELEBIRR' | 'CBE_CAPPA' | 'STRIPE';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'CANCELLED';

// Form types
export type FieldType =
  | 'TEXT'
  | 'TEXTAREA'
  | 'NUMBER'
  | 'SELECT'
  | 'RADIO'
  | 'CHECKBOX'
  | 'FILE_UPLOAD'
  | 'IMAGE'
  | 'SIGNATURE'
  | 'DATE'
  | 'GPS'
  | 'REPEATABLE_SECTION';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

