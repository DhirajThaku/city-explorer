import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { LoginRequest, LoginResponse, RefreshResponse, RegisterRequest, RegisterResponse } from './models/auth.model';
import { environment } from '../../../enviroments/enviroment';
import { Observable, tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private http = inject(HttpClient);

    //access token only stored in the application memory
    private accessToken = signal<string | null>(null);

    //expose readonly access to your token
    getAccessToken(): string | null {
        return this.accessToken();
    }

    //update accesstoken
    setAccessToken(token: string): void {
        this.accessToken.set(token);
    }


    //clear accesstoken
    clearAccessToken(): void {
        this.accessToken.set(null);
    }


    register(request: RegisterRequest): Observable<RegisterResponse> {

        return this.http.post<RegisterResponse>(
            `${environment.apiUrl}/auth/register`, request
        );
    }

    login(request: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${environment.apiUrl}/auth/login`, request,
            { withCredentials: true }
        ).pipe(
            tap(
                response => {
                    this.setAccessToken(response.accessToken);
                }
            )
        );
    }

    refresh(): Observable<RefreshResponse> {
        return this.http.post<RefreshResponse>(
            `${environment.apiUrl}/auth/refresh`,
            {},
            { withCredentials: true }
        ).pipe(
            tap(
                response => {
                    this.setAccessToken(response.accessToken);
                }
            )
        );
    }
}
