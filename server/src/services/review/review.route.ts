import { Router } from 'express';
import { ReviewController } from './review.controller';
import { auth } from '../../middlewares/auth';

const router = Router();

router.get('/', ReviewController.getAll);
router.get('/:id', ReviewController.getById);
router.post('/', auth(), ReviewController.create);
router.put('/:id', auth(), ReviewController.update);
router.delete('/:id', auth(), ReviewController.delete);

export default router;
