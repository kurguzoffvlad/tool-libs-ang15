import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { FormState, IFieldModel } from 'tool-dynamic-form-ang15';
import { ContactForm, DemoForm } from './contact-form.interface';

@Component({
	selector: 'app-dynamic-form',
	templateUrl: './dynamic-form.component.html',
	styleUrls: ['./dynamic-form.component.scss']
})
export class DynamicFormComponent implements OnInit {
	/** Данные пользователя, используемые для предзаполнения полей формы */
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

	/** Корневая FormGroup динамической формы паспортных данных */
	public passportForm!: FormGroup;

	/** Состояние формы (например, флаг submitted для отображения ошибок) */
	public formState: FormState = { submitted: false };

	/** Описание полей динамической формы */
	public fields: Array<IFieldModel> = [];

	/** FormGroup демонстрационной формы со списком контактов (FormArray) */
	public demoForm!: FormGroup<DemoForm>;

	constructor(private fb: FormBuilder) {}

	ngOnInit(): void {
		this.initFields();
		this.passportForm = this.buildFormGroup(this.fields);

		// Предзаполнение полей дат из данных пользователя
		if (this.user.id !== '0') {
			this.fields.forEach(field => {
				if (field.fieldName === 'birthday') {
					field.control.setValue(this.user['birthday'] ? new Date(this.user['birthday']) : null);
				} else if (field.fieldName === 'passportDateIssue') {
					field.control.setValue(this.user['passportDateIssue'] ? new Date(this.user['passportDateIssue']) : null);
				}
			});
		}

		this.demoForm = this.fb.group<DemoForm>({
			title: this.fb.control('Список контактов', { nonNullable: true }),
			contacts: this.fb.array<FormGroup<ContactForm>>([])
		});

		this.addContact();
	}

	/**
	 * Рекурсивно строит FormGroup по описанию полей.
	 * Пропускает кнопки и label (у них нет контролов).
	 * Для групп создаёт вложенный FormGroup.
	 * @param fields - массив описаний полей
	 * @returns собранная FormGroup
	 */
	private buildFormGroup(fields: Array<IFieldModel>): FormGroup {
		const controls: Record<string, FormControl | FormGroup> = {};

		for (const field of fields) {
			if (field.controlType === 'button' || field.controlType === 'label') {
				continue;
			}
			if (field.fieldName) {
				controls[field.fieldName] = field.controlType === 'group'
					? this.buildFormGroup(field.fields ?? [])
					: field.control;
			}
		}

		return new FormGroup(controls);
	}

	/** Геттер для FormArray контактов внутри demoForm */
	get contacts(): FormArray<FormGroup<ContactForm>> {
		return this.demoForm.controls.contacts;
	}

	/** Добавляет новый контакт (FormGroup с полями name и email) в FormArray */
	addContact(): void {
		this.contacts.push(this.fb.group<ContactForm>({
			name: this.fb.control('', { validators: [Validators.required] }),
			email: this.fb.control('', { validators: [Validators.required, Validators.email] })
		}));
	}

	/**
	 * Удаляет контакт по индексу.
	 * Если контакт последний — сбрасывает его вместо удаления.
	 * @param index - индекс контакта в FormArray
	 */
	removeContact(index: number): void {
		if (this.contacts.length > 1) {
			this.contacts.removeAt(index);
		} else {
			this.contacts.at(0).reset();
		}
	}

	/** Отправка демонстрационной формы: логирует значение или помечает все поля touched */
	onSubmit(): void {
		if (this.demoForm.valid) {
			console.log('Данные формы:', this.demoForm.value);
		} else {
			this.demoForm.markAllAsTouched();
		}
	}

	/**
	 * Обработчик кнопки "Отправить" для паспортной формы.
	 * При невалидной форме выставляет submitted и помечает поля touched.
	 * @param event - событие клика
	 */
	onSubmited(): void {
		if (this.passportForm.invalid) {
			this.formState.submitted = true;
			this.passportForm.markAllAsTouched();
			return;
		}
		console.log('Форма отправлена', this.passportForm.value);
	}

	/**
	 * Обработчик кнопки "Сохранить" для паспортной формы.
	 * При невалидной форме выставляет submitted и помечает поля touched.
	 * @param event - событие клика
	 */
	onSave(): void {
		if (this.passportForm.invalid) {
			this.formState.submitted = true;
			this.passportForm.markAllAsTouched();
			return;
		}
		console.log('Сохранить', this.passportForm.value);
	}

