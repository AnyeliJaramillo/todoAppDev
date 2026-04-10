import { Router } from 'express';
import {
  getUsuarios,
  getIngenieros,
  postUsuario,
  getUsuarioById,
  putUsuario,
  deleteUsuario,
  postLogin
} from './usuarios.controller';

const router = Router();

router.post('/login', postLogin);

router.get('/ingenieros', getIngenieros);

router.get('/', getUsuarios);
router.post('/', postUsuario);
router.get('/:id', getUsuarioById);
router.put('/:id', putUsuario);
router.delete('/:id', deleteUsuario);

export default router;