# ProseMirror Angular ControlValueAccessor — Strict TypeScript

A fully-featured rich-text editor Angular component backed by ProseMirror that integrates seamlessly with both **Template-driven** and **Reactive** Angular forms via the `ControlValueAccessor` interface.

---

## Install dependencies

```bash
npm install prosemirror-state prosemirror-view prosemirror-model \
            prosemirror-schema-basic prosemirror-schema-list \
            prosemirror-example-setup orderedmap
```

Import the bundled CSS that `prosemirror-example-setup` expects in your global `styles.scss` / `angular.json`:

```scss
// styles.scss
@import 'prosemirror-view/style/prosemirror.css';
@import 'prosemirror-example-setup/style/style.css';
@import 'prosemirror-menu/style/menu.css';
```

---

## Files

| File | Purpose |
|------|---------|
| `prosemirror-editor.component.ts` | Component class + CVA implementation |
| `prosemirror-editor.component.html` | Template |
| `prosemirror-editor.component.scss` | Styles (toolbar, editor body, placeholder) |
| `prosemirror-editor.module.ts` | NgModule declaration + exports |
| `demo-usage.component.ts` | Example reactive form usage |

---

## Usage

### 1. Import the module

```ts
import { ProsemirrorEditorModule } from './prosemirror-editor/prosemirror-editor.module';

@NgModule({
  imports: [ProsemirrorEditorModule, ReactiveFormsModule],
})
export class AppModule {}
```

### 2. Use in a Reactive Form

```html
<form [formGroup]="form">
  <app-prosemirror-editor
    formControlName="body"
    placeholder="Start writing…"
    [minHeight]="200"
  ></app-prosemirror-editor>
</form>
```

```ts
this.form = this.fb.group({
  body: ['<p>Initial <strong>HTML</strong></p>', Validators.required],
});
```

### 3. Use in a Template-driven Form

```html
<form #f="ngForm">
  <app-prosemirror-editor
    name="body"
    [(ngModel)]="bodyHtml"
    required
  ></app-prosemirror-editor>
</form>
```

---

## Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `placeholder` | `string` | `'Start typing…'` | Placeholder text |
| `disabled` | `boolean` | `false` | Disable editing |
| `minHeight` | `number` | `160` | Min height of editing area (px) |

---

## Strict TypeScript details

Enable strict mode in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

Key strict decisions in the component:

| Decision | Detail |
|---|---|
| `HtmlString` type alias | Brands `string` to make intent explicit; avoids passing bare strings where HTML is expected |
| `OnChangeFn` / `OnTouchedFn` | Named aliases for the CVA callback signatures |
| All methods have explicit access modifiers | `public` on lifecycle hooks and CVA methods; `private` on all internal helpers |
| Every variable has an explicit type annotation | No `let x = …` without `: T` |
| No `any` | `OrderedMap<object>` instead of `OrderedMap<any>`; ProseMirror nodes typed as `ProsemirrorNode` |
| `readonly` on injected service | `private readonly cdr: ChangeDetectorRef` |
| Typed `handleDOMEvents` callback | `(_view: EditorView, _event: Event): boolean` |
| `forwardRef` fully typed | Returns `typeof ProsemirrorEditorComponent` |

---

## How it works

### ControlValueAccessor contract

| CVA method | What we do |
|-----------|------------|
| `writeValue(html)` | Re-creates the ProseMirror document by parsing the HTML string |
| `registerOnChange(fn)` | Stores `fn`; called on every `dispatchTransaction` where `tr.docChanged` |
| `registerOnTouched(fn)` | Stores `fn`; called on the `blur` DOM event |
| `setDisabledState(bool)` | Toggles `editable` prop on the `EditorView` |

### Value format
The component reads and emits **HTML strings** (inner HTML of the serialized ProseMirror document), making it easy to store in a database and re-hydrate.

### Schema
Uses `prosemirror-schema-basic` extended with list nodes from `prosemirror-schema-list`, giving you paragraphs, headings, blockquotes, code blocks, lists, and inline marks (bold, italic, code, link).
