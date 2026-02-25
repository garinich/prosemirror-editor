import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-button-widget',
  standalone: true,
  template: `
    <button class="pm-widget-btn" type="button" (click)="onClick()">
      Clicks: {{ count() }}
    </button>
  `,
  styles: [`
    :host {
      display: inline-block;
      vertical-align: middle;
      line-height: 1;
    }
    .pm-widget-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 10px;
      border: 1px solid #4a90d9;
      border-radius: 4px;
      background: #e8f0fe;
      color: #1a56db;
      font-size: 13px;
      font-family: inherit;
      cursor: pointer;
      user-select: none;
    }
    .pm-widget-btn:hover {
      background: #c7d7fd;
    }
    .pm-widget-btn:active {
      background: #a4c2fb;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonWidgetComponent {
  public readonly count = signal(0);

  public onClick(): void {
    this.count.update((n: number): number => n + 1);
  }
}
