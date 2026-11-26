import { Component, HostBinding, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { CarrinhoService } from '../carrinho/carrinho.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  readonly carrinho = inject(CarrinhoService);
  readonly auth = inject(AuthService);
  readonly buscaAberta = signal(false);
  readonly termoBusca = signal('');
  private readonly router = inject(Router);
  readonly checkoutHeader = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => this.isCheckoutPath(event.urlAfterRedirects))
    ),
    { initialValue: this.isCheckoutPath(this.router.url) }
  );

  @HostBinding('class.checkout-header-host')
  get checkoutHeaderHost(): boolean {
    return this.checkoutHeader();
  }

  alternarBusca(): void {
    this.buscaAberta.update((aberta) => !aberta);
  }

  atualizarBusca(event: Event): void {
    this.termoBusca.set((event.target as HTMLInputElement).value);
  }

  buscar(event: Event): void {
    event.preventDefault();
    const termo = this.termoBusca().trim();

    this.buscaAberta.set(false);
    void this.router.navigate(['/produtos'], {
      queryParams: { q: termo || null, categoria: null, comodo: null }
    });
  }

  selecionarComodo(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const comodo = select.value;

    if (comodo) {
      void this.router.navigate(['/produtos'], { queryParams: { comodo } });
      select.value = '';
    }
  }

  private isCheckoutPath(url: string): boolean {
    const path = url.split('?')[0];
    return path === '/checkout' || path === '/pedido' || path.startsWith('/pedido/');
  }
}