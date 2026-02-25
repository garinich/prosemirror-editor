// ─────────────────────────────────────────────────────────────────────────────
// Example: strictly-typed usage of ProsemirrorEditorComponent in a reactive form
// ─────────────────────────────────────────────────────────────────────────────

import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  AbstractControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProsemirrorEditorComponent } from './prosemirror-editor.component';

/** Shape of this form's value object. */
interface ArticleForm {
  body: string;
}

@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProsemirrorEditorComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">

      <app-prosemirror-editor
        formControlName="body"
        placeholder="Write your content here…"
        [minHeight]="220"
      ></app-prosemirror-editor>

      <p
        *ngIf="bodyControl.invalid && bodyControl.touched"
        class="error"
      >
        Content is required.
      </p>

      <button type="submit" [disabled]="form.invalid">Save</button>
    </form>

    <!-- Live preview of the serialised HTML -->
    <section [innerHTML]="bodyControl.value"></section>
  `,
})
export class DemoComponent {
  public readonly form: FormGroup<{ body: AbstractControl<string> }>;

  public constructor(private readonly fb: FormBuilder) {
    this.form = this.fb.group<{ body: AbstractControl<string> }>({
      body: this.fb.nonNullable.control(
        '<p>Hello <strong>world</strong>!</p>',
        Validators.required,
      ),
    });
  }

  /** Convenience getter – avoids repeated `form.get('body')` calls in the template. */
  public get bodyControl(): AbstractControl<string> {
    return this.form.controls.body;
  }

  public onSubmit(): void {
    if (this.form.valid) {
      const value: ArticleForm = this.form.getRawValue() as ArticleForm;
      console.log('Submitted HTML:', value.body);
    }
  }
}
