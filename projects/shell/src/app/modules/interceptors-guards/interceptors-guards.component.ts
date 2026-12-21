import { Component } from '@angular/core';
import { ErrorService } from "./error.service";

@Component({
  selector: 'app-interceptors-guards',
  templateUrl: './interceptors-guards.component.html',
  styleUrls: ['./interceptors-guards.component.scss']
})
export class InterceptorsGuardsComponent {
	constructor(public errorService: ErrorService) {}
}
