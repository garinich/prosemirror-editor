import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, FormGroup } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ProsemirrorEditorComponent } from '../prosemirror-editor/prosemirror-editor.component';

@Component({
  selector: 'app-prosemirror-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ProsemirrorEditorComponent],
  templateUrl: './prosemirror-page.html',
  styleUrls: ['./prosemirror-page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProsemirrorPage {
  public readonly form: FormGroup<{ body: AbstractControl<string> }>;

  public constructor(private readonly fb: FormBuilder, private readonly sanitizer: DomSanitizer) {
    this.form = this.fb.group<{ body: AbstractControl<string> }>({
      body: this.fb.nonNullable.control('<p>Hello <strong>ProseMirror</strong>!</p>', Validators.required),
    });
  }

  public get bodyControl(): AbstractControl<string> {
    return this.form.controls.body as AbstractControl<string>;
  }

  public get safeBody(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.bodyControl.value ?? '');
  }

  public onSubmit(): void {
    if (this.form.valid) {
      console.log('Submitted HTML:', this.form.getRawValue().body);
    }
  }
}
