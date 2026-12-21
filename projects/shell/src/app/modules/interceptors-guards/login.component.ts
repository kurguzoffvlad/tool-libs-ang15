import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'app-login',
	template: `
		<h1>Login</h1>
		<button (click)="login('user')">Войти как user</button>
		<button (click)="login('admin')">Войти как admin</button>
	`,
})
export class LoginComponent {
	constructor(private router: Router, private route: ActivatedRoute) {}

	login(role: string): void {
		localStorage.setItem('token', 'demo-token');
		localStorage.setItem('role', role);

		this.router.navigate(['../home'], { relativeTo: this.route });
	}
}
