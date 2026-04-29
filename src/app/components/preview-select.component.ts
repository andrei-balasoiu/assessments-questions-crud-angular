import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  computed,
  effect,
  input,
  signal,
  OnDestroy,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ViewContainerRef, TemplateRef } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-preview-select',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pq-dd-wrap">
      <div #trigger class="pq-dd" (click)="toggle()" style="cursor: pointer;">
        <span [class]="'pq-dd-val' + (isPlaceholder() ? ' muted' : '')">{{ triggerLabel() }}</span>
        <app-icon [name]="open() ? 'chevron-up' : 'chevron-down'" [size]="14" />
      </div>
    </div>

    <ng-template #menuTpl>
      <div class="pq-dd-menu pq-dd-menu-portal" [style.width.px]="menuWidth()">
        @for (o of list(); track $index) {
          @let on = isOn(o);
          <div [class]="'pq-dd-item' + (on ? ' on' : '')" (click)="pickOpt(o)">
            @if (multi()) {
              <span [class]="'pq-cb' + (on ? ' on' : '')">
                @if (on) { <app-icon name="check" [size]="10" /> }
              </span>
            } @else {
              <span class="pq-radio">
                @if (on) { <span class="pq-radio-dot"></span> }
              </span>
            }
            {{ o }}
          </div>
        }
      </div>
    </ng-template>
  `,
})
export class PreviewSelectComponent implements OnDestroy {
  readonly multi = input<boolean>(false);
  readonly options = input<string[]>([]);

  readonly open = signal(false);
  readonly single = signal<string | null>(null);
  readonly picked = signal<string[]>([]);
  readonly menuWidth = signal(0);

  @ViewChild('trigger', { static: true }) triggerRef!: ElementRef<HTMLElement>;
  @ViewChild('menuTpl', { static: true }) menuTpl!: TemplateRef<unknown>;

  private overlay = inject(Overlay);
  private vcr = inject(ViewContainerRef);
  private cd = inject(ChangeDetectorRef);
  private overlayRef: OverlayRef | null = null;

  readonly list = computed(() => {
    const opts = (this.options() || []).filter(Boolean);
    return opts.length ? opts : ['Option 1', 'Option 2', 'Option 3'];
  });

  readonly isPlaceholder = computed(() => (this.multi() ? this.picked().length === 0 : !this.single()));

  readonly triggerLabel = computed(() => {
    if (this.multi()) {
      const p = this.picked();
      if (p.length === 0) return 'Select one or more…';
      if (p.length === 1) return p[0];
      return `${p.length} selected`;
    }
    return this.single() || 'Select an option…';
  });

  isOn(o: string): boolean {
    return this.multi() ? this.picked().includes(o) : this.single() === o;
  }

  toggle(): void {
    this.open() ? this.close() : this.openMenu();
  }

  private openMenu(): void {
    const trigger = this.triggerRef.nativeElement;
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(trigger)
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
      ])
      .withFlexibleDimensions(false)
      .withPush(false);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
    });

    this.menuWidth.set(trigger.getBoundingClientRect().width);
    const portal = new TemplatePortal(this.menuTpl, this.vcr);
    this.overlayRef.attach(portal);
    this.overlayRef.backdropClick().subscribe(() => this.close());
    this.open.set(true);
  }

  private close(): void {
    this.overlayRef?.detach();
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.open.set(false);
  }

  pickOpt(o: string): void {
    if (this.multi()) {
      this.picked.update(p => (p.includes(o) ? p.filter(x => x !== o) : [...p, o]));
    } else {
      this.single.set(o);
      this.close();
    }
  }

  ngOnDestroy(): void {
    this.close();
  }
}
