import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import apiRouter from './routes';
import { sendResponse } from './lib/response';

const app: Application = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Server is running healthy!',
    data: { time: new Date() },
  });
});

// API Routes
app.use('/api', apiRouter);

// Handle 404
app.use((req: Request, res: Response, next: NextFunction) => {
  sendResponse(res, {
    statusCode: 404,
    success: false,
    message: 'Route not found',
  });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  sendResponse(res, {
    statusCode: err.status || 500,
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

export default app;
