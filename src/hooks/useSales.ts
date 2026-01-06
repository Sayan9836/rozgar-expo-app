import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/apiClient';

export interface SaleItem {
    id: string;
    productId?: string;
    productName: string;
    quantity: number;
    unitPrice: number | null;
    totalPrice: number | null;
}

export interface Sale {
    id: string;
    shopId: string;
    totalAmount: number | null;
    items: SaleItem[];
    createdAt: string;
}

export interface TodaySalesData {
    sales: Sale[];
    total: number;
    count: number;
}

export interface LogSaleInput {
    productId?: string;
    productName: string;
    quantity: number;
    unitPrice: number;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export const salesKeys = {
    all: ['sales'] as const,
    today: () => [...salesKeys.all, 'today'] as const,
    history: (params?: { startDate?: string; endDate?: string }) =>
        [...salesKeys.all, 'history', params] as const,
};

export const useTodaySales = () => {
    return useQuery({
        queryKey: salesKeys.today(),
        queryFn: async () => {
            const response = await api.get<ApiResponse<TodaySalesData>>('/api/sales/today');
            return response.data;
        },
        staleTime: 1000 * 30,
    });
};

export const useLogSale = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (items: LogSaleInput[]) => {
            const response = await api.post<ApiResponse<{ sale: Sale }>>('/api/sales', { items });
            return response.data.sale;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: salesKeys.today() });
        },
    });
};

export const useSalesHistory = (params?: { startDate?: string; endDate?: string; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

    return useQuery({
        queryKey: salesKeys.history(params),
        queryFn: async () => {
            const response = await api.get<ApiResponse<TodaySalesData>>(`/api/sales/history${queryString}`);
            return response.data;
        },
        staleTime: 1000 * 60 * 2,
    });
};
