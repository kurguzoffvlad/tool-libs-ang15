# Микрофронтенд `mfe1`

Этот проект представляет собой удаленное приложение (Remote), созданное с использованием **Webpack Module Federation** и **Angular 15**. 

## 📌 1. Как создать (если нужно с нуля)

Если вы хотите создать аналогичный микрофронтенд в этом монорепозитории, выполните следующие шаги в корне проекта:

1. **Сгенерируйте приложение:**
   ```bash
   ng generate application mfe1 --routing --style=scss --skip-tests
   ```
2. **Добавьте поддержку Module Federation (настройка как Remote):**
   ```bash
   ng add @angular-architects/module-federation --project mfe1 --port 4201 --type remote
   ```
3. **Настройте `webpack.config.js`:**
   В файле `projects/mfe1/webpack.config.js` укажите, какие модули вы хотите отдавать наружу в секции `exposes`, и явно пропишите `shared` (аналогично `shell`, чтобы избежать конфликтов версий Angular):
   ```javascript
   exposes: {
       './Component': './projects/mfe1/src/app/app.component.ts',
       './ConfigModule': './projects/mfe1/src/app/config/config.module.ts',
       './AppModule': './projects/mfe1/src/app/app.module.ts',
   },
   shared: share({
       "@angular/core": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
       "@angular/common": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
       "@angular/common/http": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
       "@angular/router": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
   })
   ```
4. **Настройте `shell` (Хост):**
   В файле `projects/shell/webpack.config.js` добавьте ссылку на этот микрофронтенд:
   ```javascript
   remotes: {
       "mfe1": "http://localhost:4201/remoteEntry.js",
   }
   ```

---

## 🚀 2. Как использовать

### Запуск для разработки
Так как это микрофронтенд, его нельзя просто запустить и увидеть в составе хоста. Нужно запустить **два терминала**:

*   **Терминал 1 (Remote):**
	```bash
	ng serve mfe1 --port 4201
	```
*   **Терминал 2 (Host/Shell):**
	```bash
	ng serve shell --port 4200
	```

После запуска приложение `mfe1` будет доступно изолированно по адресу `http://localhost:4201`, а в составе основного приложения — по адресу `http://localhost:4200/tool-microfrontend`.

### Как загрузить модуль в `shell` (Динамическая конфигурация)
В проекте настроена **динамическая загрузка URL** микрофронтенда. Это позволяет менять адрес `remoteEntry.js` без пересборки приложения (например, при деплое на разные стенды).

1. **Файл конфигурации:**
   Адреса хранятся в `projects/shell/src/assets/mfe-manifest.json`:
   ```json
   {
       "mfe1": "http://localhost:4201/remoteEntry.js"
   }
   ```
2. **Сервис загрузки:**
   `MfeConfigService` загружает этот JSON при старте приложения (через `APP_INITIALIZER` в `app.module.ts`) и сохраняет адрес в глобальную переменную `window.__MFE_REMOTE_ENTRY__`.
3. **Маршрутизация:**
   В `app-routing.module.ts` URL берется из этой переменной и передается в `loadRemoteModule`:
   ```typescript
   {
       path: 'tool-microfrontend',
       loadChildren: () => {
           const remoteUrl = (window as any).__MFE_REMOTE_ENTRY__;
           if (!remoteUrl) return Promise.reject('URL not found');
           
           return loadRemoteModule({
               type: 'module',
               remoteEntry: remoteUrl,
               exposedModule: './ConfigModule',
           }).then((m) => m.ConfigModule);
       },
   }
   ```

### Отладка (Debugging)
Главная фишка микрофронтендов — возможность отладки исходного кода.
1. Откройте `http://localhost:4200/tool-microfrontend`.
2. Нажмите `F12` -> вкладка **Sources**.
3. В дереве файлов найдите `webpack://` -> `./projects/mfe1/src/app/...`
4. Вы можете ставить брейкпоинты прямо в `.ts` файлах `mfe1`, находясь в контексте `shell`.

---

## 🧩 3. Как расширять

