import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';

@Component({
  selector: 'app-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="'toggle' + (on() ? ' on' : '')" (click)="changed.emit(!on())"></span>`,
})
export class ToggleComponent {
  readonly on = input<boolean>(false);
  @Output() readonly changed = new EventEmitter<boolean>();
}
