import { HttpInterceptorFn } from "@angular/common/http";
import { DOCUMENT, inject } from "@angular/core";
import { environment } from "../../../enviroments/enviroment";

export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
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
    const csrfCookie = document.cookie.split(';').find(cookie => cookie.startsWith('XSRF-TOKEN='));

    const csrfToken = csrfCookie ? decodeURIComponent(
        csrfCookie.substring('XSRF-TOKEN='.length)
    ) : null;

    const unsafeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
    const isUnsafeMethod = unsafeMethods.includes(req.method);
    const modifiedRequest = req.clone({
        withCredentials: true,
        ...(isUnsafeMethod && csrfToken ? {
            setHeaders: {
                'X-XSRF-TOKEN': csrfToken
            }
        }
            : {})

    });
    return next(modifiedRequest);
}