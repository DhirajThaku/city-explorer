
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

    logout(): void {

        this.errorMessage.set(null);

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
