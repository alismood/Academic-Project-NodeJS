import { AppError } from '../app-error.js';
import { bookFields, bookIssues } from '../validation/bookFields.js';

export function validateBook(req, res, next) {
    const book = req.body;
    const partial = req.method === 'PATCH';

    if (!book || typeof book !== 'object' || Array.isArray(book)) {
        return next(new AppError(400, 'Send the book as a JSON object.'));
    }
    if (partial && Object.keys(book).length === 0) {
        return next(new AppError(400, 'Give at least one field to update.'));
    }

    const details = bookIssues(book, partial);
    for (const field of Object.keys(book)) {
        if (!bookFields.includes(field)) {
            const message = field === 'id' ? 'ID is set by the server.' : 'Unknown field.';
            details.push({ field, message });
        }
    }
    if (details.length) return next(new AppError(400, 'Check the book fields.', details));

    for (const field of ['title', 'author', 'genre']) {
        if (Object.hasOwn(book, field)) book[field] = book[field].trim();
    }
    next();
}

const sortFields = ['title', 'author', 'pages'];
const queryFields = ['genre', 'search', 'sort', 'order', 'page', 'limit'];

export function validateListQuery(req, res, next) {
    const details = [];
    const query = req.query;

    for (const [field, value] of Object.entries(query)) {
        let message;
        if (!queryFields.includes(field)) message = 'Unknown query parameter.';
        else if (typeof value !== 'string' || !value.trim()) message = 'Enter one nonempty value.';
        else if (field === 'sort' && !sortFields.includes(value)) message = 'Use title, author or pages.';
        else if (field === 'order' && !['asc', 'desc'].includes(value)) message = 'Use asc or desc.';
        else if (field === 'page' || field === 'limit') {
            if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) {
                message = 'Enter a positive whole number.';
            } else if (field === 'limit' && Number(value) > 100) {
                message = 'Limit must be at most 100.';
            }
        }
        if (message) details.push({ field, message });
    }
    if (details.length) return next(new AppError(400, 'Check the query parameters.', details));
    next();
}
