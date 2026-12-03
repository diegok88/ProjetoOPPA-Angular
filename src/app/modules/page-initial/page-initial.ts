import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

const DIR = 'images';

@Component({
  selector: 'app-page-initial',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './page-initial.html',
  styleUrl: './page-initial.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageInitial implements OnInit, AfterViewInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);

  // ---------- imagens ----------
  readonly imagemHero = `${DIR}/operador-1.png`;

  readonly chaoFabrica = [
    {
      src: `${DIR}/operador-1.png`,
      alt: 'Operadora de capacete amarelo conferindo peças metálicas com prancheta na mão',
      fala: '“Registro a ocorrência no painel e volto para a máquina.”',
      credito: 'Operadora de linha · Turno da manhã',
    },
    {
      src: `${DIR}/operador-2.png`,
      alt: 'Operador de capacete amarelo acionando o painel de controle da máquina',
      fala: '“Sei exatamente para quem direcionar a falha.”',
      credito: 'Operador de máquina · Painel de controle',
    },
    {
      src: `${DIR}/operador-3.png`,
      alt: 'Operador de capacete amarelo de braços cruzados ao lado da máquina de produção',
      fala: '“Pela primeira vez vejo o meu resultado do turno.”',
      credito: 'Operador CNC · Posto de trabalho',
    },
  ];

  // ---------- interface ----------
  readonly menuAberto = signal(false);
  readonly toasts = signal<{ id: number; mensagem: string; tipo: 'success' | 'error' }[]>([]);

  readonly cronometro = signal('00:42:18');
  private segundos = 42 * 60 + 18;

  private relogio?: ReturnType<typeof setInterval>;
  private observador?: IntersectionObserver;
  private seqToast = 0;

  // ---------- conteúdo ----------
  readonly metricas = [
    {
      icone: 'sensors',
      titulo: 'Instalável em qualquer ativo',
      texto:
        'Funciona em máquinas de qualquer fabricante, modelo ou ano, sem exigir integração com o controlador da máquina.',
    },
    {
      icone: 'schedule',
      titulo: 'Monitoramento 24 horas por dia',
      texto:
        'Acompanha o ativo em todos os turnos, de forma contínua e sem apontamento manual do operador.',
    },
    {
      icone: 'savings',
      titulo: 'Baixo custo de implementação',
      texto:
        'Instalação simples e hardware acessível por ativo, sem a licença de um supervisório industrial.',
    },
    {
      icone: 'shield_lock',
      titulo: 'Segurança da informação',
      texto:
        'Acesso restrito por perfil, autenticação em dois níveis, senhas protegidas e trilha de auditoria de cada alteração.',
    },
  ];

  readonly problemas = [
    {
      icone: 'release_alert',
      tom: 'tone-orange',
      titulo: 'Demora no atendimento',
      texto:
        'Quando a máquina para, o operador precisa sair do posto e procurar o gestor. Sem um direcionamento automático da ocorrência, o ativo continua parado enquanto a informação ainda não chegou a quem pode resolver.',
    },
    {
      icone: 'verified',
      tom: 'tone-green',
      titulo: 'Falta de registro do desempenho',
      texto:
        'O trabalho de cada operador não fica registrado em lugar nenhum. Sem histórico, a avaliação depende da percepção do gestor e o bom desempenho de um turno se perde quando o turno termina.',
    },
    {
      icone: 'list_alt',
      tom: 'tone-blue',
      titulo: 'Demora na resolução das falhas',
      texto:
        'Cada falha acaba tratada como se fosse a primeira vez. Sem um histórico de falhas e soluções, o mesmo problema é redescoberto várias vezes e a máquina permanece parada por mais tempo.',
    },
  ];

  readonly etapas = [
    {
      icone: 'sensors',
      tom: 'tone-blue',
      titulo: 'A máquina informa o estado',
      texto:
        'As luzes da sinaleira mostram se o ativo está produzindo, parado ou em falha. É desse sinal que todo o acompanhamento começa.',
    },
    {
      icone: 'memory',
      tom: 'tone-green',
      titulo: 'O dispositivo faz a leitura',
      texto:
        'Um equipamento pequeno, instalado no painel, identifica o estado da máquina e registra o instante exato de cada mudança.',
    },
    {
      icone: 'dns',
      tom: 'tone-yellow',
      titulo: 'O sistema organiza os dados',
      texto:
        'As informações chegam ao servidor, que identifica o operador responsável naquele momento e soma o tempo de cada estado ao fim do turno.',
    },
    {
      icone: 'dashboard',
      tom: 'tone-purple',
      titulo: 'O gestor acompanha',
      texto:
        'O painel mostra a situação da máquina e do operador em tempo real, sem precisar atualizar a página.',
    },
  ];

  readonly perfis = [
    {
      icone: 'engineering',
      tom: 'tone-blue',
      titulo: 'Operador',
      texto: 'Vê apenas a própria eficiência e o ativo a que está vinculado.',
      itens: ['Eficiência pessoal do turno', 'Estado do ativo alocado'],
    },
    {
      icone: 'fact_check',
      tom: 'tone-green',
      titulo: 'Supervisor',
      texto:
        'Acompanha a eficiência dos colaboradores sob sua responsabilidade e o estado dos ativos.',
      itens: ['Equipe sob sua responsabilidade', 'Ocorrências com direcionamento'],
    },
    {
      icone: 'person_pin',
      tom: 'tone-purple',
      titulo: 'Gerente',
      texto:
        'Visão consolidada da produção: compara a eficiência entre operadores, ativos e turnos e enxerga onde o tempo improdutivo se concentra.',
      itens: ['Visão consolidada da fábrica', 'Comparativo de eficiência e auditoria'],
    },
  ];

  readonly stack = [
    'ESP32',
    'WebSocket',
    'NestJS',
    'TypeScript',
    'PostgreSQL',
    'Prisma',
    'Angular',
    'Chart.js',
  ];

  readonly disponibilidade = [
    { nome: 'Prensa 03', valor: 78, cor: 'var(--color-green)' },
    { nome: 'Torno CNC 01', valor: 64, cor: 'var(--color-action)' },
    { nome: 'Esteira 07', valor: 41, cor: 'var(--color-orange)' },
  ];

  readonly eficienciaOperador = [
    { nome: 'Carlos Mendes', valor: 112, largura: 100, cor: 'var(--color-green)' },
    { nome: 'Juliana Prado', valor: 87, largura: 87, cor: 'var(--color-action)' },
    { nome: 'Rafael Duarte', valor: -6, largura: 12, cor: 'var(--color-negative)' },
  ];

  // ---------- ciclo de vida ----------
  ngOnInit(): void {
    this.relogio = setInterval(() => {
      this.segundos++;

      const h = String(Math.floor(this.segundos / 3600)).padStart(2, '0');
      const m = String(Math.floor((this.segundos % 3600) / 60)).padStart(2, '0');
      const s = String(this.segundos % 60).padStart(2, '0');

      this.cronometro.set(`${h}:${m}:${s}`);
    }, 1000);
  }

  ngAfterViewInit(): void {
    this.observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('visible');
          this.observador?.unobserve(e.target);
        }
      },
      { threshold: 0.12 },
    );

    const alvos = (this.el.nativeElement as HTMLElement).querySelectorAll('.reveal');
    alvos.forEach((el: Element, i: number) => {
      (el as HTMLElement).style.transitionDelay = `${(i % 4) * 60}ms`;
      this.observador!.observe(el);
    });

    // Abriu a pagina ja com hash (#problema), posiciona depois do primeiro render.
    const hash = window.location.hash.replace('#', '');
    if (hash) setTimeout(() => this.irPara(hash), 120);
  }

  ngOnDestroy(): void {
    if (this.relogio) clearInterval(this.relogio);
    this.observador?.disconnect();
  }

  // ---------- navegação por âncora ----------
  irPara(id: string, ev?: Event): void {
    ev?.preventDefault();

    const host = this.el.nativeElement as HTMLElement;
    const alvo = host.querySelector(`#${id}`) as HTMLElement | null;
    if (!alvo) return;

    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });

    history.replaceState(null, '', `#${id}`);
  }

  irParaComMenu(id: string, ev: Event): void {
    this.fecharMenu();
    this.irPara(id, ev);
  }

  // ---------- ações ----------
  alternarMenu(): void {
    this.menuAberto.update((v) => !v);
  }

  fecharMenu(): void {
    this.menuAberto.set(false);
  }

  avisar(mensagem: string): void {
    const id = ++this.seqToast;
    this.toasts.update((l) => [...l, { id, mensagem, tipo: 'success' }]);
    setTimeout(() => this.fecharToast(id), 3000);
  }

  fecharToast(id: number): void {
    this.toasts.update((l) => l.filter((t) => t.id !== id));
  }
}
