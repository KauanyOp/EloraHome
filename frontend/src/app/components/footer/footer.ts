import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErroApi } from '../../core/api-error';

@Component({
  imports: [RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  private readonly http = inject(HttpClient);
  readonly contatoAberto = signal(false);
  readonly enviando = signal(false);
  readonly sucesso = signal(false);
  readonly mensagem = signal('');

  abrirContato(): void {
    this.contatoAberto.set(true);
  }

  fecharContato(): void {
    this.contatoAberto.set(false);
    this.sucesso.set(false);
    this.mensagem.set('');
  }

  enviarContato(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    const dados = new FormData(form);
    this.enviando.set(true);
    this.mensagem.set('');

    this.http.post<{ message: string }>(`${environment.apiUrl}/support/contact`, {
      name: String(dados.get('name')),
      email: String(dados.get('email')),
      subject: String(dados.get('subject')),
      message: String(dados.get('message')),
    }).subscribe({
      next: (response) => {
        this.sucesso.set(true);
        this.mensagem.set(response.message);
        this.enviando.set(false);
        form.reset();
      },
      error: (error: unknown) => {
        this.mensagem.set(mensagemErroApi(error, 'Não foi possível enviar a mensagem.'));
        this.enviando.set(false);
      },
    });
  }
}
