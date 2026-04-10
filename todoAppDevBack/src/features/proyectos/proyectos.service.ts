import { ProyectoModel } from './proyectos.model';
import { ProyectoBody } from './proyectos.types';

export class ProyectosService {

  // CREAR
  async crearProyecto(data: ProyectoBody) {
    const nuevoProyecto = new ProyectoModel({
      ...data,
      ingenieroAsignado: data.ingenieroAsignado || null // 👈 clave
    });

    return await nuevoProyecto.save();
  }

  // LISTAR (CON NOMBRE DEL INGENIERO)
  async obtenerProyectos() {
    return await ProyectoModel.find()
      .populate('ingenieroAsignado', 'nombre correo') // 👈 clave
      .sort({ createdAt: -1 });
  }

  // POR ID
  async obtenerProyectoPorId(id: string) {
    return await ProyectoModel.findById(id)
      .populate('ingenieroAsignado', 'nombre correo');
  }

  // ACTUALIZAR
  async actualizarProyecto(id: string, data: Partial<ProyectoBody>) {
    return await ProyectoModel.findByIdAndUpdate(
      id,
      {
        ...data,
        ingenieroAsignado: data.ingenieroAsignado || null // 👈 clave
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate('ingenieroAsignado', 'nombre correo');
  }

  // ELIMINAR
  async eliminarProyecto(id: string) {
    return await ProyectoModel.findByIdAndDelete(id);
  }
}

export const proyectosService = new ProyectosService();