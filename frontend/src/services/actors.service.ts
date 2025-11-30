import { axiosInstance } from './api.service';
import { Actor, CreateActorDTO, UpdateActorDTO } from '../types/movie.types';

export const actorsService = {
  getAll: async (): Promise<Actor[]> => {
    const response = await axiosInstance.get('/Actor/all');
    return response.data;
  },

  getById: async (id: string): Promise<Actor> => {
    const response = await axiosInstance.get(`/Actor/${id}`);
    return response.data;
  },

  create: async (data: CreateActorDTO): Promise<Actor> => {
    const response = await axiosInstance.post('/Actor', data);
    return response.data;
  },

  update: async (id: string, data: UpdateActorDTO): Promise<Actor> => {
    const response = await axiosInstance.put(`/actor`, {
      ...data,
      id: parseInt(id),
    });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/actor?id=${id}`);
  },
};