import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { FormState, IFieldModel } from 'tool-dynamic-form-ang15';
import { ContactForm, DemoForm } from './contact-form.interface';

@Component({
	selector: 'app-dynamic-form',
	templateUrl: './dynamic-form.component.html',
	styleUrls: ['./dynamic-form.component.scss']
})
export class DynamicFormComponent implements OnInit {
	public user = {
		id: 'string',
		login: 'логин',
		firstName: 'Василий',
		middleName: 'Иванович',
		lastName: 'Алибабаев',
		externalId: 'externalId',
		postExternal: 'postExternal',
		roleId: 'roleId',
		birthday: '2026-11-19',
		male: 'true',
		passportNumber: '123456789',
		passportDateIssue: '2026-11-19',
		passportPlaceIssue: 'Саранск',
		passportSubdivisionCode: '033',
		status: 'status',
		lockDate: '2026-11-19',
		creationDate: '2026-11-19',
		password: 'password',
		email: 'kvg@gmail.ru',
		placeOfBirth: 'placeOfBirth',
		additionalPermissions: 'additionalPermissions',
	};

	public fields: Array<IFieldModel> = [];
	public passportForm!: FormGroup;
	public formState: FormState = { submitted: false };

	public demoForm!: FormGroup<DemoForm>;
	public demoFields: Array<IFieldModel> = [];

	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.initFields();

		this.passportForm = this.buildFormGroup(this.fields);

