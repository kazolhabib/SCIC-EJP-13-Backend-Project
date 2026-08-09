import { Router } from 'express';
import { ProductController } from './product.controller';
import { auth } from '../../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', ProductController.getAll);
router.get('/:id', ProductController.getById);
router.post('/', auth(Role.ADMIN), ProductController.create);
router.put('/:id', auth(Role.ADMIN), ProductController.update);
router.delete('/:id', auth(Role.ADMIN), ProductController.delete);

export default router;
