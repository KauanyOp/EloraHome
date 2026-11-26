import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import type { ApiOrder, ApiUser } from '../../core/api.models';
import { AuthService } from '../../core/auth.service';
import { StoreApiService } from '../../core/store-api.service';
import { Perfil } from './perfil';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;

  const usuario: ApiUser = {
    id: 1,
    name: 'Ana Cliente',
    email: 'ana@example.com',
    phone: '11999999999',
    birth_date: '1990-01-01',
    cep: null,
    street: null,
    number: null,
    complement: null,
    neighborhood: null,
    city: null,
    state: null,
    is_admin: false,
    is_active: true,
  };

  const pedido: ApiOrder = {
    id: 42,
    user_id: 1,
    status: 'enviado',
    total: '125.50',
    created_at: '2026-11-25T12:00:00.000000Z',
    shipping_name: null,
    shipping_email: null,
    shipping_phone: null,
    shipping_cep: null,
    shipping_street: null,
    shipping_number: null,
    shipping_complement: null,
    shipping_neighborhood: null,
    shipping_city: null,
    shipping_state: null,
    payment_method: null,
    items: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: () => of(usuario), updateProfile: () => of(usuario) } },
        { provide: StoreApiService, useValue: { listMyOrders: () => of([pedido]) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows the customer profile and order history', () => {
    const root = fixture.nativeElement as HTMLElement;

    expect((root.querySelector('#perfil-nome') as HTMLInputElement).value).toBe('Ana Cliente');
    expect((root.querySelector('#perfil-email') as HTMLInputElement).readOnly).toBe(false);
    expect(root.textContent).toContain('Pedido #42');
    expect(root.textContent).toContain('Em trânsito');
    expect((root.querySelector('.pedido-acompanhar') as HTMLAnchorElement).getAttribute('href')).toBe('/pedido/42');
    expect(root.querySelector('.botao-sair')).toBeTruthy();
  });
});
