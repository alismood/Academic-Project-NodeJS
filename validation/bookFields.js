export const bookFields = ['title', 'author', 'genre', 'pages', 'available'];
export const maxPages = 10000;

export function bookIssues(book, partial = false) {
    const details = [];

    for (const field of bookFields) {
        if (!Object.hasOwn(book, field)) {
            if (!partial) details.push({ field, message: `${field} is required.` });
            continue;
        }

        const value = book[field];
        if (field === 'pages') {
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
