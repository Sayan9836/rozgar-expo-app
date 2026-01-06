import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

export const InventoryOptionsScreen = ({ navigation }: any) => {
    const { t } = useTranslation();

    const handleOptionSelect = (option: string) => {
        console.log('Selected Option:', option);
        if (option === 'PaperScan') {
            (navigation as any).navigate('PaperScan');
        } else if (option === 'ManualEntry') {
            // Navigate to Inventory screen for manual entry
            (navigation as any).navigate('Inventory');
        } else if (option === 'Skip') {
            // Skip to Quick Sale with sample products
            (navigation as any).navigate('QuickSale');
        }
        // TODO: Navigate to VoiceAdd flow
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('Language')}
                    style={styles.languageButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialCommunityIcons name="translate" size={22} color={colors.primary} />
                    <Text style={styles.languageButtonText}>{t('common.language')}</Text>
                </TouchableOpacity>
                <Text style={styles.title}>{t('inventoryOptions.title')}</Text>
                <Text style={styles.subtitle}>{t('inventoryOptions.subtitle')}</Text>
            </View>

            <View style={styles.content}>
                {/* Option 1: Paper Scan */}
                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={() => handleOptionSelect('PaperScan')}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconPlaceholder, { backgroundColor: '#E3F2FD' }]}>
                        <MaterialCommunityIcons name="camera-outline" size={32} color="#1976D2" />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>{t('inventoryOptions.paperScan')}</Text>
                        <Text style={styles.optionDesc}>{t('inventoryOptions.paperScanDesc')}</Text>
                    </View>
                </TouchableOpacity>

                {/* Option 2: Voice Add - DISABLED */}
                <View style={[styles.optionCard, styles.optionCardDisabled]}>
                    <View style={[styles.iconPlaceholder, { backgroundColor: '#E8E8E8' }]}>
                        <MaterialCommunityIcons name="microphone-outline" size={32} color="#999" />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={[styles.optionTitle, styles.optionTitleDisabled]}>
                            {t('inventoryOptions.voiceAdd')}
                        </Text>
                        <Text style={styles.optionDescDisabled}>Coming Soon</Text>
                    </View>
                </View>

                {/* Option 3: Manual Entry */}
                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={() => handleOptionSelect('ManualEntry')}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconPlaceholder, { backgroundColor: '#FFF3E0' }]}>
                        <MaterialCommunityIcons name="keyboard-outline" size={32} color="#F57C00" />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>{t('inventoryOptions.manualEntry')}</Text>
                        <Text style={styles.optionDesc}>{t('inventoryOptions.manualEntryDesc')}</Text>
                    </View>
                </TouchableOpacity>

                {/* View Inventory Button */}
                <TouchableOpacity
                    style={styles.viewInventoryButton}
                    onPress={() => navigation.navigate('Inventory')}
                    activeOpacity={0.8}
                >
                    <MaterialCommunityIcons name="package-variant" size={20} color="#FFFFFF" />
                    <Text style={styles.viewInventoryText}>View My Inventory</Text>
                </TouchableOpacity>

                {/* Go to Sale Button */}
                <TouchableOpacity
                    style={styles.goToSaleButton}
                    onPress={() => navigation.navigate('QuickSale')}
                    activeOpacity={0.8}
                >
                    <MaterialCommunityIcons name="cart" size={20} color={colors.primary} />
                    <Text style={styles.goToSaleText}>Already added? Go to Sale →</Text>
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
        paddingTop: 20, // Adjusted padding
    },
    languageButton: {
        marginBottom: 24,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: 10,
        backgroundColor: 'rgba(233, 69, 96, 0.1)',
        borderRadius: 8,
    },
    languageButtonText: {
        fontSize: typography.sizes.caption,
        color: colors.primary,
        fontWeight: typography.weights.medium,
    },
    backButton: {
        marginBottom: 24, // Increased spacing
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    backButtonText: {
        fontSize: typography.sizes.body,
        color: colors.primary,
        fontWeight: typography.weights.medium,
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
    content: {
        padding: 24,
        gap: 16,
    },
    optionCard: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    iconPlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    textContainer: {
        flex: 1,
    },
    optionTitle: {
        fontSize: typography.sizes.h3,
        fontWeight: typography.weights.bold,
        color: colors.textPrimary,
        marginBottom: 4,
    },
    optionDesc: {
        fontSize: typography.sizes.caption,
        color: colors.textSecondary,
    },
    optionCardDisabled: {
        opacity: 0.6,
    },
    optionTitleDisabled: {
        color: colors.textSecondary,
    },
    optionDescDisabled: {
        fontSize: typography.sizes.caption,
        color: '#999',
        fontStyle: 'italic',
    },
    skipButton: {
        marginTop: 16,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        borderStyle: 'dashed',
    },
    skipButtonText: {
        color: colors.textSecondary,
        fontSize: typography.sizes.body,
    },
    viewInventoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
        paddingVertical: 16,
        backgroundColor: colors.primary,
        borderRadius: 12,
        gap: 8,
    },
    viewInventoryText: {
        color: '#FFFFFF',
        fontSize: typography.sizes.body,
        fontWeight: typography.weights.bold,
    },
    goToSaleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: 12,
        gap: 8,
    },
    goToSaleText: {
        color: colors.primary,
        fontSize: typography.sizes.body,
        fontWeight: typography.weights.medium,
    },
});
