import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import type { ApiOrder } from '../../core/api.models';
import { StoreApiService } from '../../core/store-api.service';
import { Pedido } from './pedido';
import { PedidoService } from './pedido.service';

describe('Pedido', () => {
  let component: Pedido;
  let fixture: ComponentFixture<Pedido>;
  let pedidoService: PedidoService;

  const order: ApiOrder = {
    id: 42,
    user_id: 1,
    status: 'preparacao',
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
      imports: [Pedido],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '42' } } } },
        { provide: StoreApiService, useValue: { getOrder: () => of(order) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Pedido);
    component = fixture.componentInstance;
    pedidoService = TestBed.inject(PedidoService);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the selected order for the tracking page', () => {
    expect(pedidoService.atual()?.codigo).toBe('#42');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('#42');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Status atual: Em preparação.');
    expect(component.etapaConcluida(0)).toBe(true);
    expect(component.etapaAtiva(1)).toBe(true);
  });
});
