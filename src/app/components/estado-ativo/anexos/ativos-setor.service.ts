import { computed, inject, Injectable, NgZone, OnDestroy, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../constants/environment.const';
import {
  AtivoIdentificado,
  ContadorTempo,
  CronometroTick,
  ErroSocket,
  EstadoAtivoListagemModel,
  EstadoTrocado,
  RespostaEntrarSetor,
  ResumoSetor,
  ResumoSetorPayload,
  SetorContadorPayload,
} from './estado-ativo.model';
import { pesoEstado } from './estado-ativo.util';

const RESUMO_VAZIO: ResumoSetor = {
  total: 0,
  produzindo: 0,
  parado: 0,
  falha: 0,
};

const CONTADOR_VAZIO: ContadorTempo = {
  total: 0,
  produzindo: 0,
  parado: 0,
  falha: 0,
};

@Injectable({ providedIn: 'root' })
export class AtivosSetorService implements OnDestroy {
  private readonly ngZone = inject(NgZone);

  private socket: Socket | null = null;
  private relogio: ReturnType<typeof setInterval> | null = null;
  private sincronizacaoTimer: ReturnType<typeof setTimeout> | null = null;
  private avisoTimer: ReturnType<typeof setTimeout> | null = null;
  private setorIdAtual: string | null = null;

  private readonly conectadoSignal = signal(false);
  private readonly carregandoSignal = signal(false);
  private readonly ativosSignal = signal<EstadoAtivoListagemModel[]>([]);
  private readonly resumoSignal = signal<ResumoSetor>(RESUMO_VAZIO);
  private readonly contadorSignal = signal<ContadorTempo>(CONTADOR_VAZIO);
  private readonly temposSignal = signal<Record<string, number>>({});
  private readonly avisoSignal = signal<string | null>(null);
  private readonly ativoProprioSignal = signal<string | null>(null);

  readonly agora = signal(Date.now());
  readonly setorAtual = signal<string | null>(null);

  readonly isConectado = this.conectadoSignal.asReadonly();
  readonly carregando = this.carregandoSignal.asReadonly();
  readonly resumo = this.resumoSignal.asReadonly();
  readonly contador = this.contadorSignal.asReadonly();
  readonly ativos = this.ativosSignal.asReadonly();
  readonly aviso = this.avisoSignal.asReadonly();
  readonly ativoProprio = this.ativoProprioSignal.asReadonly();

  readonly totalAtivos = computed(() => this.ativosSignal().length);

  readonly vazio = computed(() => !this.carregandoSignal() && this.ativosSignal().length === 0);

  readonly ativosOrdenados = computed(() =>
    [...this.ativosSignal()].sort((a, b) => {
      const peso = pesoEstado(a.tipoEstado) - pesoEstado(b.tipoEstado);
      if (peso !== 0) return peso;
      return new Date(a.dataInicial).getTime() - new Date(b.dataInicial).getTime();
    }),
  );

  readonly tempoTotalDia = computed(() => this.contadorSignal().total);

  constructor() {
    this.iniciarRelogio();
  }

  entrarNoSetor(setorId: string): void {
    if (!setorId) return;

    if (this.setorIdAtual === setorId) {
      if (this.socket?.connected) this.entrarNaSala();
      else this.garantirSocket();
      return;
    }

    /* troca de setor: avisa o servidor e sai da sala antiga */
    if (this.setorIdAtual && this.socket?.connected) {
      this.socket.emit('sairSetor', { setorId: this.setorIdAtual });
    }

    this.limparSincronizacao();
    this.limparAviso();

    this.setorIdAtual = setorId;
    this.setorAtual.set(setorId);
    this.ativosSignal.set([]);
    this.resumoSignal.set(RESUMO_VAZIO);
    this.contadorSignal.set(CONTADOR_VAZIO);
    this.temposSignal.set({});
    this.carregandoSignal.set(true);

    this.garantirSocket();
  }

  sairDoSetor(): void {
    if (this.socket?.connected && this.setorIdAtual) {
      this.socket.emit('sairSetor', { setorId: this.setorIdAtual });
    }

    this.limparSincronizacao();
    this.limparAviso();

    this.setorIdAtual = null;
    this.setorAtual.set(null);
    this.ativosSignal.set([]);
    this.resumoSignal.set(RESUMO_VAZIO);
    this.contadorSignal.set(CONTADOR_VAZIO);
    this.temposSignal.set({});
    this.carregandoSignal.set(false);
  }

  /** Sincronização manual (botão Atualizar) */
  recarregar(): void {
    if (!this.setorIdAtual) return;

    if (this.socket?.connected) {
      this.entrarNaSala();
      return;
    }

    this.carregandoSignal.set(true);
    this.garantirSocket();
  }

  fecharAviso(): void {
    this.limparAviso();
  }

  tempoDecorrido(estado: EstadoAtivoListagemModel | null | undefined): number {
    if (!estado) return 0;
    if (!estado.status) return estado.duracao ?? 0;

    const doServidor = this.temposSignal()[estado.tagAtivoId];
    if (doServidor !== undefined) return doServidor;

    const inicio = new Date(estado.dataInicial).getTime();
    if (isNaN(inicio)) return 0;

    return Math.max(0, Math.floor((this.agora() - inicio) / 1000));
  }

  ngOnDestroy(): void {
    this.limparSincronizacao();
    this.limparAviso();
    if (this.relogio) clearInterval(this.relogio);
    this.socket?.disconnect();
    this.socket = null;
    this.setorIdAtual = null;
  }

  private garantirSocket(): void {
    if (this.socket) {
      if (this.socket.connected) {
        this.entrarNaSala();
      } else {
        this.carregandoSignal.set(true);
        this.socket.connect();
      }
      return;
    }

    this.socket = io(`${environment.apiUrl}/estado-ativo`, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      timeout: 20000,
    });

    this.registrarEventos();

    this.carregandoSignal.set(true);
    this.socket.connect();
  }

  private registrarEventos(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.ngZone.run(() => {
        this.conectadoSignal.set(true);
        this.limparAviso();
        if (this.setorIdAtual) this.entrarNaSala();
      });
    });

    this.socket.on('connect_error', (err: Error) => {
      this.ngZone.run(() => {
        this.conectadoSignal.set(false);
        this.carregandoSignal.set(false);

        const negado = /unauthorized|forbidden|401|403|jwt|token|sess/i.test(err.message);

        this.emitirAviso(
          negado ? 'Sessão expirada. Faça login novamente.' : 'Falha na conexão: ' + err.message,
        );
      });
    });

    this.socket.on('disconnect', () => {
      this.ngZone.run(() => {
        this.conectadoSignal.set(false);
        this.emitirAviso('Conexão perdida. Tentando reconectar…');
      });
    });

    /* terminal: o servidor informa qual ativo pertence ao usuário */
    this.socket.on('ativoIdentificado', (payload: AtivoIdentificado) => {
      this.ngZone.run(() => this.ativoProprioSignal.set(payload?.ativo ?? null));
    });

    /* estado aberto enviado na conexão (não só na troca) */
    this.socket.on('estadoAtivoAtual', (estado: EstadoAtivoListagemModel) => {
      this.ngZone.run(() => this.aplicarEstadoAtual(estado));
    });

    this.socket.on('estadoAtivoTrocado', (troca: EstadoTrocado) => {
      this.ngZone.run(() => this.aplicarTroca(troca));
    });

    this.socket.on('cronometroTick', (tick: CronometroTick) => {
      this.ngZone.run(() => {
        if (tick?.setorId && tick.setorId !== this.setorIdAtual) return;
        if (!tick?.ativo) return;
        this.temposSignal.update((m) => ({ ...m, [tick.ativo]: tick.tempo }));
      });
    });

    this.socket.on('setorResumo', (payload: ResumoSetorPayload) => {
      this.ngZone.run(() => {
        if (payload?.setorId !== this.setorIdAtual) return;
        this.resumoSignal.set({
          total: payload.total ?? 0,
          produzindo: payload.produzindo ?? 0,
          parado: payload.parado ?? 0,
          falha: payload.falha ?? 0,
        });
      });
    });

    this.socket.on('setorContador', (payload: SetorContadorPayload) => {
      this.ngZone.run(() => {
        if (payload?.setorId !== this.setorIdAtual) return;
        this.contadorSignal.set({
          total: payload.total ?? 0,
          produzindo: payload.produzindo ?? 0,
          parado: payload.parado ?? 0,
          falha: payload.falha ?? 0,
        });
      });
    });

    this.socket.on('estadoContador', (contador: ContadorTempo) => {
      this.ngZone.run(() => {
        if (this.setorIdAtual) return;
        if (!contador) return;
        this.contadorSignal.set({
          total: contador.total ?? 0,
          produzindo: contador.produzindo ?? 0,
          parado: contador.parado ?? 0,
          falha: contador.falha ?? 0,
        });
      });
    });

    this.socket.on('error_response', (data: ErroSocket) => {
      this.ngZone.run(() => {
        this.carregandoSignal.set(false);
        this.emitirAviso(data?.message || 'Erro ao sincronizar o painel.');
      });
    });
  }

  private entrarNaSala(): void {
    if (!this.socket?.connected || !this.setorIdAtual) return;

    const setorId = this.setorIdAtual;
    this.carregandoSignal.set(true);

    this.socket.emit('entrarSetor', { setorId }, (resposta: RespostaEntrarSetor) => {
      this.ngZone.run(() => {
        /* resposta de um setor que já não é o atual: descarta */
        if (this.setorIdAtual !== setorId) return;

        this.carregandoSignal.set(false);
        if (!resposta?.ok) return;

        this.ativosSignal.set(resposta.lista ?? []);
        this.resumoSignal.set(resposta.resumo ?? RESUMO_VAZIO);
      });
    });

    this.socket.emit('buscarContadorSetor', { setorId }, (contador: ContadorTempo | null) => {
      this.ngZone.run(() => {
        if (this.setorIdAtual !== setorId) return;
        if (!contador) return;
        this.contadorSignal.set({
          total: contador.total ?? 0,
          produzindo: contador.produzindo ?? 0,
          parado: contador.parado ?? 0,
          falha: contador.falha ?? 0,
        });
      });
    });
  }

  private sincronizarLista(): void {
    if (!this.socket?.connected || !this.setorIdAtual) return;

    const setorId = this.setorIdAtual;

    this.socket.emit(
      'listarEstadoAtivosSetor',
      { setorId },
      (lista: EstadoAtivoListagemModel[] | null) => {
        this.ngZone.run(() => {
          if (this.setorIdAtual !== setorId) return;
          this.ativosSignal.set(lista ?? []);
          this.carregandoSignal.set(false);
        });
      },
    );
  }

  private agendarSincronizacao(): void {
    if (this.sincronizacaoTimer) return;
    this.sincronizacaoTimer = setTimeout(() => {
      this.sincronizacaoTimer = null;
      this.sincronizarLista();
    }, 500);
  }

  private limparSincronizacao(): void {
    if (this.sincronizacaoTimer) {
      clearTimeout(this.sincronizacaoTimer);
      this.sincronizacaoTimer = null;
    }
  }

  /** estadoAtivoAtual: ponto de partida enviado na conexão */
  private aplicarEstadoAtual(estado: EstadoAtivoListagemModel): void {
    if (!estado?.tagAtivoId) return;

    const setorDoEstado = estado.tagAtivo?.ativo?.setorId ?? null;
    if (setorDoEstado && setorDoEstado !== this.setorIdAtual) return;

    const semOutro = this.ativosSignal().filter((e) => e.tagAtivoId !== estado.tagAtivoId);

    if (!estado.status) {
      this.ativosSignal.set(semOutro);
      return;
    }

    const naLista = this.ativosSignal().find((e) => e.tagAtivoId === estado.tagAtivoId);

    this.ativosSignal.set([
      ...semOutro,
      {
        ...estado,
        tagAtivo: estado.tagAtivo ?? naLista?.tagAtivo ?? null,
        alocacaoOperacional: estado.alocacaoOperacional ?? naLista?.alocacaoOperacional ?? null,
      },
    ]);
  }

  private aplicarTroca({ ativo, atual, setorId }: EstadoTrocado): void {
    if (!atual || !ativo) return;

    const tempos = { ...this.temposSignal() };
    delete tempos[ativo];
    this.temposSignal.set(tempos);

    const setorDoEvento = setorId ?? atual.tagAtivo?.ativo?.setorId ?? null;
    if (setorDoEvento && setorDoEvento !== this.setorIdAtual) return;

    const naLista = this.ativosSignal().find((e) => e.tagAtivoId === ativo);
    const semOutro = this.ativosSignal().filter((e) => e.tagAtivoId !== ativo);

    if (!atual.status) {
      this.ativosSignal.set(semOutro);
      return;
    }

    const novo: EstadoAtivoListagemModel = {
      ...atual,
      tagAtivo: atual.tagAtivo ?? naLista?.tagAtivo ?? null,
      alocacaoOperacional: atual.alocacaoOperacional ?? naLista?.alocacaoOperacional ?? null,
    };

    this.ativosSignal.set([...semOutro, novo]);

    if (!novo.tagAtivo) this.agendarSincronizacao();
  }

  private emitirAviso(mensagem: string): void {
    if (this.avisoSignal() === mensagem) return;
    this.limparAviso();
    this.avisoSignal.set(mensagem);
    this.avisoTimer = setTimeout(() => {
      this.avisoTimer = null;
      this.avisoSignal.set(null);
    }, 5000);
  }

  private limparAviso(): void {
    if (this.avisoTimer) {
      clearTimeout(this.avisoTimer);
      this.avisoTimer = null;
    }
    this.avisoSignal.set(null);
  }

  private iniciarRelogio(): void {
    this.ngZone.runOutsideAngular(() => {
      this.relogio = setInterval(() => {
        this.ngZone.run(() => this.agora.set(Date.now()));
      }, 1000);
    });
  }
}
