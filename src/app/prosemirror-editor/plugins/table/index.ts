import { EditorState, Plugin, Transaction } from 'prosemirror-state';
import {
  tableEditing,
  addColumnAfter,
  addColumnBefore,
  deleteColumn,
  addRowAfter,
  addRowBefore,
  deleteRow,
  deleteTable,
  isInTable,
} from 'prosemirror-tables';
import { MenuItem, Dropdown } from 'prosemirror-menu';

import { TableToolbarView } from './toolbar-view';
import type { TablePluginOptions, TablePluginBuild } from './types';

export type { TablePluginOptions, TablePluginBuild } from './types';

export function createTablePlugin(options: TablePluginOptions): TablePluginBuild {
  const { schema, appRef, environmentInjector } = options;

  const tablePlugin = tableEditing();

  const toolbarPlugin = new Plugin({
    view(editorView) {
      return new TableToolbarView(editorView, appRef, environmentInjector);
    },
  });

  const items: MenuItem[] = [
    new MenuItem({
      title: 'Insert 3×3 Table',
      label: 'Insert Table',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        const cell = (): import('prosemirror-model').Node =>
          schema.nodes['table_cell'].createAndFill()!;
        const row = schema.nodes['table_row'].create(null, [cell(), cell(), cell()]);
        const table = schema.nodes['table'].create(null, [row, row, row]);
        dispatch(state.tr.replaceSelectionWith(table).scrollIntoView());
      },
      select: (state: EditorState): boolean => !isInTable(state),
    }),

    new MenuItem({
      title: 'Add Row Above',
      label: 'Add Row Above',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        addRowBefore(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Add Row Below',
      label: 'Add Row Below',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        addRowAfter(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Delete Row',
      label: 'Delete Row',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        deleteRow(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Add Column Before',
      label: 'Add Column Before',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        addColumnBefore(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Add Column After',
      label: 'Add Column After',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        addColumnAfter(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Delete Column',
      label: 'Delete Column',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        deleteColumn(state, dispatch);
      },
      select: isInTable,
    }),

    new MenuItem({
      title: 'Delete Table',
      label: 'Delete Table',
      run: (state: EditorState, dispatch: (tr: Transaction) => void): void => {
        deleteTable(state, dispatch);
      },
      select: isInTable,
    }),
  ];

  const menuDropdown = new Dropdown(items, { label: 'Table' });

  return { plugins: [tablePlugin, toolbarPlugin], menuDropdown };
}
