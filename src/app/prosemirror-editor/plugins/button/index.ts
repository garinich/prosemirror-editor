import { EditorState, Transaction } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { Node as ProsemirrorNode, Schema } from 'prosemirror-model';
import { MenuItem } from 'prosemirror-menu';

export { ButtonWidgetNodeView } from './node-view';

export interface ButtonPluginBuild {
  menuItem: MenuItem;
}

export function createButtonPlugin(options: { schema: Schema }): ButtonPluginBuild {
  const { schema } = options;

  const menuItem = new MenuItem({
    title: 'Insert Widget',
    label: '+ Widget',
    run: (_state: EditorState, dispatch: (tr: Transaction) => void, view: EditorView): void => {
      const node: ProsemirrorNode = schema.nodes['button_widget'].create();
      dispatch(view.state.tr.replaceSelectionWith(node));
      view.focus();
    },
  });

  return { menuItem };
}
