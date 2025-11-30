import { axiosInstance } from './api.service';
import { LoginRequest, RegisterRequest, AuthResponse } from '../types/auth.types';

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/login', {
      userName: credentials.userName,
      password: credentials.password,
    });
    
    return {
      accessToken: response.data.accessToken,
      refreshToken: '',
    };
  },

  register: async (data: RegisterRequest): Promise<void> => {
    await axiosInstance.post('/accounts', {
      userName: data.userName,
      email: data.email,
      password: data.password,
    });
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post('/logout', {});
  },

  refreshToken: async (): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/accessToken', {});
    
    return {
      accessToken: response.data.accessToken,
      refreshToken: '',
    };
  },
};