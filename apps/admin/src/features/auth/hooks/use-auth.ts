import { useState, useEffect, useContext } from 'react';
import { AuthContextType, AuthState } from '../auth.types';
import { authApi } from '../auth.api';
import { AUTH_CONSTANTS } from '../auth.constants';

export const useAuth = (): AuthContextType => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // Check for existing token on mount
    const token = localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
    const user = localStorage.getItem(AUTH_CONSTANTS.USER_KEY);
    
    if (token && user) {
      setState({
        user: JSON.parse(user),
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await authApi.login({ email, password });
      
      localStorage.setItem(AUTH_CONSTANTS.TOKEN_KEY, response.token);
      localStorage.setItem(AUTH_CONSTANTS.USER_KEY, JSON.stringify(response.user));
      
      setState({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || AUTH_CONSTANTS.NETWORK_ERROR,
      }));
      throw error;
    }
  };

  const logout = (): void => {
    localStorage.removeItem(AUTH_CONSTANTS.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
    localStorage.removeItem(AUTH_CONSTANTS.REFRESH_TOKEN_KEY);
    
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  const forgotPassword = async (email: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await authApi.forgotPassword({ email });
      
      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || AUTH_CONSTANTS.NETWORK_ERROR,
      }));
      throw error;
    }
  };

  const resetPassword = async (token: string, newPassword: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await authApi.resetPassword({ token, newPassword });
      
      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || AUTH_CONSTANTS.NETWORK_ERROR,
      }));
      throw error;
    }
  };

  const clearError = (): void => {
    setState(prev => ({ ...prev, error: null }));
  };

  return {
    ...state,
    login,
    logout,
    forgotPassword,
    resetPassword,
    clearError,
  };
};