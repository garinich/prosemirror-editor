import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';

import type { Placeholder } from '../types';

export const ALL_PLACEHOLDERS: readonly Placeholder[] = [
  { id: 'firstName',   name: 'First Name'    },
  { id: 'lastName',    name: 'Last Name'     },
  { id: 'email',       name: 'Email'         },
  { id: 'phone',       name: 'Phone'         },
  { id: 'company',     name: 'Company'       },
  { id: 'address',     name: 'Address'       },
  { id: 'city',        name: 'City'          },
  { id: 'country',     name: 'Country'       },
  { id: 'date',        name: 'Date'          },
  { id: 'time',        name: 'Time'          },
  { id: 'orderNumber', name: 'Order Number'  },
  { id: 'productName', name: 'Product Name'  },
  { id: 'amount',      name: 'Amount'        },
  { id: 'currency',    name: 'Currency'      },
];

@Component({
  selector: 'app-placeholder-picker',
  standalone: true,
  template: `
    <div class="pm-picker" role="listbox" aria-label="Placeholders">
      @if (filtered.length > 0) {
        <ul class="pm-picker-list">
          @for (item of filtered; track item.id; let i = $index) {
            <li
              class="pm-picker-item"
              [class.pm-picker-item--active]="i === activeIndex"
              role="option"
              [attr.aria-selected]="i === activeIndex"
              (mousedown)="$event.preventDefault(); selectItem(item)"
            >{{ item.name }}</li>
          }
        </ul>
      } @else {
        <div class="pm-picker-empty">No matches</div>
      }
    </div>
  `,
  styles: [`
    .pm-picker {
      min-width: 160px;
      max-height: 210px;
      overflow-y: auto;
      background: #fff;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.13);
    }
    .pm-picker-list {
      margin: 0;
      padding: 4px 0;
      list-style: none;
    }
    .pm-picker-item {
      padding: 6px 14px;
      font-size: 13px;
      font-family: 'Fira Code', monospace;
      color: #374151;
      cursor: pointer;
      white-space: nowrap;
    }
    .pm-picker-item:hover,
    .pm-picker-item--active {
      background: #ede9fe;
      color: #6c63ff;
    }
    .pm-picker-empty {
      padding: 8px 14px;
      font-size: 13px;
      color: #9ca3af;
      font-style: italic;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderPickerComponent implements OnChanges {
  @Input() public query: string = '';
  @Output() public readonly select = new EventEmitter<Placeholder>();
  @Output() public readonly dismiss = new EventEmitter<void>();

  protected activeIndex: number = 0;

  public constructor(private readonly cdr: ChangeDetectorRef) {}

  public ngOnChanges(changes: SimpleChanges): void {
    if ('query' in changes) {
      this.activeIndex = 0;
    }
  }

  protected get filtered(): readonly Placeholder[] {
    const q = this.query.toLowerCase();
    return q
      ? ALL_PLACEHOLDERS.filter(p => p.name.toLowerCase().includes(q))
      : ALL_PLACEHOLDERS;
  }

  public navigateDown(): void {
    this.activeIndex = Math.min(this.activeIndex + 1, this.filtered.length - 1);
    this.cdr.markForCheck();
  }

  public navigateUp(): void {
    this.activeIndex = Math.max(this.activeIndex - 1, 0);
    this.cdr.markForCheck();
  }

  public confirm(): void {
    const item = this.filtered[this.activeIndex];
    if (item != null) {
      this.select.emit(item);
    }
  }

  protected selectItem(item: Placeholder): void {
    this.select.emit(item);
  }
}
