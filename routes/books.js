import { Router } from 'express';
import * as books from '../controllers/books.js';
import { methodNotAllowed } from '../middleware/errors.js';
import { validateBook, validateListQuery } from '../middleware/validation.js';

const router = Router();

router.route('/')
    .get(validateListQuery, books.list)
    .post(validateBook, books.create)
    .all(methodNotAllowed('GET, HEAD, POST'));

router.route('/:id')
    .get(books.get)
    .put(validateBook, books.update)
    .patch(validateBook, books.update)
    .delete(books.remove)
    .all(methodNotAllowed('GET, HEAD, PUT, PATCH, DELETE'));

export default router;
