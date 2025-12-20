import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { processPaperList } from '../services/ocrService';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCAN_FRAME_WIDTH = SCREEN_WIDTH * 0.85;
const SCAN_FRAME_HEIGHT = SCAN_FRAME_WIDTH * 1.4; // Aspect ratio for A4-ish list

export const PaperScanScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const [permission, requestPermission] = useCameraPermissions();
    const [photo, setPhoto] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const cameraRef = useRef<CameraView>(null);

    if (!permission) {
        return <View style={styles.container} />;
    }

    if (!permission.granted) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.permissionContainer}>
                    <View style={styles.permissionIconCircle}>
                        <MaterialCommunityIcons name="camera-off" size={48} color={colors.textSecondary} />
                    </View>
                    <Text style={styles.permissionTitle}>{t('paperScan.title')}</Text>
                    <Text style={styles.permissionText}>{t('paperScan.permissionDenied')}</Text>

                    <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
                        <Text style={styles.permissionButtonText}>{t('paperScan.grantPermission')}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonSimple}>
                        <Text style={styles.backButtonText}>{t('common.back')}</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const takePicture = async () => {
        if (cameraRef.current && !isProcessing) {
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    quality: 0.8,
                    skipProcessing: true, // Faster capture
                });
                if (photo) {
                    setPhoto(photo.uri);
                }
            } catch (error) {
                Alert.alert("Error", "Failed to take photo");
            }
        }
    };

    const handleRetake = () => {
        setPhoto(null);
        setIsProcessing(false);
    };

    const handleConfirm = async () => {
        if (!photo) return;

        setIsProcessing(true);
        try {
            const items = await processPaperList(photo);
            console.log("Scanned Items:", items);

            if (items.length === 0) {
                Alert.alert(
                    "No Items Found",
                    "We couldn't find any items in this image. Please make sure:\n\n• The list is clearly visible\n• Each row has: Name | Quantity | Price\n• The handwriting is readable",
                    [
                        { text: "Retake", onPress: handleRetake },
                        { text: "OK" }
                    ]
                );
            } else {
                Alert.alert("Success", `Found ${items.length} items!`);
                // TODO: Navigate to Review Screen with 'items'
            }
        } catch (error: any) {
            // Show the AI's explanation or a generic error
            const message = error.message || "Failed to process image";
            Alert.alert("Cannot Process Image", message, [
                { text: "Retake", onPress: handleRetake },
                { text: "OK" }
            ]);
        } finally {
            setIsProcessing(false);
        }
    };

    if (photo) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.previewContainer}>
                    <Image source={{ uri: photo }} style={styles.previewImage} resizeMode="contain" />

                    {isProcessing ? (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color={colors.primary} />
                            <Text style={styles.loadingText}>{t('paperScan.processing')}</Text>
                        </View>
                    ) : (
                        <View style={styles.previewActions}>
                            <TouchableOpacity onPress={handleRetake} style={styles.retakeButton}>
                                <MaterialCommunityIcons name="refresh" size={24} color="white" />
                                <Text style={styles.retakeText}>{t('paperScan.retake')}</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleConfirm} style={styles.confirmButton}>
                                <Text style={styles.confirmText}>{t('common.continue')}</Text>
                                <MaterialCommunityIcons name="arrow-right" size={24} color={colors.textInverse} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="close" size={28} color="white" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('paperScan.title')}</Text>
                <View style={{ width: 28 }} />
            </View>

            {/* Camera */}
            <View style={styles.cameraContainer}>
                <CameraView style={styles.camera} facing="back" ref={cameraRef} />

                {/* Overlay positioned absolutely on top */}
                <View style={styles.overlayContainer}>
                    {/* Darkened areas outside the frame */}
                    <View style={styles.overlayTop} />
                    <View style={styles.overlayMiddle}>
                        <View style={styles.overlaySide} />

                        {/* The clear scanning frame */}
                        <View style={styles.scanFrame}>
                            <View style={styles.cornerTL} />
                            <View style={styles.cornerTR} />
                            <View style={styles.cornerBL} />
                            <View style={styles.cornerBR} />

                            <View style={styles.guideContainer}>
                                <Text style={styles.guideText}>Name  |  Qty  |  Price</Text>
                                <View style={styles.guideLine} />
                                <View style={styles.guideLine} />
                                <View style={styles.guideLine} />
                            </View>
                        </View>

                        <View style={styles.overlaySide} />
                    </View>
                    <View style={styles.overlayBottom} />
                </View>
            </View>

            {/* Footer Controls */}
            <View style={styles.footer}>
                <TouchableOpacity onPress={takePicture} style={styles.captureButton} activeOpacity={0.7}>
                    <View style={styles.captureOuterRing}>
                        <View style={styles.captureInnerCircle} />
                    </View>
                </TouchableOpacity>
                <Text style={styles.footerHint}>Tap to capture</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black', // Immersive camera feel
    },
    // Permission Styles
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: colors.background,
    },
    permissionIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    permissionTitle: {
        fontSize: typography.sizes.h2,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    permissionText: {
        color: colors.textSecondary,
        fontSize: typography.sizes.body,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    permissionButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 30,
        marginBottom: 16,
    },
    permissionButtonText: {
        color: colors.textInverse,
        fontWeight: 'bold',
        fontSize: typography.sizes.body,
    },
    backButtonSimple: {
        padding: 12,
    },

    // Camera UI
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        position: 'absolute',
        top: 40, // Adjust for status bar
        left: 0,
        right: 0,
        zIndex: 10,
    },
    headerTitle: {
        color: 'white',
        fontSize: typography.sizes.h3,
        fontWeight: '600',
    },
    backButton: {
        padding: 4,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 20,
    },

    cameraContainer: {
        flex: 1,
    },
    camera: {
        flex: 1,
    },

    // Overlay
    overlayContainer: {
        ...StyleSheet.absoluteFillObject,
        flex: 1,
    },
    overlayTop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    overlayMiddle: {
        flexDirection: 'row',
        height: SCAN_FRAME_HEIGHT,
    },
    overlaySide: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    overlayBottom: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },

    scanFrame: {
        width: SCAN_FRAME_WIDTH,
        height: SCAN_FRAME_HEIGHT,
        borderColor: 'transparent',
        position: 'relative',
    },
    cornerTL: { position: 'absolute', top: 0, left: 0, width: 20, height: 20, borderTopWidth: 3, borderLeftWidth: 3, borderColor: colors.primary },
    cornerTR: { position: 'absolute', top: 0, right: 0, width: 20, height: 20, borderTopWidth: 3, borderRightWidth: 3, borderColor: colors.primary },
    cornerBL: { position: 'absolute', bottom: 0, left: 0, width: 20, height: 20, borderBottomWidth: 3, borderLeftWidth: 3, borderColor: colors.primary },
    cornerBR: { position: 'absolute', bottom: 0, right: 0, width: 20, height: 20, borderBottomWidth: 3, borderRightWidth: 3, borderColor: colors.primary },

    guideContainer: {
        flex: 1,
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingVertical: 40,
    },
    guideText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: typography.sizes.h3,
        fontWeight: 'bold',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 4,
        overflow: 'hidden',
    },
    guideLine: {
        width: '90%',
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },

    // Footer
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.8)',
    },
    captureButton: {
        marginBottom: 8,
    },
    captureOuterRing: {
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 4,
        borderColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureInnerCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'white',
    },
    footerHint: {
        color: colors.textSecondary,
        fontSize: typography.sizes.caption,
    },

    // Preview
    previewContainer: {
        flex: 1,
        backgroundColor: 'black',
    },
    previewImage: {
        flex: 1,
    },
    previewActions: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 30,
        paddingBottom: 50,
        backgroundColor: 'rgba(0,0,0,0.7)',
    },
    retakeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
    },
    retakeText: {
        color: 'white',
        fontSize: typography.sizes.body,
        fontWeight: '600',
    },
    confirmButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    confirmText: {
        color: colors.textInverse,
        fontWeight: 'bold',
        fontSize: typography.sizes.body,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: 'white',
        marginTop: 16,
        fontSize: typography.sizes.h3,
    },
    backButtonText: {
        color: colors.primary,
        fontSize: typography.sizes.body,
    },
});
