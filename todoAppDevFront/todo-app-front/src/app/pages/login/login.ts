import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = '';
  password = '';
  errorMensaje = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    console.log('sí entra al login');
    this.errorMensaje = '';

    this.authService.login(this.correo, this.password).subscribe({
      next: (response) => {
        console.log('respuesta backend:', response);

        const rol = response.usuario.rol;

        if (rol === 'admin') {
          this.router.navigate(['/admin']);
        } else if (rol === 'ingeniero') {
          this.router.navigate(['/ingeniero']);
        } else {
          this.errorMensaje = 'Rol no permitido';
        }
      },
      error: (error) => {
        console.error('error login:', error);
        this.errorMensaje = error?.error?.mensaje || 'Error al iniciar sesión';
      }
    });
  }
}