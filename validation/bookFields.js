export const bookFields = ['title', 'author', 'genre', 'genreId', 'pages', 'available'];
export const maxPages = 10000;

export function bookIssues(book, partial = false) {
    const details = [];

    if (!partial && !Object.hasOwn(book, 'genre') && !Object.hasOwn(book, 'genreId')) {
        details.push({ field: 'genreId', message: 'Choose a genre.' });
    }

    for (const field of bookFields) {
        if (!Object.hasOwn(book, field)) {
            if (!partial && field !== 'genre' && field !== 'genreId') {
                details.push({ field, message: `${field} is required.` });
            }
            continue;
        }

        const value = book[field];
        if (field === 'genreId') {
            if (!Number.isInteger(value) || value < 1 || value > 2147483647) {
                details.push({ field, message: 'Choose a valid genre ID.' });
            }
        } else if (field === 'pages') {
            if (!Number.isInteger(value) || value < 1 || value > maxPages) {
                details.push({ field, message: `Pages must be an integer from 1 to ${maxPages}.` });
            }
        } else if (field === 'available') {
            if (typeof value !== 'boolean') {
                details.push({ field, message: 'Available must be true or false.' });
            }
        } else if (typeof value !== 'string' || !value.trim()) {
            details.push({ field, message: `${field} must be a nonempty string.` });
        }
    }

    return details;
}
