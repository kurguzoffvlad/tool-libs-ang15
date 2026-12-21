import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
	private count = 0;
	private timer: any;
	isLoading$ = new BehaviorSubject<boolean>(false);

	show(): void {
		this.count++;
		clearTimeout(this.timer);
		this.isLoading$.next(true);
	}

	hide(): void {
		this.count = Math.max(0, this.count - 1);
		if (this.count === 0) {
			this.timer = setTimeout(() => this.isLoading$.next(false), 500);
		}
	}
}
