import { PluginKey } from 'prosemirror-state';

import type { MentionState } from './types';

export const placeholderPluginKey = new PluginKey<MentionState>('placeholder');
