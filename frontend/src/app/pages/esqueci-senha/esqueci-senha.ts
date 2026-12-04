import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { mensagemErroApi } from '../../core/api-error';

@Component({
  selector: 'app-esqueci-senha',
  imports: [RouterLink],
  templateUrl: './esqueci-senha.html',
  styleUrl: './esqueci-senha.scss',
})
export class EsqueciSenha {
  private readonly auth = inject(AuthService);
  readonly avisos = signal('');
  readonly sucesso = signal(false);
  readonly enviando = signal(false);

  enviar(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    const dados = new FormData(form);
    const email = String(dados.get('email'));
    const phone = String(dados.get('phone'));
    const password = String(dados.get('password'));
    const passwordConfirmation = String(dados.get('password_confirmation'));

    if (password !== passwordConfirmation) {
      this.avisos.set('As senhas informadas não coincidem.');
      return;
    }

    this.avisos.set('');
    this.enviando.set(true);

    this.auth.forgotPassword(email, phone, password, passwordConfirmation).subscribe({
      next: (response) => {
        this.sucesso.set(true);
        this.avisos.set(response.message);
        this.enviando.set(false);
      },
      error: (error: unknown) => {
        this.avisos.set(mensagemErroApi(error, 'Não foi possível solicitar a redefinição.'));
        this.enviando.set(false);
      },
    });
  }
}
