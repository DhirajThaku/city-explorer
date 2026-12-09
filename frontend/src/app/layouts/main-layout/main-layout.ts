
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
    selector: 'app-main-layout',
    imports: [RouterOutlet, RouterLink, RouterLinkActive],
    templateUrl: './main-layout.html',
    styleUrl: './main-layout.css'
})
export class MainLayout {


    private authService = inject(AuthService);
    private router = inject(Router);
    errorMessage = signal<null | string>(null);


    //to avoid the multiple request calls to logout we can configure the loggingout
    isLoggingOut = signal(false);

    logout(): void {

        if (this.isLoggingOut()) {
            return;
        }

        this.errorMessage.set(null);
        this.isLoggingOut.set(true);

        this.authService.logout().subscribe({

            next: () => {

                this.router.navigate(['/login']);
            },

            error: () => {
                this.errorMessage.set("Unable to logout please try again.")
            }
        });
    }

}
