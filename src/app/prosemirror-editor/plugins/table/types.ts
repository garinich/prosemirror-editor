import type { ApplicationRef, EnvironmentInjector } from '@angular/core';
import type { Plugin } from 'prosemirror-state';
import type { Schema } from 'prosemirror-model';
import type { Dropdown } from 'prosemirror-menu';

export interface TablePluginOptions {
  schema: Schema;
  appRef: ApplicationRef;
  environmentInjector: EnvironmentInjector;
}

export interface TablePluginBuild {
  plugins: readonly Plugin[];
  menuDropdown: Dropdown;
}
