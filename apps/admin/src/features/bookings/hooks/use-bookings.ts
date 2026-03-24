import { useState, useEffect } from 'react';
import { Booking, BookingFilters, BookingState } from '../bookings.types';
import { bookingsApi } from '../bookings.api';

export const useBookings = (initialFilters?: BookingFilters) => {
  const [state, setState] = useState<BookingState>({
    bookings: [],
    currentBooking: null,
    isLoading: false,
    error: null,
    filters: initialFilters || {},
    total: 0,
    page: 1,
    limit: 20,
  });

  useEffect(() => {
    fetchBookings();
  }, [state.filters, state.page, state.limit]);

  const fetchBookings = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await bookingsApi.getBookings({
        ...state.filters,
        page: state.page,
        limit: state.limit,
      });
      
      setState(prev => ({
        ...prev,
        bookings: response.data,
        total: response.total,
        isLoading: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to fetch bookings',
      }));
    }
  };

  const createBooking = async (data: any) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const newBooking = await bookingsApi.createBooking(data);
      
      setState(prev => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        isLoading: false,
      }));
      
      return newBooking;
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to create booking',
      }));
      throw err;
    }
  };

  const updateBooking = async (id: string, data: any) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const updatedBooking = await bookingsApi.updateBooking(id, data);
      
      setState(prev => ({
        ...prev,
        bookings: prev.bookings.map(booking => 
          booking.id === id ? updatedBooking : booking
        ),
        currentBooking: prev.currentBooking?.id === id ? updatedBooking : prev.currentBooking,
        isLoading: false,
      }));
      
      return updatedBooking;
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to update booking',
      }));
      throw err;
    }
  };

  const deleteBooking = async (id: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await bookingsApi.deleteBooking(id);
      
      setState(prev => ({
        ...prev,
        bookings: prev.bookings.filter(booking => booking.id !== id),
        currentBooking: prev.currentBooking?.id === id ? null : prev.currentBooking,
        isLoading: false,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to delete booking',
      }));
      throw err;
    }
  };

  const setFilters = (filters: Partial<BookingFilters>) => {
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

  const setCurrentBooking = (booking: Booking | null) => {
    setState(prev => ({ ...prev, currentBooking: booking }));
  };

  return {
    ...state,
    fetchBookings,
    createBooking,
    updateBooking,
    deleteBooking,
    setFilters,
    setPage,
    setLimit,
    clearError,
    setCurrentBooking,
  };
};