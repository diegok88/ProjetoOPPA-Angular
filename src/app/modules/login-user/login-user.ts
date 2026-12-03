import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginData } from '../../interfaces/login-data.interface';
import { AuthService } from '../../services/auth.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-login-user',
  imports: [FormsModule, MatButtonModule, MatInputModule, MatIconModule],
  templateUrl: './login-user.html',
  styleUrl: './login-user.scss',
})
export class LoginUser {
  private router = inject(Router);
  private auth = inject(AuthService);
  // Objeto armazena dados para o login
  protected loginModel = signal<LoginData>({ cracha: '', senha: '', codEmpresa: '' });
  // Armazena valor boleano para visualização da senha
  protected showPassword = signal<boolean>(false);
  protected hide = signal(true);
  // Estados de controle de toque/interação do usuário
  protected bagdeTouched = signal<boolean>(false);
  protected passwordTouched = signal<boolean>(false);
  protected enterpriceTouched = signal<boolean>(false);
  protected formSubmitted = signal<boolean>(false);
  // Funções de validações privada: executa sempre que haver mudança nos campos
  private isBadgeEmpty = computed(() => this.loginModel().cracha.trim().length === 0);
  private isBadgeNotNumber = computed(() => {
    const value = this.loginModel().cracha;
    const onlyNumbers = /^\d+$/.test(value);
    return !onlyNumbers && value.length > 0;
  });
  private isPasswordEmpty = computed(() => this.loginModel().senha.trim().length === 0);
  private isEnterpriceEmpty = computed(() => this.loginModel().codEmpresa.trim().length === 0);
  private isEnterpriceNotNumber = computed(() => {
    const value = this.loginModel().codEmpresa;
    const onlyNumbers = /^\d+$/.test(value);
    return !onlyNumbers && value.length > 0;
  });
  // Erros visiveis na tela
  protected badgeErrorNumber = computed(() => {
    return (this.bagdeTouched() || this.formSubmitted()) && this.isBadgeNotNumber();
  });
  protected badgeEmptyFieldError = computed(() => {
    return (this.bagdeTouched() || this.formSubmitted()) && this.isBadgeEmpty();
  });
  protected passwordEmptyFieldError = computed(() => {
    return (this.passwordTouched() || this.formSubmitted()) && this.isPasswordEmpty();
  });
  protected enterpriceErrorNumber = computed(() => {
    return (this.enterpriceTouched() || this.formSubmitted()) && this.isEnterpriceNotNumber();
  });
  protected enterpriceEmptyFieldError = computed(() => {
    return (this.enterpriceTouched() || this.formSubmitted()) && this.isEnterpriceEmpty();
  });
  // Validação geral somente ao enviar o post do login
  protected isFormValid = computed(() => {
    const badgeOk = !this.badgeEmptyFieldError() && !this.badgeErrorNumber();
    const passwordOk = !this.passwordEmptyFieldError();
    const enterpriceOk = !this.enterpriceEmptyFieldError() && !this.enterpriceErrorNumber();
    return badgeOk && passwordOk && enterpriceOk;
  });
  // Função generica de atualização todos os inputs
  protected onInput(field: keyof LoginData, value: string): void {
    this.loginModel.update((model) => ({ ...model, [field]: value }));
  }
  // Marca o campo como tocado ao perder o foco (blur)
  protected onBlur(field: 'cracha' | 'senha' | 'codEmpresa'): void {
    if (field === 'cracha') this.bagdeTouched.set(true);
    if (field === 'senha') this.passwordTouched.set(true);
    if (field === 'codEmpresa') this.enterpriceTouched.set(true);
  }
  // Função de visualização da senha
  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  protected clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
  // Função de confirmação do login
  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.formSubmitted.set(true);
    if (!this.isFormValid()) {
      alert('Formulário inválido - não enviar');
      this.formSubmitted.set(false);
      return;
    }
    this.auth.login(this.loginModel()).subscribe({
      next: () => {
        this.auth.obterPerfil(true).subscribe({
          next: () => {
            this.router.navigate(['/dashboard-user']);
          },
          error: (err) => {
            console.error('Erro ao obter perfil:', err);
            alert('Falha ao carregar perfil. Tente novamente.');
          },
        });
      },
      error: (err) => {
        console.error(err);
        alert('Falha no login. Verifique suas credenciais!');
        this.resetForm();
      },
    });
  }

  private resetForm(): void {
    this.loginModel.set({ cracha: '', senha: '', codEmpresa: '' });
    this.bagdeTouched.set(false);
    this.passwordTouched.set(false);
    this.enterpriceTouched.set(false);
    this.formSubmitted.set(false);
  }

  irParaLogin(): void {
    this.router.navigate(['/page-initial']);
  }
}
