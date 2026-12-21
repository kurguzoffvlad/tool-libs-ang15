import { Injectable } from '@angular/core';
import {
	HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ErrorService } from './error.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
	constructor(private router: Router, private errorService: ErrorService) {}

	intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		return next.handle(req).pipe(
			catchError((error: HttpErrorResponse) => {
				this.errorService.set(this.getMessage(error));

				if (error.status === 401) {
					localStorage.removeItem('token');
					localStorage.removeItem('role');
					const first = this.router.url.split('/').filter(Boolean)[0] || '';
					this.router.navigate([`/${first}`, 'login']);
				}
				return throwError(() => error);
			}),
		);
	}

	private getMessage(error: HttpErrorResponse): string {
		if (error.status === 0) return 'Network error / CORS';
		switch (error.status) {
			case 400: return 'Bad Request';
			case 401: return 'Unauthorized';
			case 403: return 'Forbidden';
			case 404: return 'Not Found';
			case 500: return 'Internal Server Error';
			default:  return `Error Code: ${error.status} ${error.message}`;
		}
	}
}
