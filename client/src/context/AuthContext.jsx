import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('wandercraft_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await authService.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('wandercraft_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('wandercraft_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    localStorage.setItem('wandercraft_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session regardless
    } finally {
      localStorage.removeItem('wandercraft_token');
      setUser(null);
    }
  };

  const toggleSaveDestination = async (destinationId) => {
    const data = await authService.toggleSavedDestination(destinationId);
    setUser((prev) =>
      prev ? { ...prev, savedDestinations: data.savedDestinations } : prev
    );
    return data;
  };

  const isDestinationSaved = (destinationId) => {
    if (!user?.savedDestinations) return false;
    return user.savedDestinations.some(
      (d) => (typeof d === 'string' ? d : d._id) === destinationId
    );
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser: loadUser,
        updateUserState,
        toggleSaveDestination,
        isDestinationSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
