import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
    TextInput,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
    useProducts,
    useAddProduct,
    useUpdateProduct,
    useDeleteProduct,
    useClearAllProducts,
    useBulkAddProducts,
    Product,
} from '../hooks/useInventory';
import { ScannedItem } from '../services/ocrService';

const COLORS = {
    bg: '#1A1A2E',
    cardBg: '#16213E',
    cardBorder: '#0F3460',
    primary: '#E94560',
    accent: '#00D9FF',
    success: '#00C853',
    text: '#FFFFFF',
    textMuted: 'rgba(255, 255, 255, 0.6)',
    textDim: 'rgba(255, 255, 255, 0.3)',
    danger: '#FF5252',
};

const UNITS = ['g', 'kg', 'ml', 'L', 'pcs'];
const CATEGORIES = ['Dairy', 'Bakery', 'Snacks', 'Grocery', 'Other'];

interface RouteParams {
    scannedItems?: ScannedItem[];
}

export const InventoryScreen = ({ navigation, route }: any) => {
    // TanStack Query hooks
    const { data: products = [], isLoading, error } = useProducts();
    const addProductMutation = useAddProduct();
    const updateProductMutation = useUpdateProduct();
    const deleteProductMutation = useDeleteProduct();
    const clearAllMutation = useClearAllProducts();
    const bulkAddMutation = useBulkAddProducts();

    const [modalVisible, setModalVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const hasProcessedScannedItems = useRef(false);

    // Form state
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('pcs');
    const [category, setCategory] = useState('Grocery');

    // Process scanned items from Paper Scan
    useEffect(() => {
        const params = route?.params as RouteParams | undefined;
        if (params?.scannedItems && !hasProcessedScannedItems.current) {
            hasProcessedScannedItems.current = true;
            const items = params.scannedItems;

            // Bulk add scanned items
            bulkAddMutation.mutate(
                items.map(item => ({
                    name: item.name,
                    price: item.price,
                    productQty: item.productQuantity || 1,
                    unit: item.unit || 'pcs',
                    category: item.category || 'Other',
                })),
                {
                    onSuccess: () => {
                        Alert.alert('✅ Success', `Added ${items.length} products from scan!`);
                    },
                    onError: (err) => {
                        Alert.alert('Error', err.message);
                    },
                }
            );
            // Clear the params so we don't re-process on re-render
            navigation.setParams({ scannedItems: undefined });
        }
    }, [route?.params, bulkAddMutation, navigation]);

    const handleClearAll = () => {
        Alert.alert(
            'Clear All Products',
            'Are you sure you want to delete all products? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => clearAllMutation.mutate(),
                },
            ]
        );
    };

    const resetForm = () => {
        setName('');
        setPrice('');
        setQuantity('');
        setUnit('pcs');
        setCategory('Grocery');
        setEditingProduct(null);
    };

    const openAddModal = () => {
        resetForm();
        setModalVisible(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setName(product.name);
        setPrice(product.price.toString());
        setQuantity(product.productQty.toString());
        setUnit(product.unit);
        setCategory(product.category);
        setModalVisible(true);
    };

    const handleSave = () => {
        if (!name.trim() || !price || !quantity) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        const productData = {
            name: name.trim(),
            price: parseFloat(price),
            productQty: parseInt(quantity, 10),
            unit,
            category,
        };

        if (editingProduct) {
            updateProductMutation.mutate({ id: editingProduct.id, ...productData });
        } else {
            addProductMutation.mutate(productData);
        }

        setModalVisible(false);
        resetForm();
    };

    const handleDelete = (product: Product) => {
        Alert.alert(
            'Delete Product',
            `Are you sure you want to delete "${product.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteProductMutation.mutate(product.id),
                },
            ]
        );
    };

    const formatProductDisplay = (product: Product) => {
        if (product.unit === 'pcs' && product.productQty === 1) {
            return product.name;
        }
        return `${product.name} ${product.productQty}${product.unit}`;
    };

    const renderProduct = ({ item }: { item: Product }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => openEditModal(item)}
            onLongPress={() => handleDelete(item)}
        >
            <View style={styles.productInfo}>
                <Text style={styles.productName}>{formatProductDisplay(item)}</Text>
                <Text style={styles.productCategory}>{item.category}</Text>
            </View>
            <Text style={styles.productPrice}>₹{item.price}</Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color={COLORS.textMuted} />
        </TouchableOpacity>
    );

    const renderUnitPicker = () => (
        <View style={styles.pickerRow}>
            {UNITS.map((u) => (
                <TouchableOpacity
                    key={u}
                    style={[styles.pickerOption, unit === u && styles.pickerOptionActive]}
                    onPress={() => setUnit(u)}
                >
                    <Text style={[styles.pickerText, unit === u && styles.pickerTextActive]}>
                        {u}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderCategoryPicker = () => (
        <View style={styles.pickerRow}>
            {CATEGORIES.map((c) => (
                <TouchableOpacity
                    key={c}
                    style={[styles.pickerOption, category === c && styles.pickerOptionActive]}
                    onPress={() => setCategory(c)}
                >
                    <Text style={[styles.pickerText, category === c && styles.pickerTextActive]}>
                        {c}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Inventory</Text>
                <TouchableOpacity onPress={() => navigation.navigate('QuickSale')} style={styles.saleButton}>
                    <Text style={styles.saleButtonText}>SALE</Text>
                </TouchableOpacity>
                {products.length > 0 && (
                    <TouchableOpacity onPress={handleClearAll} style={styles.clearButton}>
                        <MaterialCommunityIcons name="delete-outline" size={22} color={COLORS.danger} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Product List */}
            <FlatList
                data={products}
                renderItem={renderProduct}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No products yet</Text>
                        <Text style={styles.emptySubtext}>Tap + to add your first product</Text>
                    </View>
                }
            />

            {/* Add Button (FAB) */}
            <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                <MaterialCommunityIcons name="plus" size={28} color={COLORS.text} />
            </TouchableOpacity>

            {/* Add/Edit Modal */}
            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingProduct ? 'Edit Product' : 'Add Product'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder="Product Name"
                            placeholderTextColor={COLORS.textDim}
                            value={name}
                            onChangeText={setName}
                        />

                        <View style={styles.row}>
                            <TextInput
                                style={[styles.input, styles.halfInput]}
                                placeholder="Price ₹"
                                placeholderTextColor={COLORS.textDim}
                                value={price}
                                onChangeText={setPrice}
                                keyboardType="numeric"
                            />
                            <TextInput
                                style={[styles.input, styles.halfInput]}
                                placeholder="Quantity"
                                placeholderTextColor={COLORS.textDim}
                                value={quantity}
                                onChangeText={setQuantity}
                                keyboardType="numeric"
                            />
                        </View>

                        <Text style={styles.label}>Unit</Text>
                        {renderUnitPicker()}

                        <Text style={styles.label}>Category</Text>
                        {renderCategoryPicker()}

                        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                            <Text style={styles.saveButtonText}>
                                {editingProduct ? 'Update' : 'Add Product'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.cardBorder,
    },
    backButton: {
        padding: 4,
    },
    title: {
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        marginLeft: 12,
    },
    saleButton: {
        backgroundColor: COLORS.success,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    saleButtonText: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 14,
    },
    clearButton: {
        padding: 8,
        marginLeft: 8,
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    productCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.cardBg,
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    productCategory: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    productPrice: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.accent,
        marginRight: 8,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.textMuted,
    },
    emptySubtext: {
        fontSize: 14,
        color: COLORS.textDim,
        marginTop: 8,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.cardBg,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
    },
    input: {
        backgroundColor: COLORS.bg,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: COLORS.text,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    halfInput: {
        flex: 1,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textMuted,
        marginBottom: 8,
        marginTop: 8,
    },
    pickerRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    pickerOption: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: COLORS.bg,
        borderWidth: 1,
        borderColor: COLORS.cardBorder,
    },
    pickerOptionActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    pickerText: {
        fontSize: 14,
        color: COLORS.textMuted,
    },
    pickerTextActive: {
        color: COLORS.text,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: COLORS.success,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 16,
    },
    saveButtonText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: '700',
    },
});
