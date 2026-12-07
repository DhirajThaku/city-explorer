import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { LoginRequest, LoginResponse, RefreshResponse, RegisterRequest, RegisterResponse } from './models/auth.model';
import { environment } from '../../../enviroments/enviroment';
import { catchError, map, Observable, of, tap } from 'rxjs';
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private http = inject(HttpClient);

    //track the currrent authentication state
    private authStatusSignal = signal<AuthStatus>('loading');

    //exposed read only authentication state
    readonly authStatus = this.authStatusSignal.asReadonly();





    //access token only stored in the application memory
    private accessToken = signal<string | null>(null);

    //expose readonly access to your token
    getAccessToken(): string | null {
        return this.accessToken();
    }

    //update accesstoken and authentication state
    setAccessToken(token: string): void {
        this.accessToken.set(token);
        this.authStatusSignal.set('authenticated');
    }


    //clear accesstoken and authentication status
    clearAccessToken(): void {
        this.accessToken.set(null);
        this.authStatusSignal.set('unauthenticated');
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

    //session refresh
    restoreSession(): Observable<void> {
        return this.refresh().pipe(
            map(() => undefined),
            catchError(() => {
                this.clearAccessToken();
                return of(undefined);
            })
        );
    }

    //logout observable
    logout(): Observable<void> {
        return this.http.post<void>(
            `${environment.apiUrl}/auth/logout`,
            {},
            {
                withCredentials: true
            }
        ).pipe(
            tap(
                () => {
                    this.clearAccessToken();
                }
            )
        );
    }
}
