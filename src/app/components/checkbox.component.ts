import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [class]="cls()" (click)="onClick($event)">
      @if (checked() && !partial()) {
        <app-icon name="check" [size]="11" />
      }
    </span>
  `,
})
export class CheckboxComponent {
  readonly checked = input<boolean>(false);
  readonly partial = input<boolean>(false);
  @Output() readonly changed = new EventEmitter<boolean>();

  cls(): string {
    return 'cb' + (this.checked() ? ' on' : this.partial() ? ' partial' : '');
  }

  onClick(e: MouseEvent): void {
    e.stopPropagation();
    this.changed.emit(!this.checked());
  }
}
