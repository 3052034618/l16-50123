export type UserRole = 'business' | 'lawyer' | 'lead' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  department: string;
  avatar: string;
  email: string;
  color: string;
}

export interface CurrentUser extends User {
  signatureData?: string;
}
