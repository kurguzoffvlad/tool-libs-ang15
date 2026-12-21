Учебный модуль Angular 15, демонстрирующий **HTTP-интерсепторы**, **гарды маршрутизации** и ручное управление индикатором загрузки.

## Быстрый старт

Модуль подключается лениво по маршруту `/tool-interceptors-guards`:

```typescript
{
  path: 'tool-interceptors-guards',
  loadChildren: () =>
    import('./modules/interceptors-guards/interceptors-guards.module')
      .then(m => m.InterceptorsGuardsModule),
}
```

Откройте: `http://localhost:4200/tool-interceptors-guards`

## Состав модуля

### Компоненты
| Файл | Назначение |
|---|---|
| `interceptors-guards.component.*` | Корневой компонент: навигация + показ ошибок (`ErrorService`) |
| `home.component.ts` | Кнопки 400/401/403/404/500; реальные запросы + ручной `loading` |
| `login.component.ts` | «Вход» — записывает `token` и `role` в `localStorage` |
| `admin.component.ts` | Доступна только роли `admin` |
| `form.component.ts` | Форма с несохранёнными данными — демо `CanDeactivate` |

### Интерсепторы
| Файл | Что делает |
|---|---|
| `auth.interceptor.ts` | Добавляет `Authorization: Bearer <token>` |
| `loading.interceptor.ts` | Счётчик `LoadingService` через `finalize` |
| `error.interceptor.ts` | Ловит `HttpErrorResponse`, кладёт текст в `ErrorService`, при `401` — чистит токен и редиректит |
| `mock-error.interceptor.ts` | Тестовый: `/mock/{code}` → `HttpErrorResponse` с нужным статусом (задержка 300 мс) |

### Гарды
| Файл | Что проверяет |
|---|---|
| `auth.guard.ts` | Наличие `token`; иначе → `/{module}/login` |
| `role.guard.ts` | `route.data.role` === `localStorage.role`; иначе → `/{module}/home` |
| `can-deactivate.guard.ts` | `component.canDeactivate()` |

### Сервисы
| Файл | Назначение |
|---|---|
| `loading.service.ts` | `isLoading$` + счётчик; скрытие через 500 мс |
| `error.service.ts` | `message$`, авто-скрытие через 3 с |

## Маршруты

| Путь | Компонент | Гарды |
|---|---|---|
| `/tool-interceptors-guards/login` | `LoginComponent` | — |
| `/tool-interceptors-guards/home` | `HomeComponent` | `AuthGuard` |
| `/tool-interceptors-guards/admin` | `AdminComponent` | `AuthGuard`, `RoleGuard` (`role: 'admin'`) |
| `/tool-interceptors-guards/form` | `FormComponent` | `AuthGuard`, `CanDeactivateGuard` |
| `/tool-interceptors-guards` | редирект на `home` | — |

## Как это работает

### 1. `HomeComponent` — ручное управление `loading` и ошибками

`HTTP_INTERCEPTORS`, зарегистрированные в lazy-модуле, **не попадают** в уже созданный `HttpClient` из `AppModule`. Поэтому в `HomeComponent`:

- `loading.show()` перед запросом;
- `loading.hide()` и `errorService.set(...)` в `next`/`error`;
- при `401` — очистка `localStorage` и редирект на `login`.

### 2. `LoadingService` — минимум 500 мс

`hide()` ставит таймер на 500 мс, чтобы `<p>Загрузка...</p>` гарантированно отрисовался даже при быстром/ошибочном ответе.

### 3. Интерсепторы в `InterceptorsGuardsModule`

Регистрация в `providers`:
```typescript
providers: [
  { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true },
]
```

⚠️ **Важно:** интерсепторы из lazy-модуля применяются к `HttpClient` **только если** `HttpClientModule` не создал клиент раньше. На практике для запросов внутри `InterceptorsGuardsModule` они **не срабатывают** — поэтому обработка ошибок/загрузки продублирована в `HomeComponent`. `AuthInterceptor` также не добавляет заголовок к запросам из `HomeComponent` (видно в DevTools → Network).

### 4. Мок

`MockErrorInterceptor` закомментирован. Если нужен (без сети):

```typescript
// home.component.ts
private urlFor(status: number): string {
  return `/mock/${status}`;
}
```

```typescript
// interceptors-guards.module.ts (providers)
{ provide: HTTP_INTERCEPTORS, useClass: MockErrorInterceptor, multi: true },
```

## Сценарии проверки

1. `/tool-interceptors-guards` → без токена `AuthGuard` → `/login`.
2. **Войти как user** → `/home`, в `localStorage`: `token`, `role=user`.
3. Клик `400/401/403/404/500` → «Загрузка...» (500 мс) → красный тост (`ErrorService`).
4. Клик `401` → тост `Unauthorized`, `token`/`role` удалены, редирект на `/login`.
5. **Admin** как `user` → `RoleGuard` вернёт на `/home`. Как `admin` → доступ открыт.
6. **Form** → ввести текст → клик **Home** → confirm «Есть несохранённые данные. Уйти?».

## Зависимости

- `@angular/common/http` — `HttpClient`, `HTTP_INTERCEPTORS`, `HttpErrorResponse`
- `@angular/router` — `CanActivate`, `CanDeactivate`, `UrlTree`, `Router`
- `rxjs` — `BehaviorSubject`, `throwError`, `catchError`, `finalize`, `delay`
- `FormsModule` — `[(ngModel)]` в `FormComponent`

## Ограничения

- `HTTP_INTERCEPTORS` в lazy-модуле не перехватывают запросы `HttpClient` из `AppModule`. Для глобального перехвата перенесите `providers` в `AppModule`.
- `RoleGuard` / `AuthGuard` строят `UrlTree` от первого сегмента URL — работают при любом префиксе.
- `ErrorInterceptor` при `401` использует `router.url.split('/')[0]` — не хардкодит `/tool-interceptors-guards`.
```

Основные изменения относительно прежней версии: описано ручное управление `loading`/ошибками в `HomeComponent`, зафиксировано ограничение lazy-интерсепторов, обновлён сценарий проверки (500 мс, 401 → редирект), убран устаревший пункт про порядок интерсепторов как обязательный.
