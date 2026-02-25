declare module 'prosemirror-example-setup' {
  import { Plugin } from 'prosemirror-state';
  import { Schema } from 'prosemirror-model';
  import { MenuElement } from 'prosemirror-menu';

  interface MenuItemResult {
    fullMenu: MenuElement[][];
    [key: string]: unknown;
  }

  export function buildMenuItems(schema: Schema): MenuItemResult;

  export function exampleSetup(options: {
    schema: Schema;
    menuContent?: MenuElement[][];
    mapKeys?: Record<string, string | false>;
    menuBar?: boolean;
    history?: boolean;
    floatingMenu?: boolean;
  }): Plugin[];
}