	/**
	 * Обработчик кнопки "Отмена" — сбрасывает паспортную форму.
	 * @param event - событие клика
	 */
	onCancel(): void {
		this.passportForm.reset();
	}

	/** Инициализирует массив описаний полей динамической формы (демо-набор всех типов контролов) */
	public initFields() {
		this.fields = [
			// Группа кнопок "Сохранить" / "Отмена" (controlType: 'group')
			{
				controlType: 'group',
				fieldName: 'buttonsGroup',
				name: 'buttonsGroup',
				label: 'Действия',
				control: new FormControl(''),
				classList: ['form__field-group-buttons'],
				fields: [
					// Кнопка "Сохранить" (controlType: 'button')
					{
						controlType: 'button',
						label: 'Сохранить',
						control: new FormControl(),
						classList: ['btn-save'],
						onClick: () => this.onSave(),
					},
					// Кнопка "Отмена" (controlType: 'button')
					{
						controlType: 'button',
						label: 'Отмена',
						control: new FormControl(),
						classList: ['btn-cancel'],
						onClick: () => this.onCancel(),
					},
				],
			},
			// Кнопка "Отправить" (controlType: 'button')
			{
				controlType: 'button',
				label: 'Отправить',
				control: new FormControl(),
				classList: ['form__field-button'],
				onClick: () => this.onSubmited(),
			},
			// Текстовое поле (controlType: 'text')
			{
				control: new FormControl('Мое текстовое поле', [Validators.required]),
				fieldName: 'textField',
				name: 'textField',
				controlType: 'text',
				label: 'Текстовое поле (text)',
				placeholder: 'Введите текст'
			},
			// Многострочное текстовое поле (controlType: 'textarea')
			{
				control: new FormControl('Многострочный текст\nВторая строка', [Validators.required]),
				fieldName: 'textareaField',
				name: 'textareaField',
				classList: ['wide'],
				controlType: 'textarea',
				label: 'Многострочное (textarea)',
			},
			// Числовое поле (controlType: 'number')
			{
				control: new FormControl(12345, [Validators.required, Validators.pattern(/^-?\d*\.?\d*$/)]),
				fieldName: 'numberField',
				name: 'numberField',
				controlType: 'number',
				label: 'Число (number)',
			},
			// Поле пароля (controlType: 'password')
			{
				control: new FormControl('secret123', [Validators.required]),
				fieldName: 'passwordField',
				name: 'passwordField',
				controlType: 'password',
				label: 'Пароль (password)',
				canShowPassword: true
			},
			// Email-поле (controlType: 'email')
			{
				control: new FormControl('testexamplecom', [Validators.required, Validators.email]),
				fieldName: 'emailField',
				name: 'emailField',
				controlType: 'email',
				label: 'Email (email)',
			},
			// Чекбокс (controlType: 'checkbox')
			{
				control: new FormControl(true),
				fieldName: 'checkboxField',
				name: 'checkboxField',
				controlType: 'checkbox',
				label: 'Согласие (checkbox)',
			},
			// Выпадающий список (controlType: 'select')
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
			// Радиокнопки (controlType: 'radio')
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
			// Поле выбора даты (controlType: 'date')
			{
				control: new FormControl(new Date(), [Validators.required]),
				fieldName: 'dateField',
				name: 'dateField',
				controlType: 'date',
				label: 'Дата (date)',
				placeholder: 'Выберите дату'
			},
			// Вложенная группа полей (controlType: 'group')
			{
				control: new FormControl(''),
				fieldName: 'groupField',
				name: 'groupField',
				controlType: 'group',
				label: 'Группа (group)',
				fields: [
					// Вложенное текстовое поле (controlType: 'text')
					{
						control: new FormControl('Вложенное поле 1'),
						fieldName: 'nested1',
						name: 'nested1',
						controlType: 'text',
						label: 'Вложенный текст'
					}
				]
			},
			// Статичный label-текст (controlType: 'label')
			{
				control: new FormControl(''),
				fieldName: 'labelField',
				name: 'labelField',
				controlType: 'label',
				label: 'Это просто текст (label)',
			},
			// Поле с автодополнением (controlType: 'autocomplete')
			{
				control: new FormControl('', [Validators.required]),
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
			// Поле выбора даты и времени (controlType: 'datetimepicker')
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
