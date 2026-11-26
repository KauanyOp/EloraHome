import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService, type ProfileUpdatePayload } from '../../core/auth.service';
import type { ApiOrder, ApiUser } from '../../core/api.models';
import { StoreApiService } from '../../core/store-api.service';
import { mensagemErroApi } from '../../core/api-error';

@Component({
  imports: [RouterLink],
  selector: 'app-perfil',
  styleUrl: './perfil.scss',
  templateUrl: './perfil.html',
})
export class Perfil {
  private readonly auth = inject(AuthService);
  private readonly api = inject(StoreApiService);
  private readonly router = inject(Router);

  readonly usuario = signal<ApiUser | null>(null);
  readonly pedidos = signal<ApiOrder[]>([]);
  readonly carregandoPerfil = signal(true);
  readonly carregandoPedidos = signal(true);
  readonly salvando = signal(false);
  readonly erroPerfil = signal('');
  readonly erroPedidos = signal('');
  readonly mensagemSalva = signal('');

  private readonly statusPedido: Record<ApiOrder['status'], string> = {
    pendente: 'Confirmado',
    confirmado: 'Confirmado',
    preparacao: 'Em preparação',
    enviado: 'Em trânsito',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
  };

  constructor() {
    this.auth.currentUser().subscribe({
      next: (user) => {
        this.carregandoPerfil.set(false);
        if (!user) {
          void this.router.navigate(['/login'], { queryParams: { redirect: '/perfil' } });
          return;
        }
        this.usuario.set(user);
      },
      error: (error: unknown) => {
        this.carregandoPerfil.set(false);
        this.erroPerfil.set(mensagemErroApi(error, 'Não foi possível carregar seu perfil.'));
      }
    });

    this.api.listMyOrders().subscribe({
      next: (orders) => {
        this.pedidos.set(orders);
        this.carregandoPedidos.set(false);
      },
      error: (error: unknown) => {
        this.erroPedidos.set(mensagemErroApi(error, 'Não foi possível carregar seus pedidos.'));
        this.carregandoPedidos.set(false);
      }
    });
  }

  salvar(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement) || !this.usuario()) {
      return;
    }

    const dados = new FormData(form);
    const valorOpcional = (campo: string): string | null => {
      const valor = String(dados.get(campo) ?? '').trim();
      return valor || null;
    };
    const payload: ProfileUpdatePayload = {
      name: String(dados.get('name') ?? '').trim(),
      email: String(dados.get('email') ?? '').trim(),
      phone: valorOpcional('phone'),
      birth_date: valorOpcional('birth_date'),
      cep: valorOpcional('cep'),
      street: valorOpcional('street'),
      number: valorOpcional('number'),
      complement: valorOpcional('complement'),
      neighborhood: valorOpcional('neighborhood'),
      city: valorOpcional('city'),
      state: valorOpcional('state')?.toUpperCase() ?? null,
    };

    this.erroPerfil.set('');
    this.mensagemSalva.set('');
    this.salvando.set(true);
    this.auth.updateProfile(payload).subscribe({
      next: (user) => {
        this.usuario.set(user);
        this.mensagemSalva.set('Seus dados foram atualizados.');
        this.salvando.set(false);
      },
      error: (error: unknown) => {
        this.erroPerfil.set(mensagemErroApi(error, 'Não foi possível salvar seus dados.'));
        this.salvando.set(false);
      }
    });
  }

  formatarStatus(status: ApiOrder['status']): string {
    return this.statusPedido[status];
  }

  sair(): void {
    this.erroPerfil.set('');
    this.auth.logout().subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (error: unknown) => this.erroPerfil.set(mensagemErroApi(error, 'Não foi possível encerrar a sessão.'))
    });
  }

  formatarData(valor: string): string {
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(new Date(valor));
  }

  formatarPreco(valor: string | number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(valor));
  }
}
