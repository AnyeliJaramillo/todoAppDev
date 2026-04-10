import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-tareas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tareas.html',
  styleUrl: './tareas.css'
})
export class Tareas implements OnInit {
  tareas: any[] = [];
  proyectos: any[] = [];
  ingenieros: any[] = [];

  cargando = false;
  mostrarModal = false;
  modoEdicion = false;
  tareaEditandoId = '';

  mensaje = '';
  mostrarMensaje = false;
  tipoMensaje: 'success' | 'error' = 'success';

  tareaForm = {
    titulo: '',
    descripcion: '',
    proyecto: '',
    ingenieroAsignado: '',
    prioridad: 'Media',
    estado: 'Pendiente'
  };

  constructor(
    private http: HttpClient,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarTareas();
    this.cargarProyectos();
    this.cargarIngenieros();
  }

  cargarTareas(): void {
  this.cargando = true;

  this.http.get<any>('http://localhost:4000/api/tareas').subscribe({
    next: (respuesta) => {
      const lista = Array.isArray(respuesta)
        ? respuesta
        : Array.isArray(respuesta?.data)
        ? respuesta.data
        : [];

      this.tareas = [...lista];
      this.cargando = false;
      this.cdRef.detectChanges();
    },
    error: (error) => {
      console.error('Error al cargar tareas', error);
      this.cargando = false;
      this.mostrarNotificacion('No se pudieron cargar las tareas', 'error');
      this.cdRef.detectChanges();
    }
  });
}

  cargarProyectos(): void {
    this.http.get<any>('http://localhost:4000/api/proyectos').subscribe({
      next: (respuesta) => {
        const lista = Array.isArray(respuesta)
          ? respuesta
          : Array.isArray(respuesta?.data)
          ? respuesta.data
          : [];

        this.proyectos = lista;
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar proyectos', error);
      }
    });
  }

  cargarIngenieros(): void {
    this.http.get<any>('http://localhost:4000/api/usuarios').subscribe({
      next: (respuesta) => {
        const lista = Array.isArray(respuesta)
          ? respuesta
          : Array.isArray(respuesta?.data)
          ? respuesta.data
          : [];

        this.ingenieros = lista.filter((u: any) => u.rol === 'ingeniero');
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar ingenieros', error);
      }
    });
  }

  abrirModal(): void {
    this.modoEdicion = false;
    this.tareaEditandoId = '';
    this.tareaForm = {
      titulo: '',
      descripcion: '',
      proyecto: '',
      ingenieroAsignado: '',
      prioridad: 'Media',
      estado: 'Pendiente'
    };
    this.mostrarModal = true;
  }

  abrirModalEditar(tarea: any): void {
    this.modoEdicion = true;
    this.tareaEditandoId = tarea._id;

    this.tareaForm = {
      titulo: tarea.titulo || '',
      descripcion: tarea.descripcion || '',
      proyecto: tarea.proyecto?._id || tarea.proyecto || '',
      ingenieroAsignado: tarea.ingenieroAsignado?._id || tarea.ingenieroAsignado || '',
      prioridad: tarea.prioridad || 'Media',
      estado: tarea.estado || 'Pendiente'
    };

    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.modoEdicion = false;
    this.tareaEditandoId = '';
  }

 guardarTarea(): void {
  if (
    !this.tareaForm.titulo.trim() ||
    !this.tareaForm.descripcion.trim() ||
    !this.tareaForm.proyecto ||
    !this.tareaForm.ingenieroAsignado
  ) {
    this.mostrarNotificacion('Completa todos los campos de la tarea', 'error');
    return;
  }

  if (this.modoEdicion && this.tareaEditandoId) {
    this.http.put<any>(`http://localhost:4000/api/tareas/${this.tareaEditandoId}`, this.tareaForm).subscribe({
      next: (respuesta) => {
        const tareaActualizada = respuesta?.data ?? respuesta;

        this.tareas = this.tareas.map(t =>
          t._id === this.tareaEditandoId ? tareaActualizada : t
        );

        this.cerrarModal();
        this.mostrarNotificacion('Tarea actualizada correctamente', 'success');
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al actualizar tarea', error);
        this.mostrarNotificacion(
          error?.error?.mensaje || 'No se pudo actualizar la tarea',
          'error'
        );
      }
    });
  } else {
    this.http.post<any>('http://localhost:4000/api/tareas', this.tareaForm).subscribe({
      next: (respuesta) => {
        const nuevaTarea = respuesta?.data ?? respuesta;

        this.tareas = [nuevaTarea, ...this.tareas];

        this.cerrarModal();
        this.mostrarNotificacion('Tarea creada correctamente', 'success');
        this.cdRef.detectChanges();
      },
      error: (error) => {
        console.error('Error al crear tarea', error);
        this.mostrarNotificacion(
          error?.error?.mensaje || 'No se pudo crear la tarea',
          'error'
        );
      }
    });
  }
}

  eliminarTarea(id?: string): void {
  if (!id) return;

  const confirmado = confirm('¿Seguro que deseas eliminar esta tarea?');
  if (!confirmado) return;

  this.http.delete(`http://localhost:4000/api/tareas/${id}`).subscribe({
    next: () => {
      this.tareas = this.tareas.filter(t => t._id !== id);
      this.mostrarNotificacion('Tarea eliminada correctamente', 'success');
      this.cdRef.detectChanges();
    },
    error: (error) => {
      console.error('Error al eliminar tarea', error);
      this.mostrarNotificacion('No se pudo eliminar la tarea', 'error');
    }
  });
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

  claseEstado(estado: string): string {
    switch (estado) {
      case 'Pendiente':
        return 'estado-pendiente';
      case 'En progreso':
        return 'estado-progreso';
      case 'Finalizada':
        return 'estado-finalizada';
      default:
        return '';
    }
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
}