import { computed, inject, Injectable } from '@angular/core';
import { MenuItem } from '../interfaces/menu-item.interface';
import { AuthService } from './auth.service';
import { ROLES_MAP } from '../constants/role-map.const';

@Injectable({
  providedIn: 'root',
})
export class MenuItemService {
  private auth = inject(AuthService);

  private listaMenu: MenuItem[] = [
    // Princial acessado por todos
    {
      rotulo: 'Principal',
      icone: 'icons/home.png',
      caminho: 'principal',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1],
    },
    // Gestão acessado pela assistencia
    {
      rotulo: 'Gestão',
      icone: 'icons/group.png',
      chave: 'gestao',
      papeis: [ROLES_MAP.ASN1],
      children: [
        { rotulo: 'Colaboradores', icone: 'icons/badge.png', caminho: 'usuario' },
        {
          rotulo: 'Alocação Operacional',
          icone: 'icons/swap_horizontal_circle.png',
          caminho: 'alocacao-operacional',
        },
        {
          rotulo: 'Competência Setorial',
          icone: 'icons/demography.png',
          caminho: 'competencia-setorial',
        },
        {
          rotulo: 'Competência Operacional',
          icone: 'icons/person_apron.png',
          caminho: 'competencia-operacional',
        },
        {
          rotulo: 'Dispensas',
          icone: 'icons/calendar_add_on.png',
          caminho: 'dispensas',
        },
        { rotulo: 'Penalidades', icone: 'icons/dangerous.png', caminho: 'penalidades' },
      ],
    },
    // Gestão acessado pela administrador
    {
      rotulo: 'Gestão',
      icone: 'icons/group.png',
      chave: 'gestao',
      papeis: [ROLES_MAP.ADN1],
      children: [
        { rotulo: 'Colaboradores', icone: 'icons/badge.png', caminho: 'usuario' },
        {
          rotulo: 'Dispensas',
          icone: 'icons/calendar_add_on.png',
          caminho: 'dispensas',
        },
        { rotulo: 'Penalidades', icone: 'icons/dangerous.png', caminho: 'penalidades' },
      ],
    },
    // Gestão acessado pela gerencia
    {
      rotulo: 'Gestão',
      icone: 'icons/group.png',
      chave: 'gestao',
      papeis: [ROLES_MAP.GER1],
      children: [
        { rotulo: 'Colaboradores', icone: 'icons/badge.png', caminho: 'usuario' },
        {
          rotulo: 'Competência Setorial',
          icone: 'icons/demography.png',
          caminho: 'competencia-setorial',
        },
        {
          rotulo: 'Dispensas',
          icone: 'icons/calendar_add_on.png',
          caminho: 'dispensas',
        },
        { rotulo: 'Penalidades', icone: 'icons/dangerous.png', caminho: 'penalidades' },
      ],
    },
    // Gestão acessado pela supervisor
    {
      rotulo: 'Gestão',
      icone: 'icons/group.png',
      chave: 'gestao',
      papeis: [ROLES_MAP.SUP1],
      children: [
        { rotulo: 'Colaboradores', icone: 'icons/badge.png', caminho: 'usuario' },
        {
          rotulo: 'Alocação Operacional',
          icone: 'icons/swap_horizontal_circle.png',
          caminho: 'alocacao-operacional',
        },
        {
          rotulo: 'Competência Operacional',
          icone: 'icons/person_apron.png',
          caminho: 'competencia-operacional',
        },
        {
          rotulo: 'Dispensas',
          icone: 'icons/calendar_add_on.png',
          caminho: 'dispensas',
        },
        { rotulo: 'Penalidades', icone: 'icons/dangerous.png', caminho: 'penalidades' },
      ],
    },
    // Acessado somente pela assistencia
    {
      rotulo: 'Assistência',
      icone: 'icons/add_box.png',
      chave: 'assistencia',
      papeis: [ROLES_MAP.ASN1],
      children: [
        { rotulo: 'Perfil', icone: 'icons/assignment_ind.png', caminho: 'perfil' },
        { rotulo: 'Registros', icone: 'icons/dvr.png', caminho: 'registros' },
      ],
    },
    // Acessado somente pelo administrador
    {
      rotulo: 'Administrador',
      icone: 'icons/add_box.png',
      chave: 'administrador',
      papeis: [ROLES_MAP.ADN1],
      children: [{ rotulo: 'Registros', icone: 'icons/dvr.png', caminho: 'registros' }],
    },
    {
      rotulo: 'Solicitações',
      icone: 'icons/list_alt.png',
      chave: 'solicitacoes',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1],
      children: [
        { rotulo: 'Escrever', icone: 'icons/box_edit.png', caminho: 'solicitacoes/escrever' },
        { rotulo: 'Enviadas', icone: 'icons/outbox.png', caminho: 'solicitacoes/enviadas' },
        {
          rotulo: 'Recebidas',
          icone: 'icons/move_to_inbox.png',
          caminho: 'solicitacoes/recebidas',
        },
        {
          rotulo: 'Tipos Solicitações',
          icone: 'icons/box_add.png',
          caminho: 'solicitacoes/tipos-solicitacoes',
        },
      ],
    },
    {
      rotulo: 'Eficiência',
      icone: 'icons/insert_chart.png',
      chave: 'eficiencia',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.SUP1],
      children: [
        {
          rotulo: 'Monitoração',
          icone: 'icons/bid_landscape.png',
          caminho: 'estados-ativos',
        },
        {
          rotulo: 'Ativos',
          icone: 'icons/precision_manufacturing.png',
          caminho: 'eficiencia/ativos',
        },
        { rotulo: 'Operacional', icone: 'icons/speed.png', caminho: 'eficiencia-operacional' },
      ],
    },
    // Empresa acessado somente pelo assistência e administrador
    {
      rotulo: 'Empresa',
      icone: 'icons/factory.png',
      chave: 'empresa',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1],
      children: [
        { rotulo: 'Empresa', icone: 'icons/add_business.png', caminho: 'empresa' },
        { rotulo: 'Setores', icone: 'icons/add_column_right.png', caminho: 'setores' },
      ],
    },
    // Empresa acessado somente pelo assistência e administrador
    {
      rotulo: 'Ativos',
      icone: 'icons/settings_applications.png',
      chave: 'ativos',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1],
      children: [
        { rotulo: 'Ativos', icone: 'icons/precision_manufacturing.png', caminho: 'ativos' },
        { rotulo: 'Tags Ativos', icone: 'icons/manufacturing.png', caminho: 'tag-ativo' },
        {
          rotulo: 'Estados do Ativos',
          icone: 'icons/manage_history.png',
          caminho: 'ativos/estados-ativos',
        },
        { rotulo: 'Ocorrências', icone: 'icons/problem.png', caminho: 'ativos/ocorrencias' },
        { rotulo: 'Falhas', icone: 'icons/warning.png', caminho: 'falhas' },
        { rotulo: 'Soluções', icone: 'icons/lightbulb_circle.png', caminho: 'solucoes' },
      ],
    },
    // Empresa acessado somente pelo gerente e supervisor
    {
      rotulo: 'Ativos',
      icone: 'icons/settings_applications.png',
      chave: 'ativos',
      papeis: [ROLES_MAP.GER1, ROLES_MAP.SUP1],
      children: [
        {
          rotulo: 'Estados do Ativos',
          icone: 'icons/manage_history.png',
          caminho: 'ativos/estados-ativos',
        },
        { rotulo: 'Ocorrências', icone: 'icons/problem.png', caminho: 'ativos/ocorrencias' },
      ],
    },
    {
      rotulo: 'Usuário',
      icone: 'icons/account_box.png',
      chave: 'usuario',
      papeis: [ROLES_MAP.ASN1, ROLES_MAP.ADN1, ROLES_MAP.GER1, ROLES_MAP.SUP1],
      children: [
        { rotulo: 'Informações', icone: 'icons/id_card.png', caminho: 'informacoes' },
        { rotulo: 'Trocar senha', icone: 'icons/lock_reset.png', caminho: 'trocar-senha' },
        { rotulo: 'Trocar PIN', icone: 'icons/keyboard_lock.png', caminho: 'trocar-pin' },
      ],
    },
  ];

  public menuItens = computed(() => {
    const usuarioPerfil = this.auth.role();
    if (!usuarioPerfil) return [];

    return this.listaMenu.filter((item) => {
      if (!item.papeis || item.papeis.length === 0) return true;
      return item.papeis.includes(usuarioPerfil);
    });
  });
}
