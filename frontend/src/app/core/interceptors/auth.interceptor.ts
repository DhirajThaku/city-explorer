import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from "@angular/common/http";
import { AuthService } from "../services/auth";
import { inject } from "@angular/core";
import { environment } from "../../../enviroments/enviroment";
import { catchError, finalize, map, Observable, shareReplay, switchMap, throwError } from "rxjs";

//shares one on going refresh request among concurrent api requests
let refreshInProgress$: Observable<string> | null = null;
export const authInterceptor: HttpInterceptorFn = (req, next) => {

    const authService = inject(AuthService);


    const apiOrigin = new URL(environment.apiUrl).origin;

    const requestOrigin = new URL(req.url).origin;

    //only handle request going to our backend
    if (apiOrigin != requestOrigin) {
        return next(req);
    }

    //auth endpoints do not need to access JWT
    if (req.url.includes("/auth")) {
        return next(req);
    }

    const accessToken = authService.getAccessToken();


    //if there is no access tokne then share the request
    if (!accessToken) {
        return next(req);
    }


    //attach the access jwt
    const authRequest = accessToken ? req.clone({
        setHeaders: {
            Authorization: `Bearer ${accessToken}`
        }
    }) : req;

    return next(authRequest).pipe(
        catchError(
            error => {
                console.log('Auth interceptor caught an error:', error);
                console.log('HTTP status:', error.status);
                console.log('Error response body:', error.error);
                console.log('Error code:', error.error?.code);
                //handle on http 401 responses
                if (!(error instanceof HttpErrorResponse) || error.status !== 401 || error.error?.code !== 'ACCESS_TOKEN_EXPIRED') {
                    return throwError(() => error);
                }
                //start a refresh request only when one isn't already running
                if (!refreshInProgress$) {
                    refreshInProgress$ = authService.refresh().pipe(
                        //extract the new access token
                        map(response => response.accessToken),

                        //clear access token  if refresh fails
                        catchError(refreshError => {
                            authService.clearAccessToken();
                            return throwError(() => refreshError);
                        }),

                        //reset the shared refresh observable when it finishes
                        finalize(() => {
                            refreshInProgress$ = null;
                        }),

                        //share one refresh request among all subscribers
                        shareReplay({
                            bufferSize: 1,
                            refCount: false
                        })
                    );
                }

                //wait for the shared refresh and retry the original request
                return refreshInProgress$.pipe(
                    switchMap(
                        newAccessToken => {
                            const retryRequest = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${newAccessToken}`
                                }
                            });
                            return next(retryRequest);
                        }
                    )
                );
            }


        )
    );


};