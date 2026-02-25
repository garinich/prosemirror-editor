import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ALL_PLACEHOLDERS } from '../placeholder-picker/placeholder-picker.component';

@Component({
  selector: 'app-placeholder-widget',
  standalone: true,
  template: `<span class="pm-placeholder-chip">{{ displayName() }}</span>`,
  styles: [`
    :host {
      display: inline-block;
      vertical-align: middle;
      line-height: 1;
    }
    .pm-placeholder-chip {
      display: inline-block;
      padding: 1px 8px;
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 10px;
      color: #92400e;
      font-size: 0.82em;
      font-family: 'Fira Code', monospace;
      cursor: default;
      user-select: none;
      white-space: nowrap;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderWidgetComponent {
  public readonly label = input<string>('');
  protected readonly displayName = computed(() =>
    ALL_PLACEHOLDERS.find(p => p.id === this.label())?.name ?? this.label()
  );
}
