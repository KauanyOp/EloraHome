import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditarProduto } from './editar-produto';

describe('EditarProduto', () => {
  let component: EditarProduto;
  let fixture: ComponentFixture<EditarProduto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarProduto],
    }).compileComponents();

    fixture = TestBed.createComponent(EditarProduto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('offers product images and previews the selected image', async () => {
    fixture.detectChanges();

    const imageSelect = fixture.nativeElement.querySelector('select[name="imagem"]') as HTMLSelectElement;
    imageSelect.value = '/img/produtos/Almofadas.jpg';
    imageSelect.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    const preview = fixture.nativeElement.querySelector('.previa-imagem img') as HTMLImageElement;

    expect(component.dados.imagem).toBe('/img/produtos/Almofadas.jpg');
    expect(Array.from(imageSelect.options).some((option) => option.value === '/img/produtos/Almofadas.jpg')).toBe(true);
    expect(preview.getAttribute('src')).toBe('/img/produtos/Almofadas.jpg');
    expect(preview.getAttribute('alt')).toBe('Almofadas');
  });
});
