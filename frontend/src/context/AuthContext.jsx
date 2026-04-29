import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredToken, requestJson, setStoredToken } from '../lib/api';

const AuthContext = createContext(null);

const loadCurrentUser = async (token) => {
  const response = await requestJson('/auth/me', { token });
  return response.user;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const token = getStoredToken();

      if (!token) {
        if (active) {
          setLoading(false);
        }

        return;
      }

      try {
        const currentUser = await loadCurrentUser(token);

        if (active) {
          setUser(currentUser);
        }
      } catch (error) {
        setStoredToken(null);
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const authenticate = useCallback(async (path, payload) => {
    const response = await requestJson(path, {
      method: 'POST',
      body: payload,
      token: null,
    });

    setStoredToken(response.token);
    const currentUser = await loadCurrentUser(response.token);
    setUser(currentUser);
    return currentUser;
  }, []);

  const login = useCallback((payload) => authenticate('/auth/login', payload), [authenticate]);
  const register = useCallback((payload) => authenticate('/auth/register', payload), [authenticate]);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();

    if (!token) {
      return null;
    }

    const currentUser = await loadCurrentUser(token);
    setUser(currentUser);
    return currentUser;
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      loading,
      login,
      logout,
      refreshUser,
      register,
      setUser,
      user,
    }),
    [loading, login, logout, refreshUser, register, user]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
};