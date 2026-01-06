import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/useAuthStore';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export const LANGUAGE_STORAGE_KEY = '@rozgar_language';

const LANGUAGES = [
    { id: 'en', name: 'English', nativeName: 'English' },
    { id: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
    { id: 'hinglish', name: 'Hinglish', nativeName: 'Hinglish' }, // Popular in India
    { id: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
    { id: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { id: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { id: 'mr', name: 'Marathi', nativeName: 'मराठी' },
    { id: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
];

export const LanguageScreen = ({ navigation }: any) => {
    const { t, i18n } = useTranslation();
    const [selectedLang, setSelectedLang] = useState<string | null>(i18n.language || null);
    const signOut = useAuthStore((state) => state.signOut);

    const handleLogout = async () => {
        await signOut();
    };

    const handleContinue = async () => {
        if (selectedLang) {
            await i18n.changeLanguage(selectedLang);
            await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLang);
            (navigation as any).replace('InventoryOptions');
        }
    };

    const renderItem = ({ item }: { item: typeof LANGUAGES[0] }) => {
        const isSelected = selectedLang === item.id;
        return (
            <TouchableOpacity
                style={[
                    styles.langCard,
                    isSelected && styles.langCardSelected,
                ]}
                onPress={() => setSelectedLang(item.id)}
                activeOpacity={0.7}
            >
                <Text style={[styles.langName, isSelected && styles.langNameSelected]}>
                    {item.nativeName}
                </Text>
                <Text style={[styles.langSub, isSelected && styles.langSubSelected]}>
                    {item.name}
                </Text>
                {isSelected && (
                    <View style={styles.checkCircle}>
                        <View style={styles.checkInner} />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.title}>{t('language.title')}</Text>
                        <Text style={styles.subtitle}>{t('language.subtitle')}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={handleLogout}
                        style={styles.logoutButton}
                    >
                        <MaterialCommunityIcons name="logout" size={24} color={colors.error || '#FF5252'} />
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={LANGUAGES}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
            />

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.button,
                        !selectedLang && styles.buttonDisabled,
                    ]}
                    disabled={!selectedLang}
                    onPress={handleContinue}
                >
                    <Text style={styles.buttonText}>{t('common.continue')}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        padding: 24,
        paddingTop: 40,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    logoutButton: {
        padding: 8,
        backgroundColor: colors.surface,
        borderRadius: 8,
    },
    title: {
        fontSize: typography.sizes.h1,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: typography.sizes.body,
        color: colors.textSecondary,
    },
    listContent: {
        padding: 16,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    langCard: {
        width: '48%',
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 20,
        borderWidth: 2,
        borderColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        aspectRatio: 1.2,
    },
    langCardSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.surfaceHighlight,
    },
    langName: {
        fontSize: typography.sizes.h3,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginBottom: 4,
    },
    langNameSelected: {
        color: colors.primary,
    },
    langSub: {
        fontSize: typography.sizes.caption,
        color: colors.textSecondary,
    },
    langSubSelected: {
        color: colors.textPrimary,
    },
    checkCircle: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
    },
    footer: {
        padding: 24,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    button: {
        backgroundColor: colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonDisabled: {
        backgroundColor: colors.surfaceHighlight,
        opacity: 0.5,
    },
    buttonText: {
        color: colors.textInverse,
        fontSize: typography.sizes.h3,
        fontWeight: typography.weights.bold,
    },
});
