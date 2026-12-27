import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';

import { FormState, IFieldModel } from 'tool-dynamic-form-ang15';
import { ContactForm, DemoForm } from './contact-form.interface';

/**
 * Описание одного поля формы — единый источник истины для passportFormMaterial, passportFormZorro и demoForm.
 * Наследует все свойства IFieldModel, кроме `control` (контрол создаётся отдельно).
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
	/** Данные пользователя, используемые для предзаполнения формы. */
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
	public demoForm!: FormGroup<DemoForm>;

	/** Описания полей с контролами, привязанными к demoForm. */
	public demoFields: Array<IFieldModel> = [];

	/** Описания полей с контролами, привязанными к passportFormMaterial, passportFormZorro, passportFormPrime . */
	public fieldsMaterial: Array<IFieldModel> = [];
	public fieldsZorro: Array<IFieldModel> = [];
	public fieldsPrime: Array<IFieldModel> = [];

	/** Форма паспортных данных для колонок Material и NG-ZORRO. */
	public passportFormMaterial!: FormGroup;
	public passportFormZorro!: FormGroup;
	public passportFormPrime!: FormGroup;

	/** Состояние формы: флаг, что была попытка отправки (для показа ошибок). */
	public formState: FormState = { submitted: false };
	public formStateMaterial: FormState = { submitted: false };
	public formStateZorro: FormState = { submitted: false };
	public formStatePrime: FormState = { submitted: false };

	constructor(private fb: FormBuilder) {}

	/** Инициализация: строит поля, passportFormMaterial, passportFormZorro, passportFormPrime, demoForm и demoFields. */
	ngOnInit(): void {
		const configs = this.getFieldConfigs();

		// demoForm: контролы создаются через FormBuilder, demoFields ссылаются на них
		this.demoForm = this.buildDemoForm();

		this.demoFields = this.buildFields(
			configs,
			(cfg) => this.demoForm.get(cfg.fieldName!) as FormControl,
			this.demoForm
		);

		//=========================================
		// passportFormMaterial: контролы создаются из конфига
		this.fieldsMaterial = this.buildFields(configs, (cfg) =>
			new FormControl(cfg.defaultValue ?? null, cfg.validators)
		);

		this.passportFormMaterial = this.buildFormGroup(this.fieldsMaterial);

		//========================================
		// passportFormZorro: контролы создаются из конфига
		this.fieldsZorro = this.buildFields(configs, (cfg) =>
			new FormControl(cfg.defaultValue ?? null, cfg.validators)
		);

		this.passportFormZorro = this.buildFormGroup(this.fieldsZorro);

		//========================================
		// passportFormPrime: контролы создаются из конфига
		this.fieldsPrime = this.buildFields(configs, (cfg) =>
			new FormControl(cfg.defaultValue ?? null, cfg.validators)
		);

		this.passportFormPrime = this.buildFormGroup(this.fieldsPrime);
	}

	/**
	 * Строит массив IFieldModel из конфигов, подставляя контролы через фабрику.
	 * @param configs описания полей
	 * @param controlFactory фабрика контролов (для верхнего уровня)
	 * @param parentForm если передан — контролы берутся из этой FormGroup по fieldName
	 */
	private buildFields(
		configs: Array<FieldConfig>,
		controlFactory: (cfg: FieldConfig) => FormControl,
		parentForm?: FormGroup
	): Array<IFieldModel> {
		return configs.map(cfg => {
			// Копируем свойства IFieldModel, исключая служебные поля конфига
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
					? (parentForm ? parentForm.get(cfg.fieldName) as FormControl : controlFactory(cfg))
					: new FormControl(),
			};

			if (cfg.fields) {
				const subForm = cfg.fieldName && parentForm
					? parentForm.get(cfg.fieldName) as FormGroup
					: parentForm;
				field.fields = this.buildFields(cfg.fields, controlFactory, subForm);
			}

			return field;
		});
	}

	/**
	 * Рекурсивно строит FormGroup по описанию полей.
	 * Пропускает кнопки и label (у них нет контролов в форме).
	 * Для групп создаёт вложенный FormGroup.
	 * Для date-полей предзаполняет значения из user.
	 */
	private buildFormGroup(fields: Array<IFieldModel>): FormGroup {
		const controls: Record<string, FormControl | FormGroup> = {};

		for (const field of fields) {
			if (field.controlType === 'button' || field.controlType === 'label') continue;
			if (!field.fieldName) continue;

			// Предзаполнение дат из данных пользователя
			if (field.controlType === 'date' && this.user.id !== '0') {
				const value = this.user[field.fieldName as keyof typeof this.user];
				if (value) field.control.setValue(new Date(value));
			}

			controls[field.fieldName] = field.controlType === 'group'
				? this.buildFormGroup(field.fields ?? [])
				: field.control;
		}

		return new FormGroup(controls);
	}

	/**
	 * Строит demoForm — форму для колонки «Исходник HTML».
	 * Значения и валидаторы соответствуют getFieldConfigs().
	 */
	private buildDemoForm(): FormGroup<DemoForm> {
		const contact = (name: string, email: string): FormGroup<ContactForm> => this.fb.group<ContactForm>({
			name: this.fb.control(name, { validators: [Validators.required] }),
			email: this.fb.control(email, { validators: [Validators.required, Validators.email] }),
		});

		return this.fb.group<DemoForm>({
			title: this.fb.control('Список контактов', { nonNullable: true }),
			contact1: contact('Василий', 'kvg@gmail.ru'),
			contact2: contact('Иванович', 'test@example.com'),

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
	}

	/** Отправка demoForm: если валидна — логирует значение, иначе помечает поля touched. */
	onSubmit(): void {
		if (this.demoForm.valid) {
			console.log('Данные формы:', this.demoForm.value);
		} else {
			this.demoForm.markAllAsTouched();
		}
	}

	/** Отправка passportFormMaterial: если невалидна — показывает ошибки, иначе логирует значение. */
	onSubmited(): void {
		if (this.passportFormMaterial.invalid || this.passportFormZorro.invalid || this.passportFormPrime.invalid) {
			this.formStateMaterial.submitted = true;
			this.formStateZorro.submitted = true;
			this.formStatePrime.submitted = true;

			this.passportFormMaterial.markAllAsTouched();

			console.log('Форма invalid');

			return;
		}
		console.log('Форма отправлена', this.passportFormMaterial.value);
	}

	/** Сохранение passportFormMaterial: если невалидна — показывает ошибки, иначе логирует значение. */
	onSave(): void {
		if (this.passportFormMaterial.invalid || this.passportFormZorro.invalid || this.passportFormPrime.invalid) {
			this.formStateMaterial.submitted = true;
			this.formStateZorro.submitted = true;
			this.formStatePrime.submitted = true;

			this.passportFormMaterial.markAllAsTouched();

			console.log('Не сохранено');

			return;
		}
		console.log('Сохранить', this.passportFormMaterial.value);
	}

	/** Отмена: сбрасывает обе формы и состояние отправки. */
	onCancel(): void {
		this.resetAll();
	}

	/** Сбрасывает demoForm, passportFormMaterial и флаг submitted. */
	private resetAll(): void {
		this.demoForm.reset();

		this.passportFormMaterial.reset();
		this.passportFormZorro.reset();
		this.passportFormPrime.reset();

		this.formStateMaterial.submitted = false;
		this.formStateZorro.submitted = false;
		this.formStatePrime.submitted = false;

		console.log('Сброс');
	}

	/**
	 * Единое описание полей формы.
	 * Используется для построения и passportForm, и demoForm.
	 */
	private getFieldConfigs(): Array<FieldConfig> {
		return [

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
			// Вложенная группа полей
			{
				fieldName: 'groupField',
				name: 'groupField',
				controlType: 'group',
				label: 'Группа (group)',
				fields: [
					{
						fieldName: 'nested1',
						name: 'nested1',
						controlType: 'text',
						label: 'Вложенный текст',
						defaultValue: 'Вложенное поле 1',
					},
				],
			},
			// Статичный label-текст
			{
				fieldName: 'labelField',
				name: 'labelField',
				controlType: 'label',
				label: 'Это просто текст (label)',
			},
			// Поле с автодополнением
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
			// Поле выбора даты и времени
			{
				fieldName: 'datetimeField',
				name: 'datetimeField',
				controlType: 'datetimepicker',
				label: 'Дата и время (datetimepicker)',
				defaultValue: new Date(),
			},
		];
	}
}
