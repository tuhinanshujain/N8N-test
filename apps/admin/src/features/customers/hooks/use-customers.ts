import { useState, useEffect } from 'react';
import { Customer, CustomerFilters, CustomerState } from '../customers.types';
import { customersApi } from '../customers.api';

export const useCustomers = (initialFilters?: CustomerFilters) => {
  const [state, setState] = useState<CustomerState>({
    customers: [],
    currentCustomer: null,
    isLoading: false,
    error: null,
    filters: initialFilters || {},
    total: 0,
    page: 1,
    limit: 20,
  });

  useEffect(() => {
    fetchCustomers();
  }, [state.filters, state.page, state.limit]);

  const fetchCustomers = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await customersApi.getCustomers({
        ...state.filters,
        page: state.page,
        limit: state.limit,
      });
      
      setState(prev => ({
        ...prev,
        customers: response.data,
        total: response.total,
        isLoading: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to fetch customers',
      }));
    }
  };

  const createCustomer = async (data: any) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const newCustomer = await customersApi.createCustomer(data);
      
      setState(prev => ({
        ...prev,
        customers: [newCustomer, ...prev.customers],
        isLoading: false,
      }));
      
      return newCustomer;
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to create customer',
      }));
      throw err;
    }
  };

  const updateCustomer = async (id: string, data: any) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const updatedCustomer = await customersApi.updateCustomer(id, data);
      
      setState(prev => ({
        ...prev,
        customers: prev.customers.map(customer => 
          customer.id === id ? updatedCustomer : customer
        ),
        currentCustomer: prev.currentCustomer?.id === id ? updatedCustomer : prev.currentCustomer,
        isLoading: false,
      }));
      
      return updatedCustomer;
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to update customer',
      }));
      throw err;
    }
  };

  const deleteCustomer = async (id: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await customersApi.deleteCustomer(id);
      
      setState(prev => ({
        ...prev,
        customers: prev.customers.filter(customer => customer.id !== id),
        currentCustomer: prev.currentCustomer?.id === id ? null : prev.currentCustomer,
        isLoading: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to delete customer',
      }));
      throw err;
    }
  };

  const setFilters = (filters: Partial<CustomerFilters>) => {
    setState(prev => ({
      ...prev,
      filters: { ...prev.filters, ...filters },
      page: 1, // Reset to first page when filters change
    }));
  };

  const setPage = (page: number) => {
    setState(prev => ({ ...prev, page }));
  };

  const setLimit = (limit: number) => {
    setState(prev => ({ ...prev, limit, page: 1 }));
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const setCurrentCustomer = (customer: Customer | null) => {
    setState(prev => ({ ...prev, currentCustomer: customer }));
  };

  return {
    ...state,
    fetchCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    setFilters,
    setPage,
    setLimit,
    clearError,
    setCurrentCustomer,
  };
};
