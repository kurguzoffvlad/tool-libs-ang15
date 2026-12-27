import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';

import { FormState, IFieldModel } from 'tool-dynamic-form-ang15';

/**
 * Описание одного поля формы — единый источник истины для demoForm,
 * passportFormMaterial, passportFormZorro и passportFormPrime.
 */
type FieldConfig = Omit<IFieldModel, 'control' | 'fields'> & {
	/** Значение по умолчанию для контрола. */
	defaultValue?: unknown;
	/** Валидаторы контрола. */
	validators?: Array<ValidatorFn>;
	/** Вложенные поля (для controlType === 'group'). */
	fields?: Array<FieldConfig>;
};

@Component({
	selector: 'app-dynamic-form',
	templateUrl: './dynamic-form.component.html',
	styleUrls: ['./dynamic-form.component.scss']
})
export class DynamicFormComponent implements OnInit {
	/** Данные пользователя, используемые для предзаполнения полей формы. */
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

	/** Форма для колонки «Исходник HTML» (нативные элементы). */
	public demoForm!: FormGroup;

	/** Описания полей с контролами, привязанными к demoForm. */
	public demoFields: Array<IFieldModel> = [];

	/** Описания полей с контролами, привязанными к passportFormMaterial, passportFormZorro, passportFormPrime. */
	public fieldsMaterial: Array<IFieldModel> = [];
	public fieldsZorro: Array<IFieldModel> = [];
	public fieldsPrime: Array<IFieldModel> = [];

	/** Формы паспортных данных для колонок Material, NG-ZORRO, PRIME-NG. */
	public passportFormMaterial!: FormGroup;
	public passportFormZorro!: FormGroup;
	public passportFormPrime!: FormGroup;

	/** Состояния форм: флаги, что была попытка отправки (для показа ошибок). */
	public formState: FormState = { submitted: false };
	public formStateMaterial: FormState = { submitted: false };
	public formStateZorro: FormState = { submitted: false };
	public formStatePrime: FormState = { submitted: false };

	/** Инициализация: строит все 4 формы и описания полей однотипно из конфига. */
	ngOnInit(): void {
		const configs = this.getFieldConfigs();

		// Все 4 формы строятся одинаково — из конфига
		this.demoForm = this.buildForm(configs);
		this.passportFormMaterial = this.buildForm(configs);
		this.passportFormZorro = this.buildForm(configs);
		this.passportFormPrime = this.buildForm(configs);

		// Предзаполнение нативных date/datetime полей (строки в формате HTML)
		this.demoForm.get('dateField')?.setValue(this.user.birthday); // '2026-11-19'
		this.demoForm.get('datetimeField')?.setValue(`${this.user.birthday}T00:00`);

		// Поля для каждой формы строятся одинаково: контролы берутся из своей FormGroup
		this.demoFields = this.buildFields(configs, this.demoForm);
		this.fieldsMaterial = this.buildFields(configs, this.passportFormMaterial);
		this.fieldsZorro = this.buildFields(configs, this.passportFormZorro);
		this.fieldsPrime = this.buildFields(configs, this.passportFormPrime);
	}

