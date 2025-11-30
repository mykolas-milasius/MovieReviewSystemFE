import { User } from '../types/auth.types';

export const canEdit = (user: User | null, resourceUserId?: string): boolean => {
  if (!user) return false;
  
  if (user.roles.includes('Admin')) return true;
  
  return user.id === resourceUserId;
};

export const canDelete = (user: User | null, resourceUserId?: string): boolean => {
  if (!user) return false;
  
  if (user.roles.includes('Admin')) return true;
  
  return user.id === resourceUserId;
};

export const canCreate = (user: User | null): boolean => {
  return !!user;
};