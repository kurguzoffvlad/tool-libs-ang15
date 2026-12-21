import { Injectable } from '@angular/core';
import {
	CanActivate, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot,
} from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
	constructor(private router: Router) {}

	canActivate(
		_route: ActivatedRouteSnapshot,
		state: RouterStateSnapshot,
	): boolean | UrlTree {
		const token = localStorage.getItem('token');
		if (token) return true;

		const base = '/' + state.url.split('/').filter(Boolean)[0];
		return this.router.createUrlTree([base, 'login']);
	}
}
