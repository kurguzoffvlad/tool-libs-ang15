import { Injectable } from '@angular/core';
import {
	HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
export class MockErrorInterceptor implements HttpInterceptor {
	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		if (req.url.includes('/mock/')) {
			const status = Number(req.url.split('/mock/')[1].split('/')[0].split('?')[0]);

			return throwError(() => new HttpErrorResponse({
				status,
				statusText: 'Mock',
				url: req.url,
			})).pipe(delay(300)); // задержка, чтобы увидеть Loading
		}

		return next.handle(req);
	}
}
