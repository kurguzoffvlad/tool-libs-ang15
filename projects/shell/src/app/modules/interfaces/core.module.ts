import { NgModule } from "@angular/core";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import ru from '@angular/common/locales/ru';
import { registerLocaleData } from '@angular/common';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE } from "@angular/material/core";

import { MaterialModule } from "./material/material.module";
import { MY_DATE_FORMATS } from "./material/date-formats";

import { NgZorroModule } from "./ng-zorro/ng-zorro.module";
import { NZ_I18N, ru_RU } from "ng-zorro-antd/i18n";

registerLocaleData(ru); // <-- ОБЯЗАТЕЛЬНО для датапикера в NgZorroModule

@NgModule({
	imports: [
		MaterialModule,
		NgZorroModule,
		BrowserAnimationsModule,   // анимации Material (без них компоненты не работают)
	],
	providers: [
		{ provide: NZ_I18N, useValue: ru_RU },
		{ provide: MAT_DATE_LOCALE, useValue: 'ru-RU' },
		{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }
	]
})
export class UiConfigModule {}

// за PrimeNG в этом файле ничего не отвечает, и добавлять его сюда не нужно.
// Если вам нужна локализация PrimeNG (русский язык в календаре и т.д.),
// это настраивается отдельно через PrimeNGConfig в AppComponent (или через APP_INITIALIZER),
// D:\_libs\tool-libs-ang15\angular.json
// "styles": [
// 	"node_modules/primeicons/primeicons.css",
// 	"node_modules/primeng/resources/themes/lara-light-blue/theme.css",
// 	"node_modules/primeng/resources/primeng.min.css",
// 	"node_modules/primeflex/primeflex.scss",
// ],
