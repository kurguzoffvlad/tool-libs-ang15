// projects/shell/src/app/services/mfe-config.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({
	providedIn: 'root'
})
export class MfeConfigService {
	private manifest: Record<string, string> = {};

	constructor(private http: HttpClient) {}

// projects/shell/src/app/services/mfe-config.service.ts
	async loadManifest(): Promise<void> {
		try {
			this.manifest = await firstValueFrom(
				this.http.get<Record<string, string>>('/assets/mfe-manifest.json')
			);

			// Сохраняем адрес
			(window as any).__MFE_REMOTE_ENTRY__ = this.manifest['mfe1'];
			console.log('Конфигурация успешно загружена:', this.manifest);

		} catch (error) {
			console.error('КРИТИЧЕСКАЯ ОШИБКА: Не удалось загрузить mfe-manifest.json', error);
			throw error; // <-- ВАЖНО: Пробрасываем ошибку дальше, чтобы APP_INITIALIZER не пропустил её
		}
	}
}
