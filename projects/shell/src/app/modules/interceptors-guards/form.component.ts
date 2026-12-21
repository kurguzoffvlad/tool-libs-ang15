import { Component } from '@angular/core';
import { CanComponentDeactivate } from './can-deactivate.guard';

@Component({
	selector: 'app-form',
	template: `
		<h1>Форма</h1>
		<input [(ngModel)]="value" placeholder="Введите что-нибудь" />
		<p>Несохранённые данные: {{ value || '—' }}</p>
	`,
})
class FormComponent implements CanComponentDeactivate {
	value = '';

	canDeactivate(): boolean {
		if (this.value && !confirm('Есть несохранённые данные. Уйти?')) {
			return false;
		}

		return true;
	}
}

export default FormComponent
