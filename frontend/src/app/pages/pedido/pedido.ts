import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { ApiOrder } from '../../core/api.models';
import { EMPTY, catchError, interval, startWith, switchMap } from 'rxjs';
import { PedidoService } from './pedido.service';
import { StoreApiService } from '../../core/store-api.service';
import { mensagemErroApi } from '../../core/api-error';

@Component({
  imports: [RouterLink],
  selector: 'app-pedido',
  styleUrl: './pedido.scss',
  templateUrl: './pedido.html',
})
export class Pedido {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly pedido = inject(PedidoService);
  private readonly api = inject(StoreApiService);
  readonly erro = signal('');
  readonly carregando = signal(false);
  readonly etapas = [
    'Confirmado',
    'Em preparação',
    'Em trânsito',
    'Entregue'
  ];

  private readonly etapaPorStatus: Record<ApiOrder['status'], number> = {
    pendente: 0,
    confirmado: 0,
    preparacao: 1,
    enviado: 2,
    entregue: 3,
    cancelado: -1,
  };

  private readonly descricaoStatus: Record<ApiOrder['status'], string> = {
    pendente: 'Confirmado',
    confirmado: 'Confirmado',
    preparacao: 'Em preparação',
    enviado: 'Em trânsito',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
  };

  constructor() {
    const idParametro = this.route.snapshot.paramMap.get('id');
    const id = idParametro === null ? this.pedido.atual()?.id : Number(idParametro);
    if (id !== undefined) {
      this.pedido.atual.set(null);
      if (!Number.isSafeInteger(id) || id < 1) {
        this.erro.set('Pedido não encontrado.');
        return;
      }

      this.carregando.set(true);
      interval(15_000).pipe(
        startWith(0),
        switchMap(() => this.api.getOrder(id).pipe(
          catchError((error: unknown) => {
            this.erro.set(mensagemErroApi(error, 'Não foi possível atualizar o status do pedido.'));
            this.carregando.set(false);
            return EMPTY;
          })
        )),
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: (order) => {
          this.pedido.criarDaApi(order);
          this.erro.set('');
          this.carregando.set(false);
        }
      });
      return;
    }

    this.carregando.set(true);
    this.api.listMyOrders().subscribe({
      next: (orders) => {
        if (orders.length) {
          this.pedido.criarDaApi(orders[0]);
          this.monitorarPedido(orders[0].id);
        }
        this.carregando.set(false);
      },
      error: (error: unknown) => {
        this.erro.set(mensagemErroApi(error, 'Entre na sua conta para acompanhar seus pedidos.'));
        this.carregando.set(false);
      }
    });
  }

  get etapaAtual(): number {
    const status = this.pedido.atual()?.status;
    return status === undefined ? -1 : this.etapaPorStatus[status];
  }

  etapaConcluida(indice: number): boolean {
    return this.etapaAtual >= 0 && indice < this.etapaAtual;
  }

  etapaAtiva(indice: number): boolean {
    return indice === this.etapaAtual;
  }

  get statusAtual(): string {
    const status = this.pedido.atual()?.status;
    return status ? this.descricaoStatus[status] : '';
  }

  formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  formatarData(valor: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'medium'
    }).format(new Date(valor));
  }

  private monitorarPedido(id: number): void {
    interval(15_000).pipe(
      switchMap(() => this.api.getOrder(id).pipe(
        catchError((error: unknown) => {
          this.erro.set(mensagemErroApi(error, 'Não foi possível atualizar o status do pedido.'));
          return EMPTY;
        })
      )),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (order) => {
        this.pedido.criarDaApi(order);
        this.erro.set('');
      },
    });
  }
}
