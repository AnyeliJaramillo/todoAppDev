import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class LayoutComponent {
  usuario: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.usuario = this.authService.getUsuario();
  }

  get esAdmin(): boolean {
    return this.usuario?.rol === 'admin';
  }

  get esIngeniero(): boolean {
    return this.usuario?.rol === 'ingeniero';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}