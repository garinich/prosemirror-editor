import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
} from '@angular/core';

import { ALL_PLACEHOLDERS } from '../placeholder-picker/placeholder-picker.component';
import type { Placeholder } from '../types';

@Component({
  selector: 'app-placeholder-modal',
  standalone: true,
  template: `
    <div class="pm-modal-backdrop" (mousedown)="onBackdropClick($event)">
      <div class="pm-modal" role="dialog" aria-modal="true" aria-label="Insert placeholder">
        <div class="pm-modal-header">
          <span class="pm-modal-title">Insert Placeholder</span>
          <button
            class="pm-modal-close"
            type="button"
            (mousedown)="$event.preventDefault()"
            (click)="dismiss.emit()"
          >✕</button>
        </div>

        <div class="pm-modal-search">
          <input
            #searchInput
            class="pm-modal-input"
            type="text"
            placeholder="Search placeholders…"
            (input)="onSearch($event)"
            (keydown)="onKeydown($event)"
          />
        </div>

        <ul class="pm-modal-list" role="listbox" aria-label="Available placeholders">
          @if (filtered.length > 0) {
            @for (item of filtered; track item.id; let i = $index) {
              <li
                class="pm-modal-item"
                [class.pm-modal-item--active]="i === activeIndex"
                role="option"
                [attr.aria-selected]="i === activeIndex"
                (mousedown)="$event.preventDefault(); select.emit(item)"
              >
                <span class="pm-modal-chip">{{ item.name }}</span>
              </li>
            }
          } @else {
            <li class="pm-modal-empty" role="option" aria-disabled="true">No matches</li>
          }
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .pm-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .pm-modal {
      background: #fff;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
      width: 320px;
      max-height: 420px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .pm-modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px 10px;
      border-bottom: 1px solid #e5e7eb;
    }

    .pm-modal-title {
      font-size: 14px;
      font-weight: 600;
      color: #111827;
    }

    .pm-modal-close {
      background: none;
      border: none;
      cursor: pointer;
      color: #6b7280;
      font-size: 16px;
      line-height: 1;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .pm-modal-close:hover {
      background: #f3f4f6;
      color: #111827;
    }

    .pm-modal-search {
      padding: 10px 12px;
      border-bottom: 1px solid #e5e7eb;
    }

    .pm-modal-input {
      width: 100%;
      box-sizing: border-box;
      padding: 6px 10px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 13px;
      color: #111827;
      outline: none;
    }

    .pm-modal-input:focus {
      border-color: #6c63ff;
      box-shadow: 0 0 0 2px rgba(108, 99, 255, 0.15);
    }

    .pm-modal-list {
      list-style: none;
      margin: 0;
      padding: 4px 0;
      overflow-y: auto;
      flex: 1;
    }

    .pm-modal-item {
      padding: 7px 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
    }

    .pm-modal-item:hover,
    .pm-modal-item--active {
      background: #ede9fe;
    }

    .pm-modal-chip {
      display: inline-block;
      font-family: 'Fira Code', monospace;
      font-size: 12px;
      background: #fef3c7;
      border: 1px solid #f59e0b;
      color: #92400e;
      border-radius: 10px;
      padding: 1px 8px;
      white-space: nowrap;
    }

    .pm-modal-item:hover .pm-modal-chip,
    .pm-modal-item--active .pm-modal-chip {
      background: #ede9fe;
      border-color: #6c63ff;
      color: #6c63ff;
    }

    .pm-modal-empty {
      padding: 12px 16px;
      font-size: 13px;
      color: #9ca3af;
      font-style: italic;
      list-style: none;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderModalComponent implements AfterViewInit {
  @Output() public readonly select = new EventEmitter<Placeholder>();
  @Output() public readonly dismiss = new EventEmitter<void>();

  @ViewChild('searchInput')
  private readonly searchInputRef!: ElementRef<HTMLInputElement>;

  protected query: string = '';
  protected activeIndex: number = 0;

  public constructor(private readonly cdr: ChangeDetectorRef) {}

  public ngAfterViewInit(): void {
    this.searchInputRef.nativeElement.focus();
  }

  protected get filtered(): readonly Placeholder[] {
    const q = this.query.toLowerCase();
    return q
      ? ALL_PLACEHOLDERS.filter(p => p.name.toLowerCase().includes(q))
      : ALL_PLACEHOLDERS;
  }

  protected onSearch(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.activeIndex = 0;
    this.cdr.markForCheck();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex = Math.min(this.activeIndex + 1, this.filtered.length - 1);
      this.cdr.markForCheck();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex = Math.max(this.activeIndex - 1, 0);
      this.cdr.markForCheck();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = this.filtered[this.activeIndex];
      if (item != null) {
        this.select.emit(item);
      }
    } else if (event.key === 'Escape') {
      this.dismiss.emit();
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('pm-modal-backdrop')) {
      this.dismiss.emit();
    }
  }
}
