import express from 'express';
import { fileURLToPath } from 'node:url';
import booksRouter from './routes/books.js';
import externalRouter from './routes/external.js';
import { logRequest } from './middleware/logger.js';
import { errorHandler } from './middleware/errors.js';
import { AppError } from './app-error.js';
import { findGenres } from './repositories/genre.js';

const app = express();
const publicFolder = fileURLToPath(new URL('./public/', import.meta.url));

app.set('json spaces', 2);
app.use(logRequest);
app.use(express.json());
app.use('/api/books', booksRouter);
app.use('/api/external', externalRouter);
app.get('/api/genres', async (req, res) => { // Asic3
    const genres = await findGenres();
    res.json(genres);
});
app.use('/api', (req, res, next) => {
    next(new AppError(404, 'API route does not exist.'));
});

app.get('/', (req, res) => res.sendFile('index.html', { root: publicFolder }));
app.use(express.static(publicFolder));
app.use((req, res) => res.status(404).sendFile('404.html', { root: publicFolder }));
app.use(errorHandler);

export default app;