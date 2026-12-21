import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from "@angular/forms";

import { InterceptorsGuardsComponent } from './interceptors-guards.component';
import { InterceptorsGuardsRoutingModule } from "./interceptors-guards-routing.module";

import { HomeComponent } from './home.component';
import { LoginComponent } from './login.component';
import { AdminComponent } from './admin.component';
import FormComponent from './form.component';
import { HTTP_INTERCEPTORS } from "@angular/common/http";
import { ErrorInterceptor } from "./error.interceptor";
import { AuthInterceptor } from "./auth.interceptor";
import { LoadingInterceptor } from "./loading.interceptor";


@NgModule({
	declarations: [
		InterceptorsGuardsComponent,
		HomeComponent,
		LoginComponent,
		AdminComponent,
		FormComponent,
	],
	imports: [CommonModule, FormsModule, InterceptorsGuardsRoutingModule],
	providers: [
		{ provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
		{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
		{ provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
		// { provide: HTTP_INTERCEPTORS, useClass: MockErrorInterceptor, multi: true },
	],
})
export class InterceptorsGuardsModule {}
