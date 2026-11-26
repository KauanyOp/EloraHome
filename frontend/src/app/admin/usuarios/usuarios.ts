import { Component, inject, signal } from '@angular/core';
import { StoreApiService } from '../../core/store-api.service';
import type { ApiUser } from '../../core/api.models';
import { mensagemErroApi } from '../../core/api-error';

type StatusUsuario = 'Ativo' | 'Inativo';
type PerfilUsuario = 'Cliente' | 'Administrador';

interface UsuarioAdmin {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  perfil: PerfilUsuario;
  status: StatusUsuario;
}

function normalizarBusca(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

@Component({
  imports: [],
  selector: 'app-usuarios',
  styleUrl: './usuarios.scss',
  templateUrl: './usuarios.html',
})
export class Usuarios {
  private readonly api = inject(StoreApiService);
  readonly usuarios = signal<UsuarioAdmin[]>([]);
  readonly erro = signal('');
  readonly busca = signal('');
  readonly filtroAtivo = signal<'Todos' | StatusUsuario>('Todos');
  readonly filtros: ('Todos' | StatusUsuario)[] = ['Todos', 'Ativo', 'Inativo'];

  constructor() {
    this.api.listUsers().subscribe({
      next: (users) => this.usuarios.set(users.map((user) => this.toAdminUser(user))),
      error: (error: unknown) => this.erro.set(mensagemErroApi(error, 'Não foi possível carregar os usuários.'))
    });
  }

  get usuariosFiltrados(): UsuarioAdmin[] {
    const busca = normalizarBusca(this.busca().trim());

    return this.usuarios().filter((usuario) => {
      const combinaFiltro = this.filtroAtivo() === 'Todos' || usuario.status === this.filtroAtivo();
      const camposBusca = normalizarBusca(
        `${usuario.nome} ${usuario.email} ${usuario.telefone} ${usuario.perfil}`
      );

      return combinaFiltro && (!busca || camposBusca.includes(busca));
    });
  }

  atualizarBusca(event: Event): void {
    this.busca.set((event.target as HTMLInputElement).value);
  }

  alternarStatus(usuario: UsuarioAdmin): void {
    this.api.updateUserStatus(usuario.id, usuario.status !== 'Ativo').subscribe({
      next: (user) => this.replaceUser(user),
      error: (error: unknown) => this.erro.set(mensagemErroApi(error, 'Não foi possível alterar o status do usuário.'))
    });
  }

  private replaceUser(user: ApiUser): void {
    this.usuarios.update((users) => users.map((item) => item.id === user.id ? this.toAdminUser(user) : item));
  }

  private toAdminUser(user: ApiUser): UsuarioAdmin {
    return {
      id: user.id,
      nome: user.name,
      email: user.email,
      telefone: user.phone ?? '',
      perfil: user.is_admin ? 'Administrador' : 'Cliente',
      status: user.is_active ? 'Ativo' : 'Inativo'
    };
  }
}
