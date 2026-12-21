import { Component } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { LoadingService } from './loading.service';
import { ErrorService } from './error.service';

@Component({
	selector: 'app-home',
	template: `
		<h1>Home</h1>
		<p *ngIf="loading.isLoading$ | async">Загрузка...</p>

		<button (click)="load(400)">400</button>
		<button (click)="load(401)">401</button>
		<button (click)="load(403)">403</button>
		<button (click)="load(404)">404</button>
		<button (click)="load(500)">500</button>
	`,
})
export class HomeComponent {
	constructor(
		public loading: LoadingService,
		private http: HttpClient,
		private router: Router,
		private errorService: ErrorService,
	) {}

	load(status: number): void {
		this.loading.show();
		this.http.get(this.urlFor(status)).subscribe({
			next: () => this.loading.hide(),
			error: (e: HttpErrorResponse) => {
				this.loading.hide();
				this.errorService.set(this.getMessage(e));

				if (e.status === 401) {
					localStorage.removeItem('token');
					localStorage.removeItem('role');
					this.router.navigate(['/tool-interceptors-guards/login']);
				}
				console.error(e);
			},
		});
	}

	private urlFor(status: number): string {
		return `https://httpbin.org/status/${status}`;
	}

	private getMessage(e: HttpErrorResponse): string {
		if (e.status === 0) return 'Network error / CORS';

		switch (e.status) {
			case 400: return 'Bad Request';
			case 401: return 'Unauthorized';
			case 403: return 'Forbidden';
			case 404: return 'Not Found';
			case 500: return 'Internal Server Error';
			default:  return `Error Code: ${e.status} ${e.message}`;
		}
	}
}
