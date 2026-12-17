import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../enviroments/enviroment';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  //inject authservice to call the login observable
  private authService = inject(AuthService);
  private router = inject(Router);



  loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });


  //Signals for UI state
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor() {
    this.loginForm.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.errorMessage.set('');
      });
  }

  private http = inject(HttpClient);

  // testProtectedEndpoint(): void {
  //   this.http.get(`${environment.apiUrl}/itineraries`)
  //     .subscribe({
  //       next: response => {
  //         console.log('Protected API response:', response);
  //       },
  //       error: error => {
  //         console.log('Protected API error:', error);
  //       }
  //     });
  // }

  // testRefreshFlow(): void {
  //   // Deliberately replace the valid token with an invalid one
  //   this.authService.setAccessToken('invalid-token');

  //   // Call a protected endpoint
  //   this.http.get(`${environment.apiUrl}/itineraries`)
  //     .subscribe({
  //       next: response => {
  //         console.log('Refresh flow successful:', response);
  //       },
  //       error: error => {
  //         console.log('Refresh flow failed:', error);
  //       }
  //     });
  // }

  // testConcurrentRefresh(): void {
  //   // Set an invalid access token
  //   //  this.authService.setAccessToken('invalid-token');

  //   forkJoin([
  //     this.http.get(`${environment.apiUrl}/itineraries`).pipe(
  //       catchError(error => of(error))
  //     ),
  //     this.http.get(`${environment.apiUrl}/itineraries`).pipe(
  //       catchError(error => of(error))
  //     ),
  //     this.http.get(`${environment.apiUrl}/itineraries`).pipe(
  //       catchError(error => of(error))
  //     )
  //   ]).subscribe(results => {
  //     console.log('Concurrent refresh results:', results);
  //   });
  // }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    //  this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.loading.set(true);


    const loginRequest = this.loginForm.getRawValue();
    this.authService.login(loginRequest)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {

          this.successMessage.set(`Login successful welcome!, ${response.name}.`)

          //token handling will be implemented separately

          console.log("Login access token stored:", this.authService.getAccessToken());
          this.router.navigate(['/dashboard']);

        },
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Login failed. Please check your credentials.'
          );
        }

      });



    //API integration will be implemented later.
    // console.log("Login form data:", this.loginForm.value);
  }
}
