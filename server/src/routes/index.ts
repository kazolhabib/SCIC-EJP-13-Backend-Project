import { Router } from 'express';
import authRouter from '../services/user/auth.route';
import userRouter from '../services/user/user.route';
import categoryRouter from '../services/category/category.route';
import productRouter from '../services/product/product.route';
import reviewRouter from '../services/review/review.route';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/reviews', reviewRouter);

export default apiRouter;
