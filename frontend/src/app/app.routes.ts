
import { Routes } from '@angular/router';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { guestGuard } from './core/guards/guest.guard';
import { MainLayout } from './layouts/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },

    {
        path: '',
        component: AuthLayout,
        children: [
            {
                path: 'login',
                canActivate: [guestGuard],
                loadComponent: () =>
                    import('./features/auth/pages/login/login')
                        .then(m => m.Login)
            },
            {
                path: 'register',
                canActivate: [guestGuard],
                loadComponent: () =>
                    import('./features/auth/pages/register/register')
                        .then(m => m.Register)
            }
        ]
    },
    {
        path: '',
        component: MainLayout,
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/dashboard/pages/dashboard/dashboard')
                        .then(m => m.Dashboard)

            },
            {
                path: 'places/:id',
                loadComponent: () =>
                    import('./features/places/pages/place-details/place-details')
                        .then(m => m.PlaceDetails)
            },
            {
                path: 'favorites',
                loadComponent: () =>
                    import('./features/favorites/pages/favorites/favorites')
                        .then(m => m.Favorites)
            }
        ]

    },
    {
        path: '**',
        redirectTo: 'login'
    }
];
