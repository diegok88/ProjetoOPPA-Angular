import { Component, input, output } from '@angular/core';
import { RecordType } from '../../constants/operation-map.const';
import { ToggleOption } from '../toogle/toogle';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

@Component({
  selector: 'app-toggle-ass',
  imports: [FormsModule, MatButtonToggleModule],
  templateUrl: './toggle-ass.html',
  styleUrl: './toggle-ass.scss',
})
export class ToggleAss {
  protected options: ToggleOption[] = [
    { value: 'informacao', label: 'Informação' },
    { value: 'eliminar', label: 'Eliminar' },
    { value: 'auditoria', label: 'Auditoria' },
  ];
  protected label: string = '';

  public onRegistroAtual = input<RecordType | null>(null);

  public onMudarRegistro = output<RecordType>();

  onSelect(value: RecordType): void {
    this.onMudarRegistro.emit(value);
  }
}
