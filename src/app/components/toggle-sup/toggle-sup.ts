import { Component, input, output } from '@angular/core';
import { ToggleOption } from '../toogle/toogle';
import { RecordType } from '../../constants/operation-map.const';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-toggle-sup',
  imports: [FormsModule, MatButtonToggleModule],
  templateUrl: './toggle-sup.html',
  styleUrl: './toggle-sup.scss',
})
export class ToggleSup {
  protected options: ToggleOption[] = [
    { value: 'informacao', label: 'Informação' },
    { value: 'situacao', label: 'Situação' },
    { value: 'auditoria', label: 'Auditoria' },
  ];
  protected label: string = '';

  public onRegistroAtual = input<RecordType | null>(null);

  public onMudarRegistro = output<RecordType>();

  onSelect(value: RecordType): void {
    this.onMudarRegistro.emit(value);
  }
}
