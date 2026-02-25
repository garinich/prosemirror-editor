import {
  ApplicationRef,
  ComponentRef,
  EnvironmentInjector,
  createComponent,
} from '@angular/core';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import {
  isInTable,
  CellSelection,
  mergeCells,
  splitCell,
  addColumnAfter,
  addColumnBefore,
  deleteColumn,
  addRowAfter,
  addRowBefore,
  deleteRow,
} from 'prosemirror-tables';

import { TableToolbarComponent } from './table-toolbar/table-toolbar.component';

export class TableToolbarView {
  private host: HTMLElement | null = null;
  private ref: ComponentRef<TableToolbarComponent> | null = null;

  public constructor(
    private readonly editorView: EditorView,
    private readonly appRef: ApplicationRef,
    private readonly environmentInjector: EnvironmentInjector,
  ) {}

  public update(view: EditorView, _prevState: EditorState): void {
    if (!isInTable(view.state)) {
      this.destroy();
      return;
    }

    const cellEl = this.findCellElement(view);
    if (cellEl == null) {
      this.destroy();
      return;
    }

    if (this.ref == null) {
      this.createToolbar(view);
    }

    const canMerge = mergeCells(view.state);
    const canSplit = splitCell(view.state);
    this.ref!.setInput('canMerge', canMerge);
    this.ref!.setInput('canSplit', canSplit);
    this.ref!.changeDetectorRef.detectChanges();

    this.positionToolbar(cellEl, view);
  }

  public destroy(): void {
    if (this.ref != null) {
      this.appRef.detachView(this.ref.hostView);
      this.ref.destroy();
      this.ref = null;
    }
    this.host?.remove();
    this.host = null;
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private createToolbar(view: EditorView): void {
    const hostEl = this.getHostEl(view);
    this.host = document.createElement('div');
    this.host.style.position = 'absolute';
    this.host.style.zIndex = '50';
    hostEl.appendChild(this.host);

    this.ref = createComponent(TableToolbarComponent, {
      environmentInjector: this.environmentInjector,
      hostElement: this.host,
    });

    this.ref.instance.action.subscribe((action: string): void => {
      this.handleAction(action);
    });

    this.appRef.attachView(this.ref.hostView);
    this.ref.changeDetectorRef.detectChanges();
  }

  private positionToolbar(cellEl: HTMLElement, view: EditorView): void {
    if (this.host == null) return;
    const hostEl = this.getHostEl(view);
    const hostRect = hostEl.getBoundingClientRect();
    const cellRect = cellEl.getBoundingClientRect();

    // Show above the cell; if there's not enough room fall back to below.
    const toolbarHeight = 34;
    const spaceAbove = cellRect.top - hostRect.top;
    const top =
      spaceAbove >= toolbarHeight + 8
        ? cellRect.top - hostRect.top - toolbarHeight - 4
        : cellRect.bottom - hostRect.top + 4;

    this.host.style.top = `${top}px`;
    this.host.style.left = `${cellRect.left - hostRect.left}px`;
  }

  private findCellElement(view: EditorView): HTMLElement | null {
    const sel = view.state.selection;
    // For CellSelection, use the anchor cell position.
    const pos = sel instanceof CellSelection ? sel.anchor : sel.from;
    try {
      const { node } = view.domAtPos(pos);
      let current: Node | null = node;
      while (current != null && current !== view.dom) {
        if (current.nodeType === Node.ELEMENT_NODE) {
          const tag = (current as HTMLElement).tagName;
          if (tag === 'TD' || tag === 'TH') return current as HTMLElement;
        }
        current = current.parentNode;
      }
    } catch {
      // position may be outside current DOM range
    }
    return null;
  }

  private handleAction(action: string): void {
    const view = this.editorView;
    const dispatch = (tr: import('prosemirror-state').Transaction): void => view.dispatch(tr);
    const { state } = view;

    switch (action) {
      case 'addRowAbove':   addRowBefore(state, dispatch);    break;
      case 'addRowBelow':   addRowAfter(state, dispatch);     break;
      case 'deleteRow':     deleteRow(state, dispatch);       break;
      case 'addColBefore':  addColumnBefore(state, dispatch); break;
      case 'addColAfter':   addColumnAfter(state, dispatch);  break;
      case 'deleteCol':     deleteColumn(state, dispatch);    break;
      case 'merge':         mergeCells(state, dispatch);      break;
      case 'split':         splitCell(state, dispatch);       break;
    }
    view.focus();
  }

  private getHostEl(view: EditorView): HTMLElement {
    return (
      (view.dom.closest('.pm-editor-host') as HTMLElement | null) ??
      (view.dom.parentElement as HTMLElement)
    );
  }
}
