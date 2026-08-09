import { Router } from 'express';
import { OrderController } from './order.controller';
import { auth } from '../../middlewares/auth';

const router = Router();

// Apply auth middleware globally to all order endpoints
router.use(auth());

router.post('/', OrderController.create);
router.get('/', OrderController.getAll);
router.get('/:id', OrderController.getById);
router.put('/:id', OrderController.update);
router.delete('/:id', OrderController.delete);

export default router;
