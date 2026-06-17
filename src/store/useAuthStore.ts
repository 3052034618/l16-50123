import { create } from 'zustand';
import type { CurrentUser } from '../types/user';
import { mockCurrentUser, mockUsers, findUserById } from '../data/users';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

interface AuthState {
  currentUser: CurrentUser;
  allUsers: typeof mockUsers;
  actions: {
    setCurrentUser: (user: CurrentUser) => void;
    updateCurrentUser: (data: Partial<CurrentUser>) => void;
    updateSignature: (signatureData: string) => void;
    switchUser: (userId: string) => void;
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: loadFromStorage<CurrentUser>(STORAGE_KEYS.CURRENT_USER, mockCurrentUser),
  allUsers: mockUsers,
  actions: {
    setCurrentUser: (user) => {
      saveToStorage(STORAGE_KEYS.CURRENT_USER, user);
      set({ currentUser: user });
    },
    updateCurrentUser: (data) => {
      set((state) => {
        const updated = { ...state.currentUser, ...data };
        saveToStorage(STORAGE_KEYS.CURRENT_USER, updated);
        return { currentUser: updated };
      });
    },
    updateSignature: (signatureData) => {
      set((state) => {
        const updated = { ...state.currentUser, signatureData };
        saveToStorage(STORAGE_KEYS.CURRENT_USER, updated);
        return { currentUser: updated };
      });
    },
    switchUser: (userId) => {
      const user = findUserById(userId);
      if (user) {
        const currentUser = { ...user, signatureData: undefined } as CurrentUser;
        saveToStorage(STORAGE_KEYS.CURRENT_USER, currentUser);
        set({ currentUser });
      }
    },
  },
}));
