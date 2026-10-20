import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { RecordType } from '../../constants/operation-map.const';

export interface ToggleOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-toggle-register',
  imports: [FormsModule, MatButtonToggleModule],
  templateUrl: './toggle-register.html',
  styleUrl: './toggle-register.scss',
})
export class ToggleRegister {
  protected options: ToggleOption[] = [
    { value: 'informacao', label: 'Informação' },
    { value: 'atualizar', label: 'Atualizar' },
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
