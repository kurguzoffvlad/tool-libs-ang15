import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppComponent } from './app.component'; // Импортируем ваш компонент

const routes: Routes = [
	{ path: '', component: AppComponent } // <-- Добавляем эту строку
];

@NgModule({
	imports: [RouterModule.forChild(routes)], // Оставляем forChild, так как это микрофронтенд
	exports: [RouterModule]
})
export class AppRoutingModule { }
