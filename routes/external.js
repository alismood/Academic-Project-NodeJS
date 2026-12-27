import { Router } from 'express';
import * as external from '../controllers/external.js';
import { methodNotAllowed } from '../middleware/errors.js';

const router = Router();

router.route('/')
    .get(external.search)
    .all(methodNotAllowed('GET, HEAD'));

export default router;
