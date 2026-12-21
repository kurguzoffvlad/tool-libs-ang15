import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { InterceptorsGuardsComponent } from './interceptors-guards.component';
import { LoginComponent } from "./login.component";
import { HomeComponent } from "./home.component";
import { AdminComponent } from "./admin.component";
import FormComponent from "./form.component";

import { AuthGuard } from "./auth.guard";
import { RoleGuard } from "./role.guard";
import { CanDeactivateGuard } from "./can-deactivate.guard";

const routes: Routes = [
	{
		path: '',
		component: InterceptorsGuardsComponent,
		children: [
			{ path: 'login', component: LoginComponent },
			{ path: 'home', component: HomeComponent, canActivate: [AuthGuard] },
			{
				path: 'admin',
				component: AdminComponent,
				canActivate: [AuthGuard, RoleGuard],
				data: { role: 'admin' },
			},
			{
				path: 'form',
				component: FormComponent,
				canActivate: [AuthGuard],
				canDeactivate: [CanDeactivateGuard],
			},
			{ path: '', redirectTo: 'home', pathMatch: 'full' },
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InterceptorsGuardsRoutingModule {
}