		this.initDemoForm();
	}

	/**
	 * Рекурсивно строит FormGroup по описанию полей.
	 * Пропускает кнопки и label (у них нет контролов).
	 * Для групп создаёт вложенный FormGroup.
	 * Заодно заполняет поля дат из данных пользователя.
	 */
	private buildFormGroup(fields: Array<IFieldModel>): FormGroup {
		const controls: Record<string, FormControl | FormGroup> = {};

		for (const field of fields) {
			if (field.controlType === 'button' || field.controlType === 'label') {
				continue;
			}
			if (field.fieldName) {
				// Предзаполнение дат из данных пользователя
				if (this.user.id !== '0') {
					if (field.fieldName === 'birthday') {
						field.control.setValue(this.user['birthday'] ? new Date(this.user['birthday']) : null);
					} else if (field.fieldName === 'passportDateIssue') {
						field.control.setValue(this.user['passportDateIssue'] ? new Date(this.user['passportDateIssue']) : null);
					}
				}

				controls[field.fieldName] = field.controlType === 'group'
					? this.buildFormGroup(field.fields ?? [])
					: field.control;
			}
		}

		return new FormGroup(controls);
	}

	/**
	 * Инициализирует demoForm и demoFields на основе тех же описаний полей,
	 * что и passportForm, но с контролами из demoForm.
	 */
	private initDemoForm(): void {
		const contactFactory = (name: string, email: string): FormGroup<ContactForm> => this.fb.group<ContactForm>({
			name: this.fb.control(name, { validators: [Validators.required] }),
			email: this.fb.control(email, { validators: [Validators.required, Validators.email] })
		});

		this.demoForm = this.fb.group<DemoForm>({
			title: this.fb.control('Список контактов', { nonNullable: true }),
			contact1: contactFactory('Василий', 'kvg@gmail.ru'),
			contact2: contactFactory('Иванович', 'test@example.com'),

			textField: this.fb.control('Мое текстовое поле', { validators: [Validators.required] }),
			textareaField: this.fb.control('Многострочный текст\nВторая строка', { validators: [Validators.required] }),
			numberField: this.fb.control(12345, { validators: [Validators.required] }),
			passwordField: this.fb.control('secret123', { validators: [Validators.required] }),
			emailField: this.fb.control('testexamplecom', { validators: [Validators.required, Validators.email] }),
			checkboxField: this.fb.control(true),
			selectField: this.fb.control('val2'),
			radioField: this.fb.control('radio1'),
			dateField: this.fb.control(new Date(), { validators: [Validators.required] }),
			groupField: this.fb.group({ nested1: this.fb.control('Вложенное поле 1') }),
			labelField: this.fb.control(''),
			autocompleteField: this.fb.control(''),
			datetimeField: this.fb.control(new Date()),
		});

		// demoFields = копия fields, но с контролами из demoForm
		this.demoFields = this.cloneFieldsForDemo(this.fields, this.demoForm);
	}

	/** Клонирует описание полей, подставляя контролы из demoForm */
	private cloneFieldsForDemo(fields: Array<IFieldModel>, form: FormGroup): Array<IFieldModel> {
		return fields.map(field => {
			const cloned: IFieldModel = { ...field };

			if (field.fieldName && form.get(field.fieldName)) {
				cloned.control = form.get(field.fieldName) as FormControl;
			}

			if (field.fields) {
				const subForm = field.fieldName ? form.get(field.fieldName) as FormGroup : form;
				cloned.fields = this.cloneFieldsForDemo(field.fields, subForm);
			}

			return cloned;
		});
	}

	onSubmit(): void {
		if (this.demoForm.valid) {
			console.log('Данные формы:', this.demoForm.value);
		} else {
			this.demoForm.markAllAsTouched();
		}
	}

	onSubmited(): void {
		if (this.passportForm.invalid) {
			this.formState.submitted = true;
			this.passportForm.markAllAsTouched();
			return;
		}
		console.log('Форма отправлена', this.passportForm.value);
	}

	onSave(): void {
		if (this.passportForm.invalid) {
			this.formState.submitted = true;
			this.passportForm.markAllAsTouched();
			return;
		}
		console.log('Сохранить', this.passportForm.value);
	}

	onCancel(): void {
		this.demoForm.reset();
		this.passportForm.reset();
	}

	/** Инициализирует массив описаний полей динамической формы */
	public initFields() {
		this.fields = [
			// Кнопка "Сохранить"
			{
				controlType: 'button',
				label: 'Сохранить',
				control: new FormControl(),
				classList: ['btn-save'],
				onClick: () => this.onSave(),
			},
			// Кнопка "Отмена"
			{
				controlType: 'button',
				label: 'Отмена',
				control: new FormControl(),
				classList: ['btn-cancel'],
				onClick: () => this.onCancel(),
			},
			// Кнопка "Отправить"
			{
				controlType: 'button',
				label: 'Отправить',
				control: new FormControl(),
				classList: ['form__field-button'],
				onClick: () => this.onSubmited(),
			},
			// Текстовое поле
			{
				control: new FormControl('Мое текстовое поле', [Validators.required]),
				fieldName: 'textField',
				name: 'textField',
				controlType: 'text',
				label: 'Текстовое поле (text)',
				placeholder: 'Введите текст'
			},
			// Многострочное текстовое поле
			{
				control: new FormControl('Многострочный текст\nВторая строка', [Validators.required]),
				fieldName: 'textareaField',
				name: 'textareaField',
				classList: ['wide'],
				controlType: 'textarea',
				label: 'Многострочное (textarea)',
			},
			// Числовое поле
			{
				control: new FormControl(12345, [Validators.required, Validators.pattern(/^-?\d*\.?\d*$/)]),
				fieldName: 'numberField',
				name: 'numberField',
				controlType: 'number',
				label: 'Число (number)',
			},
			// Поле пароля
			{
				control: new FormControl('secret123', [Validators.required]),
				fieldName: 'passwordField',
				name: 'passwordField',
				controlType: 'password',
				label: 'Пароль (password)',
				canShowPassword: true
			},
			// Email-поле
			{
				control: new FormControl('testexamplecom', [Validators.required, Validators.email]),
				fieldName: 'emailField',
				name: 'emailField',
				controlType: 'email',
				label: 'Email (email)',
			},
			// Чекбокс
			{
				control: new FormControl(true),
				fieldName: 'checkboxField',
				name: 'checkboxField',
				controlType: 'checkbox',
				label: 'Согласие (checkbox)',
			},
			// Выпадающий список
			{
				control: new FormControl('val2'),
				fieldName: 'selectField',
				name: 'selectField',
				controlType: 'select',
				label: 'Выпадающий список (select)',
				options: [
					{ value: 'val1', name: 'Вариант 1' },
					{ value: 'val2', name: 'Вариант 2' },
					{ value: 'val3', name: 'Вариант 3' }
				]
			},
			// Радиокнопки
			{
				control: new FormControl('radio1'),
				fieldName: 'radioField',
				name: 'radioField',
				controlType: 'radio',
				label: 'Радио (radio)',
				options: [
					{ value: 'radio1', name: 'Да' },
					{ value: 'radio2', name: 'Нет' }
				]
			},
			// Поле выбора даты
			{
				control: new FormControl(new Date(), [Validators.required]),
				fieldName: 'dateField',
				name: 'dateField',
				controlType: 'date',
				label: 'Дата (date)',
				placeholder: 'Выберите дату'
			},
			// Вложенная группа полей
			{
				control: new FormControl(''),
				fieldName: 'groupField',
				name: 'groupField',
				controlType: 'group',
				label: 'Группа (group)',
				fields: [
					{
						control: new FormControl('Вложенное поле 1'),
						fieldName: 'nested1',
						name: 'nested1',
						controlType: 'text',
						label: 'Вложенный текст'
					}
				]
			},
			// Статичный label-текст
			{
				control: new FormControl(''),
				fieldName: 'labelField',
				name: 'labelField',
				controlType: 'label',
				label: 'Это просто текст (label)',
			},
			// Поле с автодополнением
			{
				control: new FormControl(''),
				fieldName: 'autocompleteField',
				name: 'autocompleteField',
				controlType: 'autocomplete',
				label: 'Автокомплит (autocomplete)',
				options: [
					{ value: '1', name: 'Москва' },
					{ value: '2', name: 'Санкт-Петербург' },
					{ value: '3', name: 'Казань' }
				]
			},
			// Поле выбора даты и времени
			{
				control: new FormControl(new Date()),
				fieldName: 'datetimeField',
				name: 'datetimeField',
				controlType: 'datetimepicker',
				label: 'Дата и время (datetimepicker)',
			}
		];
	}
}
