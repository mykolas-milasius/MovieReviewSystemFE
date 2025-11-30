export interface Movie {
  id: string;
  title: string;
  releaseDate: string;
  rating: number;
  actors?: Actor[];
  genres?: Genre[];
  userId?: string;
}

export interface Actor {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  bio: string;
  userId?: string;
}

export interface Genre {
  id: string;
  title: string;
  description: string;
  userId?: string;
}

export interface Review {
  id: string;
  author: string;
  content: string;
  rating: number;
  createdAt: string;
  movieId: number;
  movie?: Movie;
  userId?: string;
}

// DTOs for API requests
export interface CreateMovieDTO {
  title: string;
  releaseDate: string;
  rating: number;
  actorIds: number[];
  genreIds: number[];
}

export interface UpdateMovieDTO {
  id?: number;
  title: string;
  releaseDate: string;
  rating: number;
  actorIds: number[];
  genreIds: number[];
}

export interface CreateActorDTO {
  firstName: string;
  lastName: string;
  birthDate: string;
  bio: string;
}

export interface UpdateActorDTO {
  id?: number;
  firstName: string;
  lastName: string;
  birthDate: string;
  bio: string;
}

export interface CreateGenreDTO {
  title: string;
  description: string;
}

export interface UpdateGenreDTO {
  id?: number;
  title: string;
  description: string;
}

export interface CreateReviewDTO {
  author: string;
  content: string;
  rating: number;
  createdAt: string;
  movieId: number;
}

export interface UpdateReviewDTO {
  id?: number;
  author: string;
  content: string;
  rating: number;
  createdAt: string;
  movieId: number;
}

// API Response types
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}