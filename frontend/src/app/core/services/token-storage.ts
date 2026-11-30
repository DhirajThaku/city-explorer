import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class TokenStorageService {

    private accessToken: string | null = null;


    setToken(token: string): void {
        this.accessToken = token;
    }


    getToken(): string | null {
        return this.accessToken;
    }



}