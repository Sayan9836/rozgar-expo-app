import React, { useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Dimensions,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProducts, Product } from '../hooks/useInventory';
import { useTodaySales, useLogSale } from '../hooks/useSales';
import { useSaleBuilderStore, SaleItem } from '../store/useSaleBuilderStore';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;
const GRID_PADDING = 10;
const GRID_GAP = 8;
const ITEM_WIDTH = (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP) / 2;
// Calculate item height to fit 4 rows in visible area
const AVAILABLE_HEIGHT = SCREEN_HEIGHT - 220; // Presets + bottom button + safe areas
const ITEM_HEIGHT = (AVAILABLE_HEIGHT - GRID_GAP * 3) / 4;

const QUANTITY_PRESETS = [5, 10, 20, -5, -10, -20];

// User-friendly color palette
const COLORS = {
    bg: '#1A1A2E',
    cardBg: '#16213E',
    cardBorder: '#0F3460',
    primary: '#E94560',
    primaryLight: 'rgba(233, 69, 96, 0.15)',
    accent: '#00D9FF',
    accentLight: 'rgba(0, 217, 255, 0.15)',
    success: '#00C853',
    successLight: 'rgba(0, 200, 3, 0.2)',
    text: '#FFFFFF',
    textMuted: 'rgba(255, 255, 255, 0.6)',
    textDim: 'rgba(255, 255, 255, 0.3)',
    danger: '#FF5252',
    dangerLight: 'rgba(255, 82, 82, 0.2)',
};

