import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { ToolConfigToLibAng15Module } from 'tool-config-to-lib-ang15';

import { configFromApp } from './modules/config/tool-config-to-lib.config';

import { provideToolScreenConfig } from 'tool-screen-ang15';

import { AppComponent } from './app.component';
import { ToolTemplatesAng15Module } from 'tool-templates-ang15';
import { ToolDynamicComponentAng15Module } from 'tool-dynamic-component-ang15';

import { ToolModalInfoAng15Module } from "tool-modal-info-ang15";
import { UiConfigModule } from "./modules/interfaces/core.module";

@NgModule({
	declarations: [
		AppComponent
	],
	imports: [
		BrowserModule,
		FormsModule,
		HttpClientModule,
		AppRoutingModule,
		UiConfigModule,
		ToolConfigToLibAng15Module.forRoot(configFromApp), /** 1. для NgModule - возвращает ModuleWithProviders и регистрирует конфиг через providers */
		ToolDynamicComponentAng15Module,
		ToolTemplatesAng15Module,
		ToolModalInfoAng15Module
	],
	providers: [ provideToolScreenConfig(
		{
			devices:
				{
					phoneMaxSize: 933,
					tabletMaxSize: 1366,
					desktopMaxSize: 1500
				},
			resizeDebounceMs: 100
		}) /** provideToolScreenConfig - 3. Функция-провайдер - экспортирует функцию, возвращающую массив провайдеров */
	],
	bootstrap: [ AppComponent ]
})

export class AppModule {}

/** 2. InjectionToken + useValue / useFactory - Создаёте токен в библиотеке, а приложение предоставляет его в providers (providers: []).
 * Это гибче, так как не привязано к модулю и работает со standalone-компонентами.
 */

