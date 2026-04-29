import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'scrim' + (open() ? ' open' : '')" (click)="closed.emit()"></div>
    <div [class]="'modal' + (open() ? ' open' : '')" style="width: min(440px, 92vw); max-height: none;" role="dialog" aria-modal="true">
      <header>
        <div>
          <h3 style="font: var(--cv-text-h3)">{{ title() }}</h3>
        </div>
        <span class="close" (click)="closed.emit()"><app-icon name="x" [size]="16" /></span>
      </header>
      <div class="mbody" style="background: #fff; padding: 16px 22px 22px;">
        <div style="font: var(--cv-text-body); color: var(--cv-fg-2); line-height: 1.5;">
          <ng-content></ng-content>
        </div>
      </div>
      <footer>
        <button class="btn" (click)="closed.emit()">{{ cancelLabel() }}</button>
        <button [class]="'btn ' + (danger() ? 'danger' : 'primary')" (click)="confirmed.emit()" autofocus>
          <app-icon [name]="danger() ? 'trash-2' : 'check'" [size]="14" />
          {{ confirmLabel() }}
        </button>
      </footer>
    </div>
  `,
})
export class ConfirmModalComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string>('');
  readonly confirmLabel = input<string>('Delete');
  readonly cancelLabel = input<string>('Cancel');
  readonly danger = input<boolean>(true);
  @Output() readonly confirmed = new EventEmitter<void>();
  @Output() readonly closed = new EventEmitter<void>();
}
