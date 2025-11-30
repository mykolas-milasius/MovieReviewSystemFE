import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType, LoginRequest, RegisterRequest, USER_ROLES } from '../types/auth.types';
import { authService } from '../services/auth.service';
import { notifications } from '@mantine/notifications';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

interface JwtPayload {
  sub: string;
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name': string;
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': string | string[];
  exp: number;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const decodeToken = (token: string): User | null => {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      const roles = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      
      return {
        id: decoded.sub,
        userName: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
        email: '',
        roles: Array.isArray(roles) ? roles : [roles],
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem('accessToken');
    if (savedToken) {
      setToken(savedToken);
      const userData = decodeToken(savedToken);
      setUser(userData);
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authService.login(credentials);
      setToken(response.accessToken);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      const userData = decodeToken(response.accessToken);
      setUser(userData);

      notifications.show({
        title: 'Sėkmingai prisijungta',
        message: `Sveiki sugrįžę, ${credentials.userName}!`,
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Klaida',
        message: error.response?.data?.message || 'Nepavyko prisijungti',
        color: 'red',
      });
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      await authService.register(data);
      notifications.show({
        title: 'Registracija sėkminga',
        message: 'Dabar galite prisijungti',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Klaida',
        message: error.response?.data?.message || 'Nepavyko užsiregistruoti',
        color: 'red',
      });
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    notifications.show({
      title: 'Atsijungta',
      message: 'Sėkmingai atsijungėte',
      color: 'blue',
    });
  };

  const hasRole = (role: string): boolean => {
    return user?.roles.includes(role) || false;
  };

  const isAdmin = (): boolean => {
    return hasRole(USER_ROLES.ADMIN);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: !!token,
    isLoading,
    hasRole,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};