import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import type { ApiOrder } from '../../core/api.models';
import { StoreApiService } from '../../core/store-api.service';
import { Pedidos } from './pedidos';

describe('Pedidos', () => {
  let component: Pedidos;
  let fixture: ComponentFixture<Pedidos>;
  let updatedStatus: ApiOrder['status'] | undefined;

  beforeEach(async () => {
    updatedStatus = undefined;
    const order: ApiOrder = {
      id: 1,
      user_id: 1,
      status: 'confirmado',
      total: '50.00',
      created_at: '2026-11-25T12:00:00.000000Z',
      shipping_name: 'Cliente',
      shipping_email: 'cliente@example.com',
      shipping_phone: null,
      shipping_cep: null,
      shipping_street: null,
      shipping_number: null,
      shipping_complement: null,
      shipping_neighborhood: null,
      shipping_city: null,
      shipping_state: null,
      payment_method: null,
      items_count: 1,
    };

    await TestBed.configureTestingModule({
      imports: [Pedidos],
      providers: [{
        provide: StoreApiService,
        useValue: {
          listOrders: () => of([order]),
          updateOrderStatus: (_id: number, status: ApiOrder['status']) => {
            updatedStatus = status;
            return of({ ...order, status });
          },
        }
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the order to preparation using the API status', () => {
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    select.value = 'Em preparação';
    select.dispatchEvent(new Event('change'));

    expect(updatedStatus).toBe('preparacao');
    expect(component.pedidos()[0].status).toBe('Em preparação');
    expect(component.pedidos()[0].codigo).toBe('#1');
  });
});
