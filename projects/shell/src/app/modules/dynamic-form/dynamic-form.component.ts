import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';

import { FormState, IFieldModel } from 'tool-dynamic-form-ang15';

/**
 * Описание одного поля формы — единый источник истины для demoForm,
 * passportFormMaterial, passportFormZorro и passportFormPrime.
 */
type FieldConfig = Omit<IFieldModel, 'control' | 'fields'> & {
	defaultValue?: unknown;
	validators?: Array<ValidatorFn>;
	fields?: Array<FieldConfig>;
};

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

	public demoForm!: FormGroup;
	public demoFields: Array<IFieldModel> = [];

	public fieldsMaterial: Array<IFieldModel> = [];
	public fieldsZorro: Array<IFieldModel> = [];
	public fieldsPrime: Array<IFieldModel> = [];

	public passportFormMaterial!: FormGroup;
	public passportFormZorro!: FormGroup;
	public passportFormPrime!: FormGroup;

	public formState: FormState = { submitted: false };
	public formStateMaterial: FormState = { submitted: false };
	public formStateZorro: FormState = { submitted: false };
	public formStatePrime: FormState = { submitted: false };

	ngOnInit(): void {
		const configs = this.getFieldConfigs();

		this.demoForm = this.buildForm(configs);
		this.passportFormMaterial = this.buildForm(configs);
		this.passportFormZorro = this.buildForm(configs);
		this.passportFormPrime = this.buildForm(configs);

		this.demoForm.get('dateField')?.setValue(this.user.birthday); // '2026-11-19'
		this.demoForm.get('datetimeField')?.setValue(`${this.user.birthday}T00:00`);

		this.demoFields = this.buildFields(configs, this.demoForm);
		this.fieldsMaterial = this.buildFields(configs, this.passportFormMaterial);
		this.fieldsZorro = this.buildFields(configs, this.passportFormZorro);
		this.fieldsPrime = this.buildFields(configs, this.passportFormPrime);
	}

	/**
	 * Строит плоский FormGroup: все поля (включая вложенные в group)
	 * кладутся на верхний уровень, чтобы не терять ControlContainer.
	 */
	private buildForm(configs: Array<FieldConfig>): FormGroup {
		const controls: Record<string, FormControl> = {};

		const walk = (list: Array<FieldConfig>): void => {
			for (const cfg of list) {
				if (cfg.controlType === 'button' || cfg.controlType === 'label') continue;

				if (cfg.fields) {
					walk(cfg.fields);
					continue;
				}

				if (!cfg.fieldName) continue;

				controls[cfg.fieldName] = new FormControl(
					cfg.defaultValue ?? null,
					cfg.validators
				);
			}
		};

		walk(configs);
		return new FormGroup(controls);
	}

	/**
	 * Строит IFieldModel-массив, привязывая контролы из плоской формы.
	 * Для group рекурсивно спускается в cfg.fields, но контролы берёт
	 * всё равно с верхнего уровня формы.
	 */
	private buildFields(
		configs: Array<FieldConfig>,
		form: FormGroup
	): Array<IFieldModel> {
		return configs.map(cfg => {
			const field: IFieldModel = {
				controlType: cfg.controlType,
				label: cfg.label,
				fieldName: cfg.fieldName,
				name: cfg.name,
				placeholder: cfg.placeholder,
				classList: cfg.classList,
				options: cfg.options,
				canShowPassword: cfg.canShowPassword,
				onClick: cfg.onClick,
				control: cfg.fieldName
					? form.get(cfg.fieldName) as FormControl
					: new FormControl(),
			};

			if (cfg.fields) {
				field.fields = this.buildFields(cfg.fields, form);
			}

			return field;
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
		const forms = [this.passportFormMaterial, this.passportFormZorro, this.passportFormPrime];

		if (forms.some(f => f.invalid)) {
			this.formStateMaterial.submitted = true;
			this.formStateZorro.submitted = true;
			this.formStatePrime.submitted = true;
			forms.forEach(f => f.markAllAsTouched());
			console.log('Форма invalid');
			return;
		}
		console.log('Форма отправлена', this.passportFormMaterial.value);
	}

	onSave(): void {
		const forms = [this.passportFormMaterial, this.passportFormZorro, this.passportFormPrime];

		if (forms.some(f => f.invalid)) {
			this.formStateMaterial.submitted = true;
			this.formStateZorro.submitted = true;
			this.formStatePrime.submitted = true;
			forms.forEach(f => f.markAllAsTouched());
			console.log('Не сохранено');
			return;
		}
		console.log('Сохранить', this.passportFormMaterial.value);
	}

	onCancel(): void {
		this.resetAll();
	}

	private resetAll(): void {
		[this.demoForm, this.passportFormMaterial, this.passportFormZorro, this.passportFormPrime]
			.forEach(f => f.reset());

		this.formState.submitted = false;
		this.formStateMaterial.submitted = false;
		this.formStateZorro.submitted = false;
		this.formStatePrime.submitted = false;

		console.log('Сброс');
	}

	private getFieldConfigs(): Array<FieldConfig> {
		return [
			{
				fieldName: 'groupField',
				name: 'groupField',
				controlType: 'group',
				label: '',
				fields: [
					{
						controlType: 'button',
						label: 'Сохранить',
						classList: ['btn-save'],
						onClick: () => this.onSave(),
					},
					{
						controlType: 'button',
						label: 'Отмена',
						classList: ['btn-cancel'],
						onClick: () => this.onCancel(),
					},
				]
			},
			{
				controlType: 'button',
				label: 'Отправить',
				classList: ['form__field-button'],
				onClick: () => this.onSubmited(),
			},
			{
				fieldName: 'textField',
				name: 'textField',
				controlType: 'text',
				label: 'Текстовое поле (text)',
				placeholder: 'Введите текст',
				defaultValue: 'Мое текстовое поле',
				validators: [Validators.required],
			},
			{
				fieldName: 'textareaField',
				name: 'textareaField',
				classList: ['wide'],
				controlType: 'textarea',
				label: 'Многострочное (textarea)',
				defaultValue: 'Многострочный текст\nВторая строка',
				validators: [Validators.required],
			},
			{
				fieldName: 'numberField',
				name: 'numberField',
				controlType: 'number',
				label: 'Число (number)',
				defaultValue: 12345,
				validators: [Validators.required, Validators.pattern(/^-?\d*\.?\d*$/)],
			},
			{
				fieldName: 'passwordField',
				name: 'passwordField',
				controlType: 'password',
				label: 'Пароль (password)',
				defaultValue: 'secret123',
				validators: [Validators.required],
			},
			{
				fieldName: 'emailField',
				name: 'emailField',
				controlType: 'email',
				label: 'Email (email)',
				defaultValue: 'testexamplecom',
				validators: [Validators.required, Validators.email],
			},
			{
				fieldName: 'checkboxField',
				name: 'checkboxField',
				controlType: 'checkbox',
				label: 'Согласие (checkbox)',
				defaultValue: true,
			},
			{
				fieldName: 'selectField',
				name: 'selectField',
				controlType: 'select',
				label: 'Выпадающий список (select)',
				defaultValue: 'val2',
				options: [
					{ value: 'val1', name: 'Вариант 1' },
					{ value: 'val2', name: 'Вариант 2' },
					{ value: 'val3', name: 'Вариант 3' },
				],
			},
			{
				fieldName: 'radioField',
				name: 'radioField',
				controlType: 'radio',
				label: 'Радио (radio)',
				defaultValue: 'radio1',
				options: [
					{ value: 'radio1', name: 'Да' },
					{ value: 'radio2', name: 'Нет' },
				],
			},
			{
				fieldName: 'labelField',
				name: 'labelField',
				controlType: 'label',
				label: 'Это просто текст (label)',
			},
			{
				fieldName: 'autocompleteField',
				name: 'autocompleteField',
				controlType: 'autocomplete',
				label: 'Автокомплит (autocomplete)',
				defaultValue: '',
				options: [
					{ value: '1', name: 'Москва' },
					{ value: '2', name: 'Санкт-Петербург' },
					{ value: '3', name: 'Казань' },
				],
			},
			{
				fieldName: 'dateField',
				name: 'dateField',
				controlType: 'date',
				label: 'Дата (date)',
				placeholder: 'Выберите дату',
				defaultValue: new Date(),
				validators: [Validators.required],
			},
			{
				fieldName: 'datetimeField',
				name: 'datetimeField',
				controlType: 'datetimepicker',
				label: 'Дата и время (datetimepicker)',
				defaultValue: new Date(),
				validators: [Validators.required],
			},
		];
	}
}
