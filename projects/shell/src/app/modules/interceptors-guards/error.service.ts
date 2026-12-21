// error.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ErrorService {
	private subject = new BehaviorSubject<string | null>(null);
	message$ = this.subject.asObservable();

	set(msg: string): void {
		this.subject.next(msg);
		setTimeout(() => this.subject.next(null), 3000);
	}
}
