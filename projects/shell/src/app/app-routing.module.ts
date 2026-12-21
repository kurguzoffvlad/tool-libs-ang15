import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { loadRemoteModule } from "@angular-architects/module-federation";

const routes: Routes = [
	{ path: '', redirectTo: 'tool-config-to-lib', pathMatch: 'full' },

	{
		path: 'tool-config-to-lib',
		loadChildren: () =>
			import('./modules/config/config.module').then(m => m.ConfigModule),
	},
	{
		path: 'tool-dom',
		loadChildren: () =>
			import('./modules/dom/dom.module').then(m => m.DomModule),
	},
	{
		path: 'tool-exchange',
		loadChildren: () =>
			import('./modules/exchange/exchange.module').then(m => m.ExchangeModule),
	},
	{
		path: 'tool-page',
		loadChildren: () =>
			import('./modules/page/page.module').then(m => m.PageModule),
	},
	{
		path: 'tool-screen',
		loadChildren: () =>
			import('./modules/screen/screen.module').then(m => m.ScreenModule),
	},
	{
		path: 'tool-utilities',
		loadChildren: () =>
			import('./modules/utilities/utilities.module').then(m => m.UtilitiesModule),
	},
	{
		path: 'tool-dynamic-component',
		loadChildren: () =>
			import('./modules/dynamic-component/dynamic-component.module').then(m => m.DynamicComponentModule),
	},
	{
		path: 'tool-templates',
		loadChildren: () =>
			import('./modules/templates/templates.module').then(m => m.TemplatesModule),
	},
	{
		path: 'tool-info',
		loadChildren: () =>
			import('./modules/info/info.module').then(m => m.InfoModule),
	},
	{
		path: 'tool-interfaces',
		loadChildren: () =>
			import('./modules/interfaces/material/material.module').then(m => m.MaterialModule),
	},
	{
		path: 'tool-dynamic-form',
		loadChildren: () =>
			import('./modules/dynamic-form/dynamic-form.module').then(m => m.DynamicFormModule),
	},
	{
		path: 'tool-interceptors-guards',
		loadChildren: () =>
			import('./modules/interceptors-guards/interceptors-guards.module').then(m => m.InterceptorsGuardsModule),
	},
	{
		path: 'tool-microfrontend',
		loadChildren: () => {
			// Берём адрес из глобальной переменной, которую установил APP_INITIALIZER
			const remoteUrl = (window as any).__MFE_REMOTE_ENTRY__;

			if (!remoteUrl) {
				console.error('URL для mfe1 не найден в window.__MFE_REMOTE_ENTRY__');
				return Promise.reject('URL not found');
			}

			return loadRemoteModule({
				type: 'module',
				remoteEntry: remoteUrl,
				exposedModule: './AppModule',
			}).then((m) => m.AppModule);
		},
	},

	{ path: '**', redirectTo: 'tool-config-to-lib' },
];

@NgModule({
	imports: [RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {
}
