import {
  ApplicationRef,
  ComponentRef,
  EnvironmentInjector,
  createComponent,
} from '@angular/core';
import { EditorView, NodeView } from 'prosemirror-view';
import { Node as ProsemirrorNode } from 'prosemirror-model';

import { PlaceholderWidgetComponent } from './placeholder-widget/placeholder-widget.component';

export class PlaceholderWidgetNodeView implements NodeView {
  public readonly dom: HTMLElement;
  private readonly componentRef: ComponentRef<PlaceholderWidgetComponent>;

  public constructor(
    node: ProsemirrorNode,
    _view: EditorView,
    _getPos: () => number | undefined,
    private readonly appRef: ApplicationRef,
    environmentInjector: EnvironmentInjector,
  ) {
    this.dom = document.createElement('span');
    this.dom.setAttribute('contenteditable', 'false');

    this.componentRef = createComponent(PlaceholderWidgetComponent, {
      environmentInjector,
      hostElement: this.dom,
    });

    this.componentRef.setInput('label', node.attrs['label'] as string);
    appRef.attachView(this.componentRef.hostView);
    this.componentRef.changeDetectorRef.detectChanges();
  }

  public stopEvent(): boolean {
    return true;
  }

  public ignoreMutation(): boolean {
    return true;
  }

  public destroy(): void {
    this.appRef.detachView(this.componentRef.hostView);
    this.componentRef.destroy();
  }
}