	/**
	 * Строит плоский FormGroup: все поля (включая вложенные в group)
	 * кладутся на верхний уровень, чтобы не терять ControlContainer.
	 * Кнопки и label пропускаются (у них нет контролов).
	 */
	private buildForm(configs: Array<FieldConfig>): FormGroup {
		const controls: Record<string, FormControl> = {};

		/** Рекурсивный обход конфигов: спускается в group и собирает контролы. */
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

	/** Отправка demoForm: если валидна — логирует значение, иначе помечает поля touched. */
	onSubmit(): void {
		if (this.demoForm.valid) {
			console.log('Данные формы:', this.demoForm.value);
		} else {
			this.demoForm.markAllAsTouched();
		}
	}

	/** Отправка паспортных форм: если невалидна — показывает ошибки, иначе логирует значение. */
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

	/** Сохранение паспортных форм: если невалидна — показывает ошибки, иначе логирует значение. */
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

	/** Отмена: сбрасывает все формы и состояние отправки. */
	onCancel(): void {
		this.resetAll();
	}

	/** Сбрасывает все формы и флаги submitted. */
	private resetAll(): void {
		[this.demoForm, this.passportFormMaterial, this.passportFormZorro, this.passportFormPrime]
			.forEach(f => f.reset());

		this.formState.submitted = false;
		this.formStateMaterial.submitted = false;
		this.formStateZorro.submitted = false;
		this.formStatePrime.submitted = false;

		console.log('Сброс');
	}

	/**
	 * Единое описание полей формы.
	 * Используется для построения всех форм (demo, Material, Zorro, Prime).
	 */
	private getFieldConfigs(): Array<FieldConfig> {
		return [
			// Группа с кнопками «Сохранить» и «Отмена»
			{
				fieldName: 'groupField',
				name: 'groupField',
				controlType: 'group',
				label: '',
				fields: [
					// Кнопка «Сохранить»
					{
						controlType: 'button',
						label: 'Сохранить',
						classList: ['btn-save'],
						onClick: () => this.onSave(),
					},
					// Кнопка «Отмена»
					{
						controlType: 'button',
						label: 'Отмена',
						classList: ['btn-cancel'],
						onClick: () => this.onCancel(),
					},
				]
			},
			// Кнопка «Отправить»
			{
				controlType: 'button',
				label: 'Отправить',
				classList: ['form__field-button'],
				onClick: () => this.onSubmited(),
			},
			// Текстовое поле
			{
				fieldName: 'textField',
				name: 'textField',
				controlType: 'text',
				label: 'Текстовое поле (text)',
				placeholder: 'Введите текст',
				defaultValue: 'Мое текстовое поле',
				validators: [Validators.required],
			},
			// Многострочное текстовое поле
			{
				fieldName: 'textareaField',
				name: 'textareaField',
				classList: ['wide'],
				controlType: 'textarea',
				label: 'Многострочное (textarea)',
				defaultValue: 'Многострочный текст\nВторая строка',
				validators: [Validators.required],
			},
			// Числовое поле
			{
				fieldName: 'numberField',
				name: 'numberField',
				controlType: 'number',
				label: 'Число (number)',
				defaultValue: 12345,
				validators: [Validators.required, Validators.pattern(/^-?\d*\.?\d*$/)],
			},
			// Поле пароля
			{
				fieldName: 'passwordField',
				name: 'passwordField',
				controlType: 'password',
				label: 'Пароль (password)',
				defaultValue: 'secret123',
				validators: [Validators.required],
			},
			// Email-поле
			{
				fieldName: 'emailField',
				name: 'emailField',
				controlType: 'email',
				label: 'Email (email)',
				defaultValue: 'testexamplecom',
				validators: [Validators.required, Validators.email],
			},
			// Чекбокс
			{
				fieldName: 'checkboxField',
				name: 'checkboxField',
				controlType: 'checkbox',
				label: 'Согласие (checkbox)',
				defaultValue: true,
			},
			// Выпадающий список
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
			// Радиокнопки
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
			// Статичный label-текст
			{
				fieldName: 'labelField',
				name: 'labelField',
				controlType: 'label',
				label: 'Это просто текст (label)',
			},
			// Поле с автодополнением (нативный datalist)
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
			// Поле выбора даты
			{
				fieldName: 'dateField',
				name: 'dateField',
				controlType: 'date',
				label: 'Дата (date)',
				placeholder: 'Выберите дату',
				defaultValue: new Date(),
				validators: [Validators.required],
			},
			// Поле выбора даты и времени
			{
				fieldName: 'datetimeField',
				name: 'datetimeField',
				controlType: 'datetimepicker',
				label: 'Дата и время (datetimepicker)',
				defaultValue: new Date(),
				validators: [Validators.required],
			},
			// Вторая группа с кнопками
			{
				fieldName: 'groupField2',
				name: 'groupField2',
				controlType: 'group',
				label: '',
				fields: [
					{
						controlType: 'button',
						label: 'Действие 1',
						classList: ['btn-save'],
						onClick: () => console.log('Действие 1'),
					},
					{
						controlType: 'button',
						label: 'Действие 2',
						classList: ['btn-cancel'],
						onClick: () => console.log('Действие 2'),
					},
				]
			},
		];
	}
}
