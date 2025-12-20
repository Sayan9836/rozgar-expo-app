import {
    GoogleSignin,
    statusCodes,
    isSuccessResponse,
    isErrorWithCode,
} from '@react-native-google-signin/google-signin';
import { API_BASE_URL, GOOGLE_WEB_CLIENT_ID } from '../config/app';

export interface User {
    id: string;
    email: string;
    displayName: string | null;
    photoUrl: string | null;
    hasShop: boolean;
}

export interface AuthResponse {
    message: string;
    user: User;
}

// Configure Google Sign-In
export const configureGoogleSignIn = () => {
    GoogleSignin.configure({
        webClientId: GOOGLE_WEB_CLIENT_ID,
        offlineAccess: true,
    });
};

/**
 * Sign in with Google and authenticate with backend
 */
export const signInWithGoogle = async (): Promise<AuthResponse> => {
    try {
        // Check if Play Services are available (Android)
        await GoogleSignin.hasPlayServices();

        // Sign in with Google
        const response = await GoogleSignin.signIn();

        if (!isSuccessResponse(response)) {
            throw new Error('Google Sign-In was cancelled or failed');
        }

        const { idToken } = response.data;

        if (!idToken) {
            throw new Error('No ID token received from Google');
        }

        // Send token to backend for verification and user creation
        const url = `${API_BASE_URL}/api/auth/google`;
        console.log('🚀 Sending auth request to:', url);

        const authResponse = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
            },
        });

        if (!authResponse.ok) {
            const error = await authResponse.json();
            throw new Error(error.error || 'Authentication failed');
        }

        return authResponse.json();
    } catch (error) {
        console.error('Google Sign-In Error Detail:', error);
        if (isErrorWithCode(error)) {
            console.error('Google Sign-In Error Code:', error.code, error.message);
            switch (error.code) {
                case statusCodes.SIGN_IN_CANCELLED:
                    throw new Error('Sign-in cancelled');
                case statusCodes.IN_PROGRESS:
                    throw new Error('Sign-in already in progress');
                case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
                    throw new Error('Google Play Services not available');
                default:
                    throw new Error(`Google Sign-In error: ${error.code} - ${error.message}`);
            }
        }
        throw error;
    }
};

/**
 * Sign out from Google
 */
export const signOut = async (): Promise<void> => {
    try {
        await GoogleSignin.signOut();
    } catch (error) {
        console.error('Error signing out:', error);
    }
};

/**
 * Get current user from backend
 */
export const getCurrentUser = async (idToken: string): Promise<User | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
            headers: {
                Authorization: `Bearer ${idToken}`,
            },
        });

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        return data.user;
    } catch {
        return null;
    }
};

/**
 * Check if user is currently signed in with Google
 */
export const isSignedIn = async (): Promise<boolean> => {
    return GoogleSignin.hasPreviousSignIn();
};

/**
 * Try to sign in silently (for returning users)
 */
export const signInSilently = async (): Promise<AuthResponse | null> => {
    try {
        const response = await GoogleSignin.signInSilently();

        // Check if response has data with idToken (success case)
        if (!response || !('data' in response) || !response.data?.idToken) {
            return null;
        }

        const { idToken } = response.data;

        if (!idToken) {
            return null;
        }

        const authResponse = await fetch(`${API_BASE_URL}/api/auth/google`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
            },
        });

        if (!authResponse.ok) {
            return null;
        }

        return authResponse.json();
    } catch {
        return null;
    }
};
