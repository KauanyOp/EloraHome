import { Component, input, output, type OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface ProdutoAdmin {
  id: number;
  nome: string;
  categoria: string;
  categoriaId: number | null;
  preco: number;
  estoque: number;
  status: 'Ativo' | 'Inativo';
  descricao?: string;
  imagem?: string | null;
}

interface CategoriaOpcao {
  id: number;
  name: string;
}

interface ImagemOpcao {
  caminho: string;
  nome: string;
}

@Component({
  imports: [FormsModule],
  selector: 'app-editar-produto',
  styleUrl: './editar-produto.scss',
  templateUrl: './editar-produto.html',
})
export class EditarProduto implements OnChanges {
  readonly produto = input<ProdutoAdmin | null>(null);
  readonly categorias = input<CategoriaOpcao[]>([]);
  readonly salvo = output<ProdutoAdmin>();
  readonly cancelar = output<void>();
  readonly imagensDisponiveis: ImagemOpcao[] = [
    { caminho: '/img/produtos/jogo-de-cama.png', nome: 'Jogo de cama' },
    { caminho: '/img/produtos/Kit-talheres.jpg', nome: 'Kit de talheres' },
    { caminho: '/img/produtos/Almofadas.jpg', nome: 'Almofadas' },
    { caminho: '/img/produtos/Jogo-de-cama-verde.jpg', nome: 'Jogo de cama verde' },
    { caminho: '/img/produtos/Toalhas-banho.jpg', nome: 'Toalhas de banho' },
    { caminho: '/img/produtos/Cesta-organizadora.jpg', nome: 'Cesto organizador' },
    { caminho: '/img/produtos/Jogo-de-xicaras.jpg', nome: 'Jogo de xícaras' },
    { caminho: '/img/produtos/Espelho-banheiro.jpg', nome: 'Espelho para banheiro' },
    { caminho: '/img/produtos/Coberta-azul.jpg', nome: 'Cobertor azul' },
    { caminho: '/img/produtos/Vasos-decorativos.jpg', nome: 'Vasos decorativos' },
    { caminho: '/img/produtos/Quadro-decorativos.jpg', nome: 'Quadros decorativos' },
    { caminho: '/img/produtos/Tapetes-banheiro.jpg', nome: 'Tapetes para banho' },
  ];

  dados: ProdutoAdmin = this.dadosVazios();

  get imagemSelecionada(): ImagemOpcao | undefined {
    return this.imagensDisponiveis.find((imagem) => imagem.caminho === this.dados.imagem);
  }

  ngOnChanges(): void {
    const produto = this.produto();
    this.dados = produto ? { ...produto } : this.dadosVazios();
  }

  salvar(): void {
    const categoria = this.categorias().find((item) => item.id === this.dados.categoriaId);

    this.salvo.emit({
      ...this.dados,
      nome: this.dados.nome.trim(),
      categoria: categoria?.name ?? ''
    });
  }

  private dadosVazios(): ProdutoAdmin {
    return {
      id: 0,
      nome: '',
      categoria: '',
      categoriaId: null,
      preco: 0,
      estoque: 0,
      status: 'Ativo'
    };
  }
}
