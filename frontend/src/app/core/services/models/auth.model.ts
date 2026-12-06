export interface RegisterRequest {

    name: string;
    email: string;
    password: string
}

export interface RegisterResponse {
    id: number;
    name: string;
    email: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    id: number;
    name: string;
    email: string;
    accessToken: string;
}

export interface RefreshResponse {
    accessToken: string
}