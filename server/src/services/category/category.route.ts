import { Router } from 'express';
import { CategoryController } from './category.controller';
import { auth } from '../../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getById);
router.post('/', auth(Role.ADMIN), CategoryController.create);
router.put('/:id', auth(Role.ADMIN), CategoryController.update);
router.delete('/:id', auth(Role.ADMIN), CategoryController.delete);

export default router;
