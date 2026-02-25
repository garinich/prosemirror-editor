import {
  ApplicationRef,
  ComponentRef,
  EnvironmentInjector,
  createComponent,
} from '@angular/core';
import { EditorView, NodeView } from 'prosemirror-view';
import { Node as ProsemirrorNode } from 'prosemirror-model';

import { ButtonWidgetComponent } from './button-widget/button-widget.component';

export class ButtonWidgetNodeView implements NodeView {
  public readonly dom: HTMLElement;
  private readonly componentRef: ComponentRef<ButtonWidgetComponent>;

  public constructor(
    _node: ProsemirrorNode,
    _view: EditorView,
    _getPos: () => number | undefined,
    private readonly appRef: ApplicationRef,
    environmentInjector: EnvironmentInjector,
  ) {
    this.dom = document.createElement('span');
    this.dom.setAttribute('contenteditable', 'false');

    this.componentRef = createComponent(ButtonWidgetComponent, {
      environmentInjector,
      hostElement: this.dom,
    });

    appRef.attachView(this.componentRef.hostView);
    this.componentRef.changeDetectorRef.detectChanges();
  }

  /** Let the Angular component handle all DOM events inside the widget. */
  public stopEvent(): boolean {
    return true;
  }

  /** Angular manages the widget's DOM – tell ProseMirror to ignore mutations. */
  public ignoreMutation(): boolean {
    return true;
  }

  public destroy(): void {
    this.appRef.detachView(this.componentRef.hostView);
    this.componentRef.destroy();
  }
}
