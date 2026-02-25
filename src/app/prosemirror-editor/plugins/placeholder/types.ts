import { ApplicationRef, EnvironmentInjector } from '@angular/core';
import { Plugin } from 'prosemirror-state';
import { Schema } from 'prosemirror-model';
import { MenuItem } from 'prosemirror-menu';

export interface Placeholder {
  id: string;
  name: string;
}

export interface MentionState {
  active: boolean;
  query: string;
  from: number;
  dismissed: boolean;
}

export interface PlaceholderPluginOptions {
  schema: Schema;
  appRef: ApplicationRef;
  environmentInjector: EnvironmentInjector;
}

export interface PlaceholderPluginBuild {
  plugin: Plugin;
  menuItem: MenuItem;
}
