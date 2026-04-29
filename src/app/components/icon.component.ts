import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { LucideAngularModule, icons, LucideIconData } from 'lucide-angular';

function toPascalCase(name: string): string {
  return name
    .split('-')
    .map(p => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

const aliases: Record<string, string> = {
  'check-circle': 'CircleCheck',
  'check-square': 'SquareCheck',
  'circle-help': 'CircleHelp',
  'minus-circle': 'CircleMinus',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [style.display]="'inline-flex'" [style.width.px]="size()" [style.height.px]="size()">
      @if (resolved(); as r) {
        <lucide-icon [img]="r" [size]="size()" [strokeWidth]="1.75"></lucide-icon>
      }
    </span>
  `,
})
export class IconComponent {
  readonly name = input.required<string>();
  readonly size = input<number>(14);

  resolved(): LucideIconData | undefined {
    const n = this.name();
    const key = aliases[n] || toPascalCase(n);
    const lib = icons as unknown as Record<string, LucideIconData>;
    return lib[key] || lib[toPascalCase(n)] || undefined;
  }
}
