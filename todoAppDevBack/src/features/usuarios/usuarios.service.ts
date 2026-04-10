import Usuario from './usuarios.model';
import { IUsuario } from './usuarios.types';

export const obtenerUsuarios = async () => {
  return await Usuario.find().select('-password');
};

export const obtenerIngenieros = async () => {
  return await Usuario.find({
    rol: 'ingeniero',
    activo: true
  }).select('-password');
};

export const crearUsuario = async (data: IUsuario) => {
  const existe = await Usuario.findOne({ correo: data.correo });

  if (existe) {
    throw new Error('El correo ya está registrado');
  }

  const nuevoUsuario = await Usuario.create(data);
  return await Usuario.findById(nuevoUsuario._id).select('-password');
};

export const obtenerUsuarioPorId = async (id: string) => {
  return await Usuario.findById(id).select('-password');
};

export const actualizarUsuario = async (id: string, data: Partial<IUsuario>) => {
  return await Usuario.findByIdAndUpdate(id, data, { new: true }).select('-password');
};

export const eliminarUsuario = async (id: string) => {
  return await Usuario.findByIdAndDelete(id);
};

export const loginUsuario = async (correo: string, password: string) => {
  const usuario = await Usuario.findOne({ correo });

  if (!usuario) {
    throw new Error('Usuario no encontrado');
  }

  if (usuario.password !== password) {
    throw new Error('Contraseña incorrecta');
  }

  return {
    token: 'fake-jwt',
    usuario: {
      id: usuario._id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      activo: usuario.activo
    }
  };
};