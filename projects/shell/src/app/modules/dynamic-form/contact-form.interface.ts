import { FormControl, FormGroup } from '@angular/forms';

export interface ContactForm {
	name: FormControl<string | null>;
	email: FormControl<string | null>;
}

export interface DemoForm {
	title: FormControl<string | null>;
	contact1: FormGroup<ContactForm>;
	contact2: FormGroup<ContactForm>;

	// остальные поля, аналогичные Material
	textField: FormControl<string | null>;
	textareaField: FormControl<string | null>;
	numberField: FormControl<number | null>;
	passwordField: FormControl<string | null>;
	emailField: FormControl<string | null>;
	checkboxField: FormControl<boolean | null>;
	selectField: FormControl<string | null>;
	radioField: FormControl<string | null>;
	dateField: FormControl<Date | null>;
	groupField: FormGroup<{ nested1: FormControl<string | null> }>;
	labelField: FormControl<string | null>;
	autocompleteField: FormControl<string | null>;
	datetimeField: FormControl<Date | null>;
}