### Добавление нового модуля/компонента
1. Сгенерируйте модуль в `mfe1` (например, `ng g m new-feature --project=mfe1`).
2. Настройте его роутинг (как в `ConfigRoutingModule`).
3. Добавьте его в `exposes` в `projects/mfe1/webpack.config.js`:
   ```javascript
   './NewFeatureModule': './projects/mfe1/src/app/new-feature/new-feature.module.ts',
   ```
4. В `shell` добавьте новый маршрут, который загрузит `./NewFeatureModule` (по аналогии с `tool-microfrontend`).
5. **ВАЖНО:** Перезапустите оба терминала (`Ctrl+C` -> `ng serve`), так как Webpack не подхватывает изменения в конфигурации федерации на лету.

### Добавление общих библиотек (Shared)
Если `shell` и `mfe1` должны использовать одну и ту же библиотеку (например, `tool-dom-ang15`), ее нужно добавить в `shared` в `webpack.config.js` **обоих** проектов:
```javascript
shared: share({
    "tool-dom-ang15": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
    // ... другие библиотеки
})
```
*Примечание: Если версии библиотек не совпадут, Module Federation выдаст ошибку в консоли при загрузке.*

### Передача данных между `shell` и `mfe1`
Для обмена данными между микрофронтендами используйте:
1. **Параметры URL** (RouterParams) — для передачи простых идентификаторов.
2. **Глобальные сервисы (Singleton)** через `shared` — если сервис экспортируется из общей библиотеки.
3. **PostMessage API** или **Custom Events** — для слабосвязанных компонентов.

#### Пример использования Custom Events (3 шага)

**1. Отправка события из `mfe1`**
В компоненте микрофронтенда создаем и отправляем нативное событие:
```typescript
// projects/mfe1/src/app/config/config.component.ts
import { Component } from '@angular/core';

@Component({
	selector: 'app-config',
	template: `<button (click)="notifyShell()">Сохранить в mfe1</button>`
})
export class ConfigComponent {
	notifyShell() {
		// 1. Создаем кастомное событие
		const customEvent = new CustomEvent('mfe1-saved', {
			detail: { message: 'Данные из mfe1 успешно сохранены!', timestamp: Date.now() },
			bubbles: true, // Важно! Позволяет событию "всплывать" вверх по DOM-дереву
			composed: true // Позволяет событию проходить сквозь границы Shadow DOM (если они есть)
		});
		// 2. Отправляем его от какого-нибудь элемента (или от window/document)
		window.dispatchEvent(customEvent);
	}
}
```

**2. Подписка на событие в `shell`**
В главном компоненте хоста слушаем это событие:

```typescript
// projects/shell/src/app/app.component.ts
import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({...})
export class AppComponent implements OnInit, OnDestroy {
	// Важно сохранить ссылку на функцию, чтобы потом отписаться
	private mfe1Handler = (event: Event) => {
		const customEvent = event as CustomEvent;
		console.log('Shell получил:', customEvent.detail);
		alert(customEvent.detail.message); // Показываем уведомление
	};

	ngOnInit() {
		// Подписываемся на событие
		window.addEventListener('mfe1-saved', this.mfe1Handler);
	}

	ngOnDestroy() {
		// Обязательно отписываемся, чтобы не было утечек памяти!
		window.removeEventListener('mfe1-saved', this.mfe1Handler);
	}
}
```

**3. Обмен данными в обратную сторону**
`shell` также может отправлять события для `mfe1`:
```typescript
// В shell:
window.dispatchEvent(new CustomEvent('theme-changed', { detail: 'dark' }));

// В mfe1:
window.addEventListener('theme-changed', (e: any) => {
   console.log('mfe1 переключил тему на:', e.detail);
});
```

### Работа с Production
Для сборки используйте команду:
```bash
ng build mfe1 --configuration production
```
В продакшене адрес `remoteEntry.js` не должен быть захардкожен как `localhost`. Именно для этого у нас настроен `mfe-manifest.json`. При деплое на сервер вам достаточно заменить URL в этом файле на боевой (например, `https://mfe1.yourcompany.com/remoteEntry.js`), и пересобирать сам код Angular **не потребуется**.

> *При попытке коммита Husky может блокировать изменения из-за предупреждений ESLint в файлах `webpack.config.js`. Это решается добавлением флага `--no-warn-ignored` в `package.json` (в секцию `lint-staged`) или удалением устаревшего `.eslintignore`.*
