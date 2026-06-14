import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { create } from 'zustand';

import { auth } from '../services/firebase/firebase';

type AuthCredentials = {
  email: string;
  password: string;
};

type AuthStore = {
  currentUser: User | null;
  isAuthInitialized: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: AuthCredentials) => Promise<UserCredential>;
  logout: () => Promise<void>;
  register: (credentials: AuthCredentials) => Promise<UserCredential>;
};

export const useAuthStore = create<AuthStore>((set) => {
  const setCurrentUser = (currentUser: User | null): void => {
    set({
      currentUser,
      isAuthInitialized: true,
      isAuthenticated: currentUser !== null,
      isLoading: false,
    });
  };

  onAuthStateChanged(auth, setCurrentUser, () => {
    set({
      currentUser: null,
      isAuthInitialized: true,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  return {
    currentUser: auth.currentUser,
    isAuthInitialized: false,
    isAuthenticated: auth.currentUser !== null,
    isLoading: true,
    login: async ({ email, password }) => {
      set({ isLoading: true });

      try {
        return await signInWithEmailAndPassword(auth, email, password);
      } finally {
        set({ isLoading: false });
      }
    },
    logout: async () => {
      set({ isLoading: true });

      try {
        await signOut(auth);
      } finally {
        set({ isLoading: false });
      }
    },
    register: async ({ email, password }) => {
      set({ isLoading: true });

      try {
        return await createUserWithEmailAndPassword(auth, email, password);
      } finally {
        set({ isLoading: false });
      }
    },
  };
});
