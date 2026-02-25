import { TextSelection, Transaction } from 'prosemirror-state';

import type { MentionState } from './types';
import { placeholderPluginKey } from './plugin-key';

export function applyMentionState(tr: Transaction, prev: MentionState): MentionState {
  if ((tr.getMeta(placeholderPluginKey) as { dismissed?: boolean } | null)?.dismissed) {
    return { active: false, query: '', from: 0, dismissed: true };
  }
  if (prev.dismissed && !tr.docChanged) {
    return prev;
  }

  const sel = tr.selection;
  if (!(sel instanceof TextSelection) || !sel.empty) {
    return { active: false, query: '', from: 0, dismissed: false };
  }
  const $cursor = (sel as TextSelection).$cursor;
  if ($cursor == null) {
    return { active: false, query: '', from: 0, dismissed: false };
  }

  const textBefore = $cursor.parent.textContent.slice(0, $cursor.parentOffset);
  const match = /@(\w*)$/.exec(textBefore);
  if (match != null) {
    return {
      active: true,
      query: match[1],
      from: $cursor.pos - match[0].length,
      dismissed: false,
    };
  }
  return { active: false, query: '', from: 0, dismissed: false };
}
