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
        }
        // TODO: Navigate to other flows
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
                    <Text style={styles.backButtonText}>{t('common.back')}</Text>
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

                {/* Option 2: Voice Add */}
                <TouchableOpacity
                    style={styles.optionCard}
                    onPress={() => handleOptionSelect('VoiceAdd')}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconPlaceholder, { backgroundColor: '#E8F5E9' }]}>
                        <MaterialCommunityIcons name="microphone-outline" size={32} color="#388E3C" />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>{t('inventoryOptions.voiceAdd')}</Text>
                        <Text style={styles.optionDesc}>{t('inventoryOptions.voiceAddDesc')}</Text>
                    </View>
                </TouchableOpacity>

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
});
