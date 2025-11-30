import { axiosInstance } from './api.service';
import { Movie, CreateMovieDTO, UpdateMovieDTO, Actor } from '../types/movie.types';

export const moviesService = {
  getAll: async (): Promise<Movie[]> => {
    const response = await axiosInstance.get('/Movie/all');
    return response.data;
  },

  getById: async (id: string): Promise<Movie> => {
    const response = await axiosInstance.get(`/Movie/${id}`);
    return response.data;
  },

  getActorsByMovieId: async (movieId: string): Promise<Actor[]> => {
    const response = await axiosInstance.get(`/Movie/ActorsByMovieId?id=${movieId}`);
    return response.data;
  },

  addActorToMovie: async (movieId: string, actorId: string): Promise<Movie> => {
    const response = await axiosInstance.post(`/Movie/AddActorToMovie?movieId=${movieId}&actorId=${actorId}`);
    return response.data;
  },

  removeActorFromMovie: async (movieId: string, actorId: string): Promise<void> => {
    await axiosInstance.delete(`/Movie/RemoveActorFromMovie?movieId=${movieId}&actorId=${actorId}`);
  },

  create: async (data: CreateMovieDTO): Promise<Movie> => {
    const response = await axiosInstance.post('/Movie', data);
    return response.data;
  },

  update: async (id: string, data: UpdateMovieDTO): Promise<Movie> => {
    const response = await axiosInstance.put(`/Movie`, {
      ...data,
      id: parseInt(id),
    });
    return response.data;
  },

  updateMovieOnly: async (id: string, data: Omit<UpdateMovieDTO, 'actorIds'>): Promise<Movie> => {
    const response = await axiosInstance.put(`/Movie/MovieOnly`, {
      title: data.title,
      releaseDate: data.releaseDate,
      rating: data.rating,
      genreIds: data.genreIds,
      id: parseInt(id),
    });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/Movie?id=${id}`);
  },
};