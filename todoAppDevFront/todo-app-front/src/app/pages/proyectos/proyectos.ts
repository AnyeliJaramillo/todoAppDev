import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Proyecto } from './proyecto.interface';
import { ProyectosService } from './proyectos.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './proyectos.html',
  styleUrl: './proyectos.css'
})
export class ProyectosComponent implements OnInit {
  proyectos: Proyecto[] = [];
  proyectosFiltrados: Proyecto[] = [];
  ingenieros: any[] = [];

  busqueda = '';
  mostrarModal = false;
  modoEdicion = false;
  proyectoIdEditando: string | null = null;
  cargando = false;

  mensaje = '';
  mostrarMensaje = false;
  tipoMensaje: 'success' | 'error' = 'success';

  proyectoForm: Proyecto = {
    nombre: '',
    descripcion: '',
    estado: 'Activo',
    prioridad: 'Media',
    fechaEntrega: '',
    ingenieroAsignado: ''
  };

  constructor(
    private proyectosService: ProyectosService,
    private cdRef: ChangeDetectorRef,
    private router: Router

  ) {}

  irAInicio(): void {
  this.router.navigate(['/admin']);
}

  ngOnInit(): void {
    this.cargarProyectos();
    this.cargarIngenieros();
  }

  cargarIngenieros(): void {
    this.proyectosService.obtenerIngenieros().subscribe({
      next: (respuesta) => {
        this.ingenieros = respuesta;
      },
      error: (error) => {
        console.error('Error al cargar ingenieros', error);
      }
    });
  }

  cargarProyectos(): void {
    this.cargando = true;

    this.proyectosService.obtenerProyectos().subscribe({
      next: (respuesta: Proyecto[]) => {
        this.proyectos = [...respuesta];
        this.proyectosFiltrados = [...respuesta];
        this.cargando = false;
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar proyectos', error);
        this.cargando = false;
        this.mostrarNotificacion('No se pudieron cargar los proyectos', 'error');
        this.cdRef.detectChanges();
      }
    });
  }

  filtrarProyectos(): void {
    const texto = this.busqueda.trim().toLowerCase();

    if (!texto) {
      this.proyectosFiltrados = [...this.proyectos];
      return;
    }

    this.proyectosFiltrados = this.proyectos.filter((proyecto) =>
      proyecto.nombre.toLowerCase().includes(texto) ||
      proyecto.descripcion.toLowerCase().includes(texto) ||
      proyecto.estado.toLowerCase().includes(texto) ||
      proyecto.prioridad.toLowerCase().includes(texto)
    );
  }

  abrirModalNuevo(): void {
    this.modoEdicion = false;
    this.proyectoIdEditando = null;

    this.proyectoForm = {
      nombre: '',
      descripcion: '',
      estado: 'Activo',
      prioridad: 'Media',
      fechaEntrega: '',
      ingenieroAsignado: ''
    };

    this.mostrarModal = true;
  }

  abrirModalEditar(proyecto: Proyecto): void {
    this.modoEdicion = true;
    this.proyectoIdEditando = proyecto._id || null;

    this.proyectoForm = {
      nombre: proyecto.nombre,
      descripcion: proyecto.descripcion,
      estado: proyecto.estado,
      prioridad: proyecto.prioridad,
      fechaEntrega: this.formatearFechaParaInput(proyecto.fechaEntrega),
      ingenieroAsignado: proyecto.ingenieroAsignado?._id || proyecto.ingenieroAsignado || ''
    };

    this.mostrarModal = true;
  }

  obtenerNombreIngeniero(id: string): string {
    const ingeniero = this.ingenieros.find(i => i._id === id);
    return ingeniero ? ingeniero.nombre : 'Ingeniero asignado';
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.proyectoIdEditando = null;
  }

  guardarProyecto(): void {
    if (
      !this.proyectoForm.nombre.trim() ||
      !this.proyectoForm.descripcion.trim() ||
      !this.proyectoForm.fechaEntrega
    ) {
      this.mostrarNotificacion('Completa todos los campos', 'error');
      return;
    }

    if (this.modoEdicion && this.proyectoIdEditando) {
      this.proyectosService
        .actualizarProyecto(this.proyectoIdEditando, this.proyectoForm)
        .subscribe({
          next: () => {
            this.cerrarModal();
            this.cargarProyectos();
            this.mostrarNotificacion('Proyecto actualizado correctamente', 'success');
          },
          error: (error) => {
            console.error('Error al actualizar proyecto', error);
            this.mostrarNotificacion('No se pudo actualizar el proyecto', 'error');
          }
        });
    } else {
      this.proyectosService.crearProyecto(this.proyectoForm).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarProyectos();
          this.mostrarNotificacion('Proyecto creado correctamente', 'success');
        },
        error: (error) => {
          console.error('Error al crear proyecto', error);
          this.mostrarNotificacion('No se pudo crear el proyecto', 'error');
        }
      });
    }
  }

  eliminarProyecto(id?: string): void {
    if (!id) return;

    const confirmado = confirm('¿Seguro que deseas eliminar este proyecto?');
    if (!confirmado) return;

    this.proyectosService.eliminarProyecto(id).subscribe({
      next: () => {
        this.proyectos = this.proyectos.filter((p) => p._id !== id);
        this.proyectosFiltrados = this.proyectosFiltrados.filter((p) => p._id !== id);
        this.mostrarNotificacion('Proyecto eliminado correctamente', 'success');
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al eliminar proyecto', error);
        this.mostrarNotificacion('No se pudo eliminar el proyecto', 'error');
      }
    });
  }

  mostrarNotificacion(texto: string, tipo: 'success' | 'error'): void {
    this.mensaje = texto;
    this.tipoMensaje = tipo;
    this.mostrarMensaje = true;

    setTimeout(() => {
      this.mostrarMensaje = false;
      this.cdRef.detectChanges();
    }, 2500);
  }

  formatearFechaParaInput(fecha: string): string {
    return new Date(fecha).toISOString().split('T')[0];
  }

  claseEstado(estado: string): string {
    switch (estado) {
      case 'Activo':
        return 'estado-activo';
      case 'En espera':
        return 'estado-espera';
      case 'Finalizado':
        return 'estado-finalizado';
      default:
        return '';
    }
  }

  clasePrioridad(prioridad: string): string {
    switch (prioridad) {
      case 'Alta':
        return 'prioridad-alta';
      case 'Media':
        return 'prioridad-media';
      case 'Baja':
        return 'prioridad-baja';
      default:
        return '';
    }
  }
}