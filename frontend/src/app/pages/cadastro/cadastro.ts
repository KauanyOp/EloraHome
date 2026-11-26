import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, type CadastroPayload } from '../../core/auth.service';
import { mensagemErroApi } from '../../core/api-error';

@Component({
  imports: [RouterLink],
  selector: 'app-cadastro',
  styleUrl: './cadastro.scss',
  templateUrl: './cadastro.html',
})
export class Cadastro {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly adminRegistration = this.route.snapshot.data['adminRegistration'] === true;
  readonly erro = signal('');
  readonly cadastroConcluido = signal(false);

  avancar(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) {
      return;
    }
    const dados = new FormData(form);
    const cadastro = {
      name: String(dados.get('nome')),
      birth_date: String(dados.get('nascimento')),
      phone: String(dados.get('telefone')),
      email: String(dados.get('email')),
      password: String(dados.get('senha')),
      cep: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: ''
    } satisfies CadastroPayload;

    if (this.adminRegistration) {
      this.erro.set('');
      this.auth.register(cadastro).subscribe({
        next: () => {
          this.auth.clearSession();
          this.cadastroConcluido.set(true);
        },
        error: (error: unknown) => this.erro.set(mensagemErroApi(error, 'Não foi possível criar o cadastro.'))
      });
      return;
    }

    this.auth.cadastroPendente = cadastro;
    void this.router.navigateByUrl('/cadastro-endereco');
  }
}
