import { EditorState, Plugin } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { MenuItem } from 'prosemirror-menu';

import type { MentionState, PlaceholderPluginOptions, PlaceholderPluginBuild } from './types';
import { placeholderPluginKey } from './plugin-key';
import { applyMentionState } from './state';
import { PlaceholderPluginView } from './plugin-view';

export { PlaceholderWidgetNodeView } from './node-view';
export type { PlaceholderPluginOptions, PlaceholderPluginBuild } from './types';

export function createPlaceholderPlugin(options: PlaceholderPluginOptions): PlaceholderPluginBuild {
  const { schema, appRef, environmentInjector } = options;
  let pluginView: PlaceholderPluginView | null = null;

  const plugin = new Plugin<MentionState>({
    key: placeholderPluginKey,

    state: {
      init(): MentionState {
        return { active: false, query: '', from: 0, dismissed: false };
      },
      apply: applyMentionState,
    },

    view(editorView: EditorView): { update(v: EditorView, prev: EditorState): void; destroy(): void } {
      pluginView = new PlaceholderPluginView(editorView, schema, appRef, environmentInjector);
      return pluginView;
    },

    props: {
      handleKeyDown(_view: EditorView, event: KeyboardEvent): boolean {
        return pluginView?.handleKeyDown(event) ?? false;
      },
    },
  });

  const menuItem = new MenuItem({
    title: 'Insert Placeholder',
    label: '{ } Placeholder',
    run(): void {
      pluginView?.openModal();
    },
  });

  return { plugin, menuItem };
}
