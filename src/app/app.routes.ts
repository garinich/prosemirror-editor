import { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';
import { EditorPage } from './editor-page/editor-page';
import { ProsemirrorPage } from './prosemirror-page/prosemirror-page';

export const appRoutes: Routes = [
  {
    path: '',
    component: HomePage,
    pathMatch: 'full'
  },
  {
    path: 'editor',
    component: EditorPage
  },
  {
    path: 'prosemirror',
    component: ProsemirrorPage
  },
  {
    path: '**',
    redirectTo: ''
  }
];

