import { Router } from 'express';
import userRoutes from '../api/userRoutes.js';

const router = Router();

router.use('/users', userRoutes);

export default router;