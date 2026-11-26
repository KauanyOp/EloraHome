import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([
        { path: 'pedido', component: Header },
        { path: 'pedido/:id', component: Header },
        { path: 'produtos', component: Header },
      ])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('removes order tracking from the navigation menu', () => {
    fixture.detectChanges();
    const links = Array.from(fixture.nativeElement.querySelectorAll('nav a')) as HTMLAnchorElement[];

    expect(links.some((link) => link.textContent?.includes('Acompanhar pedido'))).toBe(false);
    expect(links.some((link) => link.textContent?.includes('Kits'))).toBe(false);
  });

  it('routes the account icon to login when signed out', () => {
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a[aria-label="Entrar"]') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('/login');
  });

  it('routes the account icon to the profile when signed in', () => {
    component.auth.token.set('test-token');
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a[aria-label="Meu perfil"]') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('/perfil');
  });

  it('restores the store navbar after returning from the order page', async () => {
    await router.navigateByUrl('/pedido');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('header').classList.contains('header-checkout')).toBe(true);

    await router.navigateByUrl('/pedido/42');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('header').classList.contains('header-checkout')).toBe(true);

    await router.navigateByUrl('/produtos');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('header').classList.contains('header-checkout')).toBe(false);
    expect(fixture.nativeElement.classList.contains('checkout-header-host')).toBe(false);
  });

  it('navigates to product results for the submitted search term', async () => {
    component.termoBusca.set('toalhas');
    component.buscar(new Event('submit', { cancelable: true }));
    await fixture.whenStable();

    expect(router.url).toContain('q=toalhas');
    expect(component.buscaAberta()).toBe(false);
  });
});
