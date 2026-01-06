import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../lib/apiClient';

export interface Product {
    id: string;
    name: string;
    price: number;
    productQty: number;
    unit: string;
    category: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateProductInput {
    name: string;
    price: number;
    productQty?: number;
    unit?: string;
    category?: string;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export const inventoryKeys = {
    all: ['inventory'] as const,
    products: () => [...inventoryKeys.all, 'products'] as const,
};

export const useProducts = () => {
    return useQuery({
        queryKey: inventoryKeys.products(),
        queryFn: async () => {
            const response = await api.get<ApiResponse<{ products: Product[] }>>('/api/inventory');
            return response.data.products;
        },
        staleTime: 1000 * 60 * 5,
    });
};

export const useAddProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (product: CreateProductInput) => {
            const response = await api.post<ApiResponse<{ product: Product }>>('/api/inventory', product);
            return response.data.product;
        },
        onSuccess: (newProduct) => {
            queryClient.setQueryData<Product[]>(inventoryKeys.products(), (old) => {
                return old ? [newProduct, ...old] : [newProduct];
            });
        },
        onError: (error: ApiError) => {
            console.error('Failed to add product:', error.message);
        },
    });
};

export const useBulkAddProducts = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (products: CreateProductInput[]) => {
            const response = await api.post<ApiResponse<{ count: number; products: Product[] }>>('/api/inventory/bulk', { products });
            return response.data.products;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: inventoryKeys.products() });
        },
    });
};

export const useUpdateProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: Partial<Product> & { id: string }) => {
            const response = await api.put<ApiResponse<{ product: Product }>>(`/api/inventory/${id}`, updates);
            return response.data.product;
        },
        onSuccess: (updatedProduct) => {
            queryClient.setQueryData<Product[]>(inventoryKeys.products(), (old) => {
                return old?.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)) ?? [];
            });
        },
    });
};

export const useDeleteProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/api/inventory/${id}`);
            return id;
        },
        onSuccess: (deletedId) => {
            queryClient.setQueryData<Product[]>(inventoryKeys.products(), (old) => {
                return old?.filter((p) => p.id !== deletedId) ?? [];
            });
        },
    });
};

export const useClearAllProducts = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            await api.delete('/api/inventory');
        },
        onSuccess: () => {
            queryClient.setQueryData<Product[]>(inventoryKeys.products(), []);
        },
    });
};
