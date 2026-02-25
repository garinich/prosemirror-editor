import {
  AfterViewInit,
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EnvironmentInjector,
  forwardRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { Node as ProsemirrorNode, Fragment } from 'prosemirror-model';
import { EditorState, Plugin, Transaction } from 'prosemirror-state';
import { EditorView, DirectEditorProps, NodeView } from 'prosemirror-view';
import { Schema, DOMParser, DOMSerializer } from 'prosemirror-model';
import { schema as basicSchema } from 'prosemirror-schema-basic';
import { addListNodes } from 'prosemirror-schema-list';
import { tableNodes } from 'prosemirror-tables';
import { buildMenuItems, exampleSetup } from 'prosemirror-example-setup';
import OrderedMap from 'orderedmap';

import { ButtonWidgetNodeView, createButtonPlugin } from './plugins/button';
import { createPlaceholderPlugin, PlaceholderWidgetNodeView } from './plugins/placeholder';
import { createTablePlugin } from './plugins/table';

// ─── Schema ───────────────────────────────────────────────────────────────────

const editorSchema: Schema = new Schema({
  nodes: addListNodes(
    basicSchema.spec.nodes as OrderedMap<object>,
    'paragraph block*',
    'block',
  ).append({
    ...tableNodes({ tableGroup: 'block', cellContent: 'block+', cellAttributes: {} }),
    button_widget: {
      group: 'inline',
      inline: true,
      atom: true,
      parseDOM: [{ tag: 'pm-button-widget' }],
      toDOM: (): [string] => ['pm-button-widget'],
    },
    placeholder_widget: {
      group: 'inline',
      inline: true,
      atom: true,
      attrs: { label: { default: '' }, test: { default: '1123' } },
      parseDOM: [{
        tag: 'pm-placeholder',
        getAttrs: (dom): { label: string } => ({
          label: (dom as HTMLElement).getAttribute('data-label') ?? '',
        }),
      }],
      toDOM: (node): [string, Record<string, string>] => [
        'pm-placeholder',
        { 'data-label': node.attrs['label'] as string },
      ],
    },
  }),
  marks: basicSchema.spec.marks,
});

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-prosemirror-editor',
  templateUrl: './prosemirror-editor.component.html',
  styleUrls: ['./prosemirror-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(
        (): typeof ProsemirrorEditorComponent => ProsemirrorEditorComponent,
      ),
      multi: true,
    },
  ],
})
export class ProsemirrorEditorComponent
  implements ControlValueAccessor, AfterViewInit, OnDestroy, OnChanges
{
  // ── Inputs ──────────────────────────────────────────────────────────────────

  /** Placeholder text rendered when the editor document is empty. */
  @Input() public placeholder: string = 'Start typing…';

  /** When `true` the editor becomes read-only and is visually dimmed. */
  @Input() public disabled: boolean = false;

  /** Minimum pixel height of the editable region. */
  @Input() public minHeight: number = 160;

  // ── View refs ────────────────────────────────────────────────────────────────

  @ViewChild('editorContainer', { static: true })
  private readonly editorContainerRef!: ElementRef<HTMLDivElement>;

  // ── Private fields ───────────────────────────────────────────────────────────

  private view!: EditorView;

  /** Current HTML value kept in sync with the ProseMirror document. */
  private currentValue: string = '';

  private onChangeFn: (value: string) => void = (): void => {
    /* noop – replaced by registerOnChange */
  };

  private onTouchedFn: () => void = (): void => {
    /* noop – replaced by registerOnTouched */
  };

  // ── Constructor ──────────────────────────────────────────────────────────────

  public constructor(
    private readonly cdr: ChangeDetectorRef,
    private readonly appRef: ApplicationRef,
    private readonly environmentInjector: EnvironmentInjector,
  ) {}

  // ── Angular lifecycle ────────────────────────────────────────────────────────

  public ngAfterViewInit(): void {
    this.initEditor();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if ('disabled' in changes && this.view != null) {
      this.view.setProps({
        editable: (): boolean => !this.disabled,
      });
    }
  }

  public ngOnDestroy(): void {
    this.view?.destroy();
  }

  // ── ControlValueAccessor ─────────────────────────────────────────────────────

  public writeValue(html: string | null | undefined): void {
    const value = html ?? '';
    if (value === this.currentValue) {
      return;
    }
    this.currentValue = value;
    if (this.view != null) {
      this.setEditorContent(value);
    }
  }

  public registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.view != null) {
      this.view.setProps({
        editable: (): boolean => !isDisabled,
      });
    }
    this.cdr.markForCheck();
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private initEditor(): void {
    const container: HTMLDivElement = this.editorContainerRef.nativeElement;

    const { menuItem: buttonMenuItem } = createButtonPlugin({ schema: editorSchema });

    const { plugin: placeholderPlugin, menuItem: placeholderMenuItem } = createPlaceholderPlugin({
      schema: editorSchema,
      appRef: this.appRef,
      environmentInjector: this.environmentInjector,
    });

    const { plugins: tablePlugins, menuDropdown: tableMenuDropdown } = createTablePlugin({
      schema: editorSchema,
      appRef: this.appRef,
      environmentInjector: this.environmentInjector,
    });

    const plugins: Plugin[] = [
      ...exampleSetup({
        schema: editorSchema,
        menuContent: [
          ...buildMenuItems(editorSchema).fullMenu,
          [buttonMenuItem, placeholderMenuItem],
          [tableMenuDropdown],
        ],
      }),
      placeholderPlugin,
      ...tablePlugins,
    ];

    const initialState: EditorState = EditorState.create({
      doc: this.parseHtml(this.currentValue),
      plugins,
    });

    const editorProps: DirectEditorProps = {
      state: initialState,
      editable: (): boolean => !this.disabled,
      nodeViews: {
        button_widget: (
          node: ProsemirrorNode,
          view: EditorView,
          getPos: () => number | undefined,
        ): NodeView =>
          new ButtonWidgetNodeView(
            node,
            view,
            getPos,
            this.appRef,
            this.environmentInjector,
          ),
        placeholder_widget: (
          node: ProsemirrorNode,
          view: EditorView,
          getPos: () => number | undefined,
        ): NodeView =>
          new PlaceholderWidgetNodeView(
            node,
            view,
            getPos,
            this.appRef,
            this.environmentInjector,
          ),
      },
      dispatchTransaction: (tr: Transaction): void => {
        const nextState: EditorState = this.view.state.apply(tr);
        this.view.updateState(nextState);

        if (tr.docChanged) {
          const html: string = this.serializeHtml(nextState);
          this.currentValue = html;
          this.onChangeFn(html);
          this.cdr.markForCheck();
        }
      },
      handleDOMEvents: {
        blur: (_view: EditorView, _event: Event): boolean => {
          this.onTouchedFn();
          return false;
        },
      },
    };

    this.view = new EditorView(container, editorProps);

    // Sync any value that arrived via writeValue before the view was initialised.
    if (this.currentValue.length > 0) {
      this.setEditorContent(this.currentValue);
    }
  }

  private parseHtml(html: string): ProsemirrorNode {
    const container: HTMLDivElement = document.createElement('div');
    container.innerHTML = html.trim().length > 0 ? html : '<p></p>';
    return DOMParser.fromSchema(editorSchema).parse(container);
  }

  private serializeHtml(state: EditorState): string {
    const content: Fragment = state.doc.content;
    const domFragment: globalThis.Node = DOMSerializer
      .fromSchema(editorSchema)
      .serializeFragment(content);

      console.log('1111111', content.toJSON());
      

    const container: HTMLDivElement = document.createElement('div');
    container.appendChild(domFragment);
    return container.innerHTML;
  }

  private setEditorContent(html: string): void {
    const doc: ProsemirrorNode = this.parseHtml(html);
    const plugins: readonly Plugin[] = this.view.state.plugins;

    const nextState: EditorState = EditorState.create({ doc, plugins });
    this.view.updateState(nextState);
  }
}
