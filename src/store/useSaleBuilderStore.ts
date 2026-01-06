import { create } from 'zustand';

export interface SaleItem {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
}

interface SaleBuilderState {
    items: Map<string, SaleItem>;
    total: number;
    selectedItemId: string | null;

    // Actions
    addItem: (productId: string, productName: string, quantity: number, unitPrice: number) => void;
    removeItem: (productId: string, quantity: number) => void;
    clearItems: () => void;
    getItem: (productId: string) => SaleItem | undefined;
    selectItem: (productId: string | null) => void;
    clearSelection: () => void;
    getItems: () => SaleItem[];
}

export const useSaleBuilderStore = create<SaleBuilderState>((set, get) => ({
    items: new Map(),
    total: 0,
    selectedItemId: null,

    addItem: (productId, productName, quantity, unitPrice) => {
        const { items } = get();
        const newItems = new Map(items);

        const existing = newItems.get(productId);
        if (existing) {
            const newQty = existing.quantity + quantity;
            if (newQty <= 0) {
                newItems.delete(productId);
            } else {
                newItems.set(productId, { ...existing, quantity: newQty });
            }
        } else if (quantity > 0) {
            newItems.set(productId, { productId, productName, quantity, unitPrice });
        }

        // Calculate total
        let newTotal = 0;
        newItems.forEach((item) => {
            newTotal += item.quantity * item.unitPrice;
        });

        set({ items: newItems, total: newTotal });
    },

    removeItem: (productId, quantity) => {
        const { addItem, items } = get();
        const item = items.get(productId);
        if (item) {
            addItem(productId, item.productName, -quantity, item.unitPrice);
        }
    },

    clearItems: () => {
        set({ items: new Map(), total: 0, selectedItemId: null });
    },

    getItem: (productId) => {
        return get().items.get(productId);
    },

    selectItem: (productId) => {
        set({ selectedItemId: productId });
    },

    clearSelection: () => {
        set({ selectedItemId: null });
    },

    getItems: () => {
        return Array.from(get().items.values());
    },
}));
