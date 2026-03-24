import { useMutation, useQuery } from '@tanstack/react-query';
import { operationsApi } from './operations.api';
import type { TravelKitPayload } from './operations.types';

export const operationsKeys = {
  all: ['operations'] as const,
  dashboard: () => [...operationsKeys.all, 'dashboard'] as const,
  tasks: () => [...operationsKeys.all, 'tasks'] as const,
  bookings: () => [...operationsKeys.all, 'bookings'] as const,
  trip: (id: string) => [...operationsKeys.all, 'trip', id] as const,
  pendingServices: () => [...operationsKeys.all, 'pending-services'] as const,
  travelKitItems: () => [...operationsKeys.all, 'travel-kit-items'] as const
};

const defaultStaleTime = 1000 * 60;

export const useOperationsDashboard = () =>
  useQuery({ queryKey: operationsKeys.dashboard(), queryFn: operationsApi.getDashboardStats, staleTime: defaultStaleTime });

export const useOperationsTaskBoard = () =>
  useQuery({ queryKey: operationsKeys.tasks(), queryFn: operationsApi.getTaskBoard, staleTime: defaultStaleTime });

export const useOperationsBookings = () =>
  useQuery({ queryKey: operationsKeys.bookings(), queryFn: operationsApi.getBookings, staleTime: defaultStaleTime });

export const useOperationsTripDetail = (id: string) =>
  useQuery({
    queryKey: operationsKeys.trip(id),
    queryFn: () => operationsApi.getTripDetail(id),
    enabled: Boolean(id),
    staleTime: defaultStaleTime
  });

export const usePendingServices = () =>
  useQuery({ queryKey: operationsKeys.pendingServices(), queryFn: operationsApi.getPendingServices, staleTime: defaultStaleTime });

export const useTravelKitItems = () =>
  useQuery({ queryKey: operationsKeys.travelKitItems(), queryFn: operationsApi.getTravelKitItems, staleTime: defaultStaleTime });

export const useSubmitSupplierInvoice = () =>
  useMutation({
    mutationFn: (payload: {
      invoiceNumber: string;
      invoiceDate: string;
      billTotal: number;
      allocations: Record<string, number>;
    }) => operationsApi.submitSupplierInvoice(payload),
  });

export const useSubmitTravelKit = () =>
  useMutation({
    mutationFn: (payload: TravelKitPayload) => operationsApi.submitTravelKit(payload),
  });
