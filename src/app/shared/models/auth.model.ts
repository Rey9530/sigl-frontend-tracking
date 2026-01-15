import { CustomerProfile } from './customer.model';

// Request DTOs
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  telefono: string;
  password: string;
}

// Response DTOs
export interface LoginResponse {
  access_token: string;
  cliente: CustomerProfile;
}

export interface RegisterResponse {
  message: string;
  cliente: CustomerProfile;
}

// Error type
export interface AuthError {
  status: number;
  message: string;
}