export const QuickSaleScreen = () => {
    // TanStack Query for server data
    const { data: products = [] } = useProducts();
    const { data: todaySalesData } = useTodaySales();
    const logSaleMutation = useLogSale();

    // Zustand for local sale builder state
    const {
        items,
        total,
        selectedItemId,
        addItem,
        selectItem,
        clearSelection,
        clearItems,
    } = useSaleBuilderStore();

    const todayTotal = todaySalesData?.total ?? 0;

    // Generate sale summary string like "2×bread + 1×maggi"
    const getSaleSummary = useCallback(() => {
        const summaryItems: string[] = [];
        items.forEach((item) => {
            if (item.quantity > 0) {
                summaryItems.push(`${item.quantity}×${item.productName}`);
            }
        });
        return summaryItems.join(' + ');
    }, [items]);

    const handleQuantityPreset = useCallback(
        (qty: number) => {
            if (selectedItemId) {
                const product = products.find((p) => p.id === selectedItemId);
                if (product) {
                    addItem(product.id, product.name, qty, product.price);
                    // Don't clear selection - allow multiple preset taps
                }
            }
        },
        [selectedItemId, products, addItem]
    );

    const handleIncrement = useCallback(
        (product: Product) => {
            addItem(product.id, product.name, 1, product.price);
        },
        [addItem]
    );

    const handleDecrement = useCallback(
        (product: Product) => {
            addItem(product.id, product.name, -1, product.price);
        },
        [addItem]
    );

    const handleSelect = useCallback(
        (productId: string) => {
            if (selectedItemId === productId) {
                clearSelection();
            } else {
                selectItem(productId);
            }
        },
        [selectedItemId, selectItem, clearSelection]
    );

    const handleLogSale = useCallback(async () => {
        if (total <= 0) return;

        const saleItems = Array.from(items.values()).map(item => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
        }));

        try {
            // Log all items as one sale
            await logSaleMutation.mutateAsync(saleItems);
            clearItems();
            Alert.alert('✅ Sale Logged', `Total: ₹${total}`);
        } catch (error) {
            Alert.alert('Error', 'Failed to log sale');
        }
    }, [total, items, logSaleMutation, clearItems]);

    const saleSummary = getSaleSummary();

    const renderSaleSummary = () => {
        if (!saleSummary) return null;

        return (
            <View style={styles.cartSummaryContainer}>
                <Text style={styles.cartSummaryText} numberOfLines={2}>
                    {saleSummary}
                </Text>
                <TouchableOpacity
                    style={styles.undoButton}
                    onPress={clearItems}
                    activeOpacity={0.7}
                >
                    <Text style={styles.undoButtonText}>UNDO</Text>
                </TouchableOpacity>
            </View>
        );
    };

    const renderQuantityPresets = () => (
        <View style={styles.presetContainer}>
            {QUANTITY_PRESETS.map((qty) => {
                const isNegative = qty < 0;
                return (
                    <TouchableOpacity
                        key={qty}
                        style={[
                            styles.presetButton,
                            isNegative && styles.presetButtonNegative,
                            !selectedItemId && styles.presetButtonDisabled,
                        ]}
                        onPress={() => handleQuantityPreset(qty)}
                        disabled={!selectedItemId}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.presetText,
                                isNegative && styles.presetTextNegative,
                                !selectedItemId && styles.presetTextDisabled,
                            ]}
                        >
                            {qty > 0 ? `+${qty}` : qty}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );

    // Format product display with quantity and unit
    const formatProductDisplay = (product: Product) => {
        if (product.unit === 'pcs' && product.productQty === 1) {
            return product.name;
        }
        return `${product.name} ${product.productQty}${product.unit}`;
    };

    const renderItem = ({ item }: { item: Product }) => {
        const isSelected = selectedItemId === item.id;

        return (
            <TouchableOpacity
                style={[
                    styles.itemCard,
                    isSelected && styles.itemCardSelected,
                ]}
                onPress={() => handleIncrement(item)}
                activeOpacity={0.8}
            >
                {/* Background: Large + symbol */}
                <Text style={styles.bgPlus}>+</Text>

                {/* Product Info */}
                <View style={styles.productInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                        {formatProductDisplay(item)}
                    </Text>
                    <Text style={styles.itemPrice}>₹{item.price}</Text>
                </View>

                {/* Minus Button (top-right) */}
                <TouchableOpacity
                    style={styles.minusButton}
                    onPress={() => handleDecrement(item)}
                    activeOpacity={0.7}
                >
                    <Text style={styles.minusText}>−</Text>
                </TouchableOpacity>

                {/* Select Bar (bottom) */}
                <TouchableOpacity
                    style={[
                        styles.selectBar,
                        isSelected && styles.selectBarActive,
                    ]}
                    onPress={() => handleSelect(item.id)}
                    activeOpacity={0.8}
                >
                    <Text style={[
                        styles.selectText,
                        isSelected && styles.selectTextActive,
                    ]}>
                        {isSelected ? '✓ SELECTED' : 'select'}
                    </Text>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Sale Summary */}
            {renderSaleSummary()}

            {/* Quantity presets */}
            {renderQuantityPresets()}

            {/* Product grid */}
            <FlatList
                data={products}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={styles.gridContent}
                columnWrapperStyle={styles.gridRow}
                showsVerticalScrollIndicator={false}
            />

            {/* LOG SALE button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={[
                        styles.logSaleButton,
                        total === 0 && styles.logSaleButtonDisabled,
                    ]}
                    onPress={handleLogSale}
                    disabled={total === 0}
                    activeOpacity={0.8}
                >
                    <Text style={[
                        styles.logSaleText,
                        total === 0 && styles.logSaleTextDisabled,
                    ]}>
                        {total > 0 ? `LOG SALE  ₹${total}` : 'Add items to sale'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    cartSummaryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.accentLight,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.accent,
    },
    cartSummaryText: {
        flex: 1,
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '600',
    },
    undoButton: {
        backgroundColor: COLORS.danger,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginLeft: 10,
    },
    undoButtonText: {
        color: COLORS.text,
        fontSize: 12,
        fontWeight: '700',
    },
    presetContainer: {
        flexDirection: 'row',
        paddingHorizontal: 10,
        paddingVertical: 10,
        gap: 6,
        backgroundColor: COLORS.cardBg,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.cardBorder,
    },
    presetButton: {
        flex: 1,
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    presetButtonNegative: {
        backgroundColor: COLORS.dangerLight,
        borderWidth: 1,
        borderColor: COLORS.danger,
    },
    presetButtonDisabled: {
        backgroundColor: COLORS.cardBorder,
        borderWidth: 0,
    },
    presetText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '700',
    },
    presetTextNegative: {
        color: COLORS.danger,
    },
    presetTextDisabled: {
        color: COLORS.textMuted,
    },
    gridContent: {
        padding: GRID_PADDING,
        paddingBottom: 100,
    },
    gridRow: {
        justifyContent: 'space-between',
        marginBottom: GRID_GAP,
    },
    itemCard: {
        width: ITEM_WIDTH,
        height: ITEM_HEIGHT,
        backgroundColor: COLORS.cardBg,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: COLORS.cardBorder,
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemCardSelected: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryLight,
    },
    itemCardInCart: {
        borderColor: COLORS.accent,
        backgroundColor: COLORS.accentLight,
    },
    bgPlus: {
        position: 'absolute',
        fontSize: 120,
        fontWeight: '300',
        color: COLORS.textDim,
        opacity: 0.6,
        left: 60,
        bottom: 20,
    },
    productInfo: {
        position: 'absolute',
        top: 10,
        left: 10,
        alignItems: 'flex-start',
        zIndex: 1,
    },
    itemName: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        textAlign: 'left',
        marginBottom: 2,
    },
    itemPrice: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.accent,
    },
    cartBadge: {
        position: 'absolute',
        top: 6,
        left: 6,
        backgroundColor: COLORS.accent,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    cartBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.bg,
    },
    minusButton: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 60,
        height: 60,
        borderRadius: 4,
        borderBottomLeftRadius: 16,
        backgroundColor: COLORS.dangerLight,
        justifyContent: 'center',
        alignItems: 'center',
        borderLeftWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLORS.cardBorder,
    },
    minusText: {
        fontSize: 32,
        fontWeight: '700',
        color: COLORS.danger,
    },
    selectBar: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderTopWidth: 1,
        borderTopColor: COLORS.cardBorder,
    },
    selectBarActive: {
        backgroundColor: COLORS.primary,
    },
    selectText: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    selectTextActive: {
        color: COLORS.text,
        fontWeight: '700',
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        paddingBottom: 28,
        backgroundColor: COLORS.bg,
        borderTopWidth: 1,
        borderTopColor: COLORS.cardBorder,
    },
    logSaleButton: {
        backgroundColor: COLORS.success,
        paddingVertical: 18,
        borderRadius: 14,
        alignItems: 'center',
    },
    logSaleButtonDisabled: {
        backgroundColor: COLORS.cardBorder,
    },
    logSaleText: {
        color: COLORS.text,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    logSaleTextDisabled: {
        color: COLORS.textMuted,
    },
});
