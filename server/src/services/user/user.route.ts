import { Router } from 'express';
import { UserController } from './user.controller';
import { auth } from '../../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', auth(Role.ADMIN), UserController.getAll);
router.get('/:id', auth(), UserController.getById);
router.put('/:id', auth(), UserController.update);
router.delete('/:id', auth(Role.ADMIN), UserController.delete);

export default router;
