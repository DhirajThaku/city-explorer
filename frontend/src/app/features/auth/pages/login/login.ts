import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  //inject authservice to call the login observable
  private authService = inject(AuthService);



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
