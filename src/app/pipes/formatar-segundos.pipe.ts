import { Pipe, PipeTransform } from '@angular/core';
import { OpcoesHms, segundosParaHms } from '../components/eficiencia-operacional/anexos/tempo.util';

@Pipe({
  name: 'hms',
  standalone: true,
  pure: true,
})
export class HmsPipe implements PipeTransform {
  transform(segundos: number | null | undefined, opcoes?: OpcoesHms): string {
    return segundosParaHms(segundos, opcoes);
  }
}
