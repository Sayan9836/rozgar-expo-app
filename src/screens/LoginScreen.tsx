import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export const LoginScreen = () => {
    const { signIn, isLoading, error } = useAuthStore();
    const [localError, setLocalError] = useState<string | null>(null);

    const handleGoogleSignIn = async () => {
        setLocalError(null);
        try {
            await signIn();
        } catch (err: any) {
            setLocalError(err.message || 'Sign-in failed');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Logo/Brand Section */}
                <View style={styles.brandSection}>
                    <View style={styles.logoContainer}>
                        <MaterialCommunityIcons name="store" size={64} color={colors.primary} />
                    </View>
                    <Text style={styles.appName}>Rozgar</Text>
                    <Text style={styles.tagline}>Your Shop, Simplified</Text>
                </View>

                {/* Login Section */}
                <View style={styles.loginSection}>
                    <Text style={styles.welcomeText}>Welcome!</Text>
                    <Text style={styles.instructionText}>
                        Sign in to start tracking your shop's sales
                    </Text>

                    {/* Error Message */}
                    {(error || localError) && (
                        <View style={styles.errorContainer}>
                            <MaterialCommunityIcons name="alert-circle" size={20} color={colors.error} />
                            <Text style={styles.errorText}>{error || localError}</Text>
                        </View>
                    )}

                    {/* Google Sign-In Button */}
                    <TouchableOpacity
                        style={styles.googleButton}
                        onPress={handleGoogleSignIn}
                        disabled={isLoading}
                        activeOpacity={0.8}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={colors.textInverse} />
                        ) : (
                            <>
                                <Image
                                    source={{
                                        uri: 'https://developers.google.com/identity/images/g-logo.png',
                                    }}
                                    style={styles.googleIcon}
                                />
                                <Text style={styles.googleButtonText}>Continue with Google</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        By signing in, you agree to our Terms of Service and Privacy Policy
                    </Text>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'space-between',
    },
    brandSection: {
        alignItems: 'center',
        paddingTop: 60,
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    appName: {
        fontSize: 36,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    tagline: {
        fontSize: typography.sizes.body,
        color: colors.textSecondary,
    },
    loginSection: {
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: typography.sizes.h2,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    instructionText: {
        fontSize: typography.sizes.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: 32,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 16,
        gap: 8,
    },
    errorText: {
        color: colors.error,
        fontSize: typography.sizes.body,
        flex: 1,
    },
    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 12,
        width: '100%',
        gap: 12,
    },
    googleIcon: {
        width: 24,
        height: 24,
    },
    googleButtonText: {
        color: '#1F1F1F',
        fontSize: typography.sizes.body,
        fontWeight: '600',
    },
    footer: {
        paddingBottom: 24,
    },
    footerText: {
        fontSize: typography.sizes.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 18,
    },
});
