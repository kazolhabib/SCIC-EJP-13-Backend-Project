import { Router } from 'express';
import authRouter from '../services/user/auth.route';
import userRouter from '../services/user/user.route';
import categoryRouter from '../services/category/category.route';
import productRouter from '../services/product/product.route';
import reviewRouter from '../services/review/review.route';
import orderRouter from '../services/order/order.route';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.use('/orders', orderRouter);

export default apiRouter;
