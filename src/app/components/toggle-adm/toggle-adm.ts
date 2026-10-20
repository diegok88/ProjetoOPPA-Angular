import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { RecordType } from '../../constants/operation-map.const';
import { ToggleOption } from '../toogle/toogle';

@Component({
  selector: 'app-toggle-adm',
  imports: [FormsModule, MatButtonToggleModule],
  templateUrl: './toggle-adm.html',
  styleUrl: './toggle-adm.scss',
})
export class ToggleAdm {
  protected options: ToggleOption[] = [
    { value: 'informacao', label: 'Informação' }, 
    { value: 'status', label: 'Status' },
    { value: 'auditoria', label: 'Auditoria' },
  ];
  protected label: string = '';

  public onRegistroAtual = input<RecordType | null>(null);

  public onMudarRegistro = output<RecordType>(); 

  onSelect(value: RecordType): void {
    this.onMudarRegistro.emit(value);
  }
}
