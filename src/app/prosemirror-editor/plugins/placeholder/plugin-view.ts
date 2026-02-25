import {
  ApplicationRef,
  ComponentRef,
  EnvironmentInjector,
  createComponent,
} from '@angular/core';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { Node as ProsemirrorNode, Schema } from 'prosemirror-model';

import type { Placeholder } from './types';
import { placeholderPluginKey } from './plugin-key';
import { PlaceholderModalComponent } from './placeholder-modal/placeholder-modal.component';
import { PlaceholderPickerComponent } from './placeholder-picker/placeholder-picker.component';

export class PlaceholderPluginView {
  private pickerHost: HTMLElement | null = null;
  private pickerRef: ComponentRef<PlaceholderPickerComponent> | null = null;
  private modalHost: HTMLElement | null = null;
  private modalRef: ComponentRef<PlaceholderModalComponent> | null = null;

  public constructor(
    private readonly editorView: EditorView,
    private readonly schema: Schema,
    private readonly appRef: ApplicationRef,
    private readonly environmentInjector: EnvironmentInjector,
  ) {}

  public update(view: EditorView, prevState: EditorState): void {
    const prev = placeholderPluginKey.getState(prevState)!;
    const next = placeholderPluginKey.getState(view.state)!;

    if (!prev.active && next.active) {
      this.showPicker(view, next.query, next.from);
    } else if (prev.active && next.active && prev.query !== next.query) {
      this.updatePickerQuery(next.query);
    } else if (prev.active && !next.active) {
      this.destroyPicker();
    }
  }

  public destroy(): void {
    this.destroyPicker();
    this.destroyModal();
  }

  public openModal(): void {
    if (this.modalRef != null) return;

    this.modalHost = document.createElement('div');
    document.body.appendChild(this.modalHost);

    this.modalRef = createComponent(PlaceholderModalComponent, {
      environmentInjector: this.environmentInjector,
      hostElement: this.modalHost,
    });

    this.modalRef.instance.select.subscribe((placeholder: Placeholder): void => {
      this.insertPlaceholder(placeholder);
      this.destroyModal();
      this.editorView.focus();
    });

    this.modalRef.instance.dismiss.subscribe((): void => {
      this.destroyModal();
      this.editorView.focus();
    });

    this.appRef.attachView(this.modalRef.hostView);
    this.modalRef.changeDetectorRef.detectChanges();
  }

  public handleKeyDown(event: KeyboardEvent): boolean {
    if (this.pickerRef == null) return false;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.pickerRef.instance.navigateDown();
      this.pickerRef.changeDetectorRef.detectChanges();
      return true;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.pickerRef.instance.navigateUp();
      this.pickerRef.changeDetectorRef.detectChanges();
      return true;
    }
    if (event.key === 'Enter') {
      this.pickerRef.instance.confirm();
      return true;
    }
    if (event.key === 'Escape') {
      this.editorView.dispatch(
        this.editorView.state.tr.setMeta(placeholderPluginKey, { dismissed: true }),
      );
      this.destroyPicker();
      this.editorView.focus();
      return true;
    }
    return false;
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private showPicker(view: EditorView, query: string, from: number): void {
    const coords = view.coordsAtPos(from);
    const hostEl =
      (view.dom.closest('.pm-editor-host') as HTMLElement | null) ??
      (view.dom.parentElement as HTMLElement);
    const hostRect = hostEl.getBoundingClientRect();

    this.pickerHost = document.createElement('span');
    this.pickerHost.style.position = 'absolute';
    this.pickerHost.style.zIndex = '100';
    this.pickerHost.style.top = `${coords.bottom - hostRect.top + 4}px`;
    this.pickerHost.style.left = `${coords.left - hostRect.left}px`;
    hostEl.appendChild(this.pickerHost);

    this.pickerRef = createComponent(PlaceholderPickerComponent, {
      environmentInjector: this.environmentInjector,
      hostElement: this.pickerHost,
    });

    this.pickerRef.setInput('query', query);

    this.pickerRef.instance.select.subscribe((placeholder: Placeholder): void => {
      this.replaceMention(placeholder, view);
      this.destroyPicker();
    });

    this.pickerRef.instance.dismiss.subscribe((): void => {
      view.dispatch(view.state.tr.setMeta(placeholderPluginKey, { dismissed: true }));
      this.destroyPicker();
      view.focus();
    });

    this.appRef.attachView(this.pickerRef.hostView);
    this.pickerRef.changeDetectorRef.detectChanges();
  }

  private updatePickerQuery(query: string): void {
    if (this.pickerRef == null) return;
    this.pickerRef.setInput('query', query);
    this.pickerRef.changeDetectorRef.detectChanges();
  }

  private destroyPicker(): void {
    if (this.pickerRef != null) {
      this.appRef.detachView(this.pickerRef.hostView);
      this.pickerRef.destroy();
      this.pickerRef = null;
    }
    this.pickerHost?.remove();
    this.pickerHost = null;
  }

  private destroyModal(): void {
    if (this.modalRef != null) {
      this.appRef.detachView(this.modalRef.hostView);
      this.modalRef.destroy();
      this.modalRef = null;
    }
    this.modalHost?.remove();
    this.modalHost = null;
  }

  private insertPlaceholder(placeholder: Placeholder): void {
    const node: ProsemirrorNode = this.schema.nodes['placeholder_widget'].create({ label: placeholder.id });
    this.editorView.dispatch(this.editorView.state.tr.replaceSelectionWith(node));
  }

  private replaceMention(placeholder: Placeholder, view: EditorView): void {
    const mentionState = placeholderPluginKey.getState(view.state);
    if (!mentionState?.active) return;
    const { from } = mentionState;
    const to = view.state.selection.from;
    const node: ProsemirrorNode = this.schema.nodes['placeholder_widget'].create({ label: placeholder.id });
    view.dispatch(view.state.tr.replaceWith(from, to, node));
    view.focus();
  }
}
