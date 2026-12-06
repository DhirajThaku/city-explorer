import { HttpInterceptorFn, HttpRequest, HttpResponse } from "@angular/common/http";
import { DOCUMENT, inject } from "@angular/core";
import { environment } from "../../../enviroments/enviroment";
import { filter, finalize, Observable, of, shareReplay, switchMap, tap, throwError } from "rxjs";

//shares an ongoing CSRF initialization request
let csrfInitialization$: Observable<string> | null = null;
export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
    debugger;
    const document = inject(DOCUMENT);

    const apiOrigin = new URL(environment.apiUrl).origin;
    const requestOrigin = new URL(
        req.url,
        document.location.origin
    ).origin;

    //only modify requests going to our backend
    if (requestOrigin !== apiOrigin) {
        return next(req);
    }

    //read the CSRF token from the browser cookie
    // const csrfCookie = document.cookie.split(';').find(cookie => cookie.startsWith('XSRF-TOKEN='));

    // const csrfToken = csrfCookie ? decodeURIComponent(
    //     csrfCookie.substring('XSRF-TOKEN='.length)
    // ) : null;

    const unsafeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
    const isUnsafeMethod = unsafeMethods.includes(req.method);
    const request = req.clone({
        withCredentials: true
    });

    if (!isUnsafeMethod) {
        return next(request);
    }

    const readCsrfToken = (): string | null => {
        const cookie = document.cookie
            .split(';')
            .map(value => value.trim())
            .find(value => value.startsWith('XSRF-TOKEN='));

        return cookie
            ? decodeURIComponent(
                cookie.substring('XSRF-TOKEN='.length)
            )
            : null;
    };

    const sendRequest = (token: string) => {
        return next(
            request.clone({
                setHeaders: {
                    'X-XSRF-TOKEN': token
                }
            })
        );
    };

    //reuse the existing CSRF token if available
    const existingToken = readCsrfToken();
    console.log('Existing CSRF token:', !!existingToken);
    if (existingToken) {
        return sendRequest(existingToken);
    }

    //if initialization is not already running, start it.
    if (!csrfInitialization$) {
        console.log('Starting CSRF initialization request');
        //otherwise, obtain a new CSRF token first
        const csrfRequest = new HttpRequest(
            'GET',
            `${environment.apiUrl}/auth/csrf`,
            null,
            {
                withCredentials: true
            }
        );

        console.log('CSRF request created:', csrfRequest.url);



        csrfInitialization$ = next(csrfRequest).pipe(

            //wait until the actual HTTP response arrives
            filter(
                (event): event is HttpResponse<unknown> =>
                    event instanceof HttpResponse
            ),

            switchMap(() => {
                console.log('CSRF initialization response received');
                const newToken = readCsrfToken();
                console.log('New CSRF token available:', !!newToken);
                return newToken ? of(newToken) : throwError(() =>
                    new Error('Unable to obtain CSRF token'));

            }),

            //Reset the shared request after completion or failure
            finalize(() => {
                csrfInitialization$ = null;
            }),

            //share one initialization request with concurrent callers.
            shareReplay({
                bufferSize: 1,
                refCount: false
            })
        );
    }

    //wait for the shared initialization, then send the original request
    return csrfInitialization$.pipe(
        switchMap(token => sendRequest(token))
    );

};