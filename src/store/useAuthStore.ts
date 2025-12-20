import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
    User,
    configureGoogleSignIn,
    signInWithGoogle,
    signOut as authSignOut,
    signInSilently,
} from '../services/authService';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    error: string | null;
    isAuthenticated: boolean;

    // Actions
    initialize: () => Promise<void>;
    signIn: () => Promise<void>;
    signOut: () => Promise<void>;
}

const USER_STORAGE_KEY = '@rozgar_user';

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: true,
    error: null,
    isAuthenticated: false,

    initialize: async () => {
        set({ isLoading: true });
        try {
            configureGoogleSignIn();

            // First load locally stored user
            const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
            let parsedUser: User | null = null;

            if (storedUser) {
                try {
                    parsedUser = JSON.parse(storedUser);
                    set({ user: parsedUser, isAuthenticated: true });
                } catch (e) {
                    console.error('Error parsing stored user:', e);
                    await AsyncStorage.removeItem(USER_STORAGE_KEY);
                }
            }

            // Then try silent sign-in to verify/refresh (if online)
            try {
                const authResponse = await signInSilently();

                if (authResponse?.user) {
                    // Success: Backend verified, update local storage
                    set({ user: authResponse.user, isAuthenticated: true });
                    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authResponse.user));
                } else if (parsedUser) {
                    // Check native session if silent sign-in returns null
                    const hasNativeSession = await GoogleSignin.hasPreviousSignIn();
                    if (!hasNativeSession) {
                        console.log('No native Google session found, logging out');
                        await AsyncStorage.removeItem(USER_STORAGE_KEY);
                        set({ user: null, isAuthenticated: false });
                    }
                }
            } catch (networkError) {
                console.log('Silent sign-in failed (likely offline):', networkError);
            }
        } catch (err) {
            console.error('Error checking auth:', err);
        } finally {
            set({ isLoading: false });
        }
    },

    signIn: async () => {
        set({ isLoading: true, error: null });
        try {
            const authResponse = await signInWithGoogle();
            set({ user: authResponse.user, isAuthenticated: true });
            await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authResponse.user));
        } catch (err: any) {
            const message = err.message || 'Sign-in failed';
            set({ error: message });
            throw err;
        } finally {
            set({ isLoading: false });
        }
    },

    signOut: async () => {
        set({ isLoading: true });
        try {
            await authSignOut();
            await AsyncStorage.removeItem(USER_STORAGE_KEY);
            set({ user: null, isAuthenticated: false });
        } catch (err) {
            console.error('Error signing out:', err);
        } finally {
            set({ isLoading: false });
        }
    },
}));
