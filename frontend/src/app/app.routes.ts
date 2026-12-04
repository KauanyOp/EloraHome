import { Routes } from '@angular/router';

import { Loja } from './layouts/loja/loja';
import { Autenticacao } from './layouts/autenticacao/autenticacao';
import { Admin } from './layouts/admin/admin';

import { Home } from './pages/home/home';
import { Produtos } from './pages/produtos/produtos';
import { Produto } from './pages/produto/produto';
import { Login } from './pages/login/login';
import { EsqueciSenha } from './pages/esqueci-senha/esqueci-senha';
import { Cadastro } from './pages/cadastro/cadastro';
import { CadastroEndereco } from './pages/cadastro-endereco/cadastro-endereco';
import { Perfil } from './pages/perfil/perfil';
import { Checkout } from './pages/checkout/checkout';
import { Pedido } from './pages/pedido/pedido';

import { Carrinho } from './components/carrinho/carrinho';

import { Dashboard } from './admin/dashboard/dashboard';
import { Produtos as AdminProdutos } from './admin/produtos/produtos';
import { Pedidos } from './admin/pedidos/pedidos';
import { Usuarios } from './admin/usuarios/usuarios';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [

  {
    path: '',
    component: Loja,
    children: [
      { path: '', component: Home },
      { path: 'produtos', component: Produtos },
      { path: 'produto/:id', component: Produto },
      { path: 'carrinho', component: Carrinho },
      { path: 'checkout', component: Checkout },
      { path: 'perfil', component: Perfil, canActivate: [authGuard] },
      { path: 'confirmacao', redirectTo: 'checkout', pathMatch: 'full' },
      { path: 'pedido/:id', component: Pedido, canActivate: [authGuard] },
      { path: 'pedido', component: Pedido, canActivate: [authGuard] }
    ]
  },

  {
    path: '',
    component: Autenticacao,
    children: [
      { path: 'login', component: Login },
      { path: 'esqueci-senha', component: EsqueciSenha },
      { path: 'cadastro', component: Cadastro },
      { path: 'cadastro-admin', component: Cadastro, data: { adminRegistration: true } },
      { path: 'cadastro-endereco', component: CadastroEndereco }
    ]
  },

  {
    path: 'admin',
    canActivate: [adminGuard],
    component: Admin,
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'produtos', component: AdminProdutos },
      { path: 'pedidos', component: Pedidos },
      { path: 'usuarios', component: Usuarios }
    ]
  },

  { path: '**', redirectTo: '' }

];
