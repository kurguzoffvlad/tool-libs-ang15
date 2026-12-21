import { Injectable } from '@angular/core';
import {
	CanActivate, Router, UrlTree, ActivatedRouteSnapshot, RouterStateSnapshot,
} from '@angular/router';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
	constructor(private router: Router) {}

	canActivate(
		route: ActivatedRouteSnapshot,
		state: RouterStateSnapshot,
	): boolean | UrlTree {
		const requiredRole = route.data['role'] as string;
		const userRole = localStorage.getItem('role');
		if (userRole === requiredRole) return true;

		const base = '/' + state.url.split('/').filter(Boolean)[0];
		return this.router.createUrlTree([base, 'home']);
	}
}
