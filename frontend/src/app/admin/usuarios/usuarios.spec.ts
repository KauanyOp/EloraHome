import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Usuarios } from './usuarios';
import { StoreApiService } from '../../core/store-api.service';

const users = [
  { id: 1, name: 'Ana Souza', email: 'ana.souza@example.com', phone: '(11) 98765-4321', birth_date: null, cep: null, street: null, number: null, complement: null, neighborhood: null, city: null, state: null, is_admin: false, is_active: true },
  { id: 2, name: 'Camila Oliveira', email: 'camila@example.com', phone: '(31) 96543-2109', birth_date: null, cep: null, street: null, number: null, complement: null, neighborhood: null, city: null, state: null, is_admin: false, is_active: false }
];

describe('Usuarios', () => {
  let component: Usuarios;
  let fixture: ComponentFixture<Usuarios>;
  let statusUpdate: { id: number; patch: Record<string, unknown> } | undefined;

  beforeEach(async () => {
    statusUpdate = undefined;
    const api = {
      listUsers: () => of(users),
      updateUserStatus: (id: number, is_active: boolean) => {
        const patch = { is_active };
        statusUpdate = { id, patch };
        const user = users.find((item) => item.id === id)!;
        return of({ ...user, ...patch });
      },
    };
    await TestBed.configureTestingModule({
      imports: [Usuarios],
      providers: [{ provide: StoreApiService, useValue: api }],
    }).compileComponents();

    fixture = TestBed.createComponent(Usuarios);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters users by name or email and by status', () => {
    component.busca.set('ANA.SOUZA');
    expect(component.usuariosFiltrados).toHaveLength(1);
    expect(component.usuariosFiltrados[0].nome).toBe('Ana Souza');

    component.busca.set('');
    component.filtroAtivo.set('Inativo');
    expect(component.usuariosFiltrados.length).toBeGreaterThan(0);
    expect(component.usuariosFiltrados.every((usuario) => usuario.status === 'Inativo')).toBe(true);
  });

  it('changes status through a clearly labeled action and has no create or delete buttons', () => {
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('button[aria-label^="Excluir"]')).toBeNull();
    expect(root.querySelector('.botao-novo-usuario')).toBeNull();
    expect(root.querySelectorAll('.acoes-usuario button')).toHaveLength(0);

    const deactivateButton = root.querySelector('button[aria-label="Desativar Ana Souza"]') as HTMLButtonElement;
    expect(deactivateButton.textContent?.trim()).toBe('Desativar');
    deactivateButton.click();

    expect(statusUpdate).toEqual({ id: 1, patch: { is_active: false } });
    expect(component.usuarios().find((usuario) => usuario.id === 1)?.status).toBe('Inativo');
    fixture.detectChanges();
    expect(root.querySelector('button[aria-label="Ativar Ana Souza"]')?.textContent?.trim()).toBe('Ativar');
  });
});
