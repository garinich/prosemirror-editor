import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';

@Component({
  selector: 'app-table-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pm-ttb" role="toolbar" aria-label="Table options">
      <div class="pm-ttb-group">
        <button class="pm-ttb-btn"
          title="Add row above"
          (mousedown)="$event.preventDefault(); action.emit('addRowAbove')">↑ Row</button>
        <button class="pm-ttb-btn"
          title="Add row below"
          (mousedown)="$event.preventDefault(); action.emit('addRowBelow')">↓ Row</button>
        <button class="pm-ttb-btn pm-ttb-btn--del"
          title="Delete row"
          (mousedown)="$event.preventDefault(); action.emit('deleteRow')">✕ Row</button>
      </div>
      <div class="pm-ttb-sep"></div>
      <div class="pm-ttb-group">
        <button class="pm-ttb-btn"
          title="Add column before"
          (mousedown)="$event.preventDefault(); action.emit('addColBefore')">← Col</button>
        <button class="pm-ttb-btn"
          title="Add column after"
          (mousedown)="$event.preventDefault(); action.emit('addColAfter')">→ Col</button>
        <button class="pm-ttb-btn pm-ttb-btn--del"
          title="Delete column"
          (mousedown)="$event.preventDefault(); action.emit('deleteCol')">✕ Col</button>
      </div>
      @if (canMerge()) {
        <div class="pm-ttb-sep"></div>
        <div class="pm-ttb-group">
          <button class="pm-ttb-btn"
            title="Merge selected cells"
            (mousedown)="$event.preventDefault(); action.emit('merge')">Merge</button>
        </div>
      }
      @if (canSplit()) {
        <div class="pm-ttb-sep"></div>
        <div class="pm-ttb-group">
          <button class="pm-ttb-btn"
            title="Split cell"
            (mousedown)="$event.preventDefault(); action.emit('split')">Split</button>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }

    .pm-ttb {
      display: inline-flex;
      align-items: center;
      background: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
      padding: 3px 5px;
      white-space: nowrap;
      user-select: none;
    }

    .pm-ttb-group {
      display: flex;
      align-items: center;
      gap: 1px;
    }

    .pm-ttb-sep {
      width: 1px;
      height: 18px;
      background: #e5e7eb;
      margin: 0 5px;
      flex-shrink: 0;
    }

    .pm-ttb-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 3px 7px;
      font-size: 11px;
      font-family: inherit;
      font-weight: 500;
      color: #374151;
      background: transparent;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      line-height: 1.4;
      outline: none;
      white-space: nowrap;
      transition: background 0.1s, color 0.1s;
    }

    .pm-ttb-btn:hover {
      background: #ede9fe;
      color: #6c63ff;
    }

    .pm-ttb-btn--del:hover {
      background: #fee2e2;
      color: #dc2626;
    }
  `],
})
export class TableToolbarComponent {
  public readonly canMerge = input<boolean>(false);
  public readonly canSplit = input<boolean>(false);

  @Output() public readonly action = new EventEmitter<string>();
}
