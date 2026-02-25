import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { ProsemirrorEditorComponent } from './prosemirror-editor.component';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, ProsemirrorEditorComponent],
  exports: [ProsemirrorEditorComponent],
})
export class ProsemirrorEditorModule {}
