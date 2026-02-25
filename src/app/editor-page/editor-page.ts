import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Editor, NgxEditorComponent, NgxEditorMenuComponent, marks, nodes as basicNodes } from 'ngx-editor';
import { Schema } from 'prosemirror-model';
import { keymap } from 'prosemirror-keymap';
import type { Command } from 'prosemirror-state';
import {
  addColumnAfter,
  addColumnBefore,
  addRowAfter,
  addRowBefore,
  columnResizing,
  deleteColumn,
  deleteRow,
  deleteTable,
  goToNextCell,
  mergeCells,
  splitCell,
  tableEditing,
  tableNodes,
  toggleHeaderCell,
  toggleHeaderColumn,
  toggleHeaderRow
} from 'prosemirror-tables';

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [FormsModule, NgxEditorComponent, NgxEditorMenuComponent],
  templateUrl: './editor-page.html',
  styleUrl: './editor-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditorPage implements OnInit, OnDestroy {
  editor!: Editor;
  html = '<p>Start typing…</p>';
  currentUrl = window.location.href;

  ngOnInit(): void {
    const nodes = Object.assign(
      {},
      basicNodes,
      tableNodes({
        tableGroup: 'block',
        cellContent: 'block+',
        cellAttributes: {}
      })
    );

    const schema = new Schema({ nodes, marks });

    this.editor = new Editor({ schema });

    // Key bindings for table navigation
    this.editor.registerPlugin(
      keymap({
        Tab: goToNextCell(1),
        'Shift-Tab': goToNextCell(-1)
      })
    );

    // Table behavior + column resizing (keep tableEditing last-ish)
    this.editor.registerPlugin(columnResizing());
    this.editor.registerPlugin(tableEditing());
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  insertTable(rows = 3, cols = 3, withHeaderRow = true): void {
    const { state, dispatch } = this.editor.view;
    const { schema } = state;

    const table = this.createTable(schema, rows, cols, withHeaderRow);
    if (!table) return;

    dispatch(state.tr.replaceSelectionWith(table).scrollIntoView());
    this.editor.view.focus();
  }

  runTableCommand(command: Command): void {
    const { state, dispatch } = this.editor.view;
    command(state, dispatch);
    this.editor.view.focus();
  }

  private createTable(schema: Schema, rows: number, cols: number, withHeaderRow: boolean) {
    const tableType = schema.nodes['table'];
    const rowType = schema.nodes['table_row'];
    const cellType = schema.nodes['table_cell'];
    const headerCellType = schema.nodes['table_header'];
    const paragraphType = schema.nodes['paragraph'];

    if (!tableType || !rowType || !cellType || !headerCellType || !paragraphType) return null;

    const rowsNodes = [];

    for (let r = 0; r < rows; r++) {
      const cells = [];
      for (let c = 0; c < cols; c++) {
        const type = withHeaderRow && r === 0 ? headerCellType : cellType;
        const cell =
          type.createAndFill() ??
          type.create({}, paragraphType.createAndFill() ?? paragraphType.create());
        cells.push(cell);
      }

      const row = rowType.createAndFill(null, cells) ?? rowType.create({}, cells);
      rowsNodes.push(row);
    }

    return tableType.createAndFill(null, rowsNodes) ?? tableType.create({}, rowsNodes);
  }

  // Expose commands to template
  protected readonly tableCommands = {
    addColumnBefore,
    addColumnAfter,
    deleteColumn,
    addRowBefore,
    addRowAfter,
    deleteRow,
    mergeCells,
    splitCell,
    toggleHeaderRow,
    toggleHeaderColumn,
    toggleHeaderCell,
    deleteTable
  };

  handleTableMenuChange(action: string | null | undefined): void {
    if (!action) {
      return;
    }

    switch (action) {
      case 'insert':
        this.insertTable();
        break;
      case 'row-before':
        this.runTableCommand(this.tableCommands.addRowBefore);
        break;
      case 'row-after':
        this.runTableCommand(this.tableCommands.addRowAfter);
        break;
      case 'row-delete':
        this.runTableCommand(this.tableCommands.deleteRow);
        break;
      case 'col-before':
        this.runTableCommand(this.tableCommands.addColumnBefore);
        break;
      case 'col-after':
        this.runTableCommand(this.tableCommands.addColumnAfter);
        break;
      case 'col-delete':
        this.runTableCommand(this.tableCommands.deleteColumn);
        break;
      case 'merge':
        this.runTableCommand(this.tableCommands.mergeCells);
        break;
      case 'split':
        this.runTableCommand(this.tableCommands.splitCell);
        break;
      case 'header-row':
        this.runTableCommand(this.tableCommands.toggleHeaderRow);
        break;
      case 'header-col':
        this.runTableCommand(this.tableCommands.toggleHeaderColumn);
        break;
      case 'header-cell':
        this.runTableCommand(this.tableCommands.toggleHeaderCell);
        break;
      case 'delete-table':
        this.runTableCommand(this.tableCommands.deleteTable);
        break;
    }
  }
}

