import { AppError } from '../app-error.js';

const labels = {
    400: 'Bad Request',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    500: 'Internal Server Error',
    502: 'Bad Gateway'
};


const databaseErrors = {
    '23505': { status: 409, message: 'A record with this value already exists.' },
    '23503': { status: 400, message: 'The selected genre does not exist.' }
};

export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const databaseError = databaseErrors[err.code];
    let status = labels[err.status] ? err.status : 500;
    let message = err.message;

    if (err.type === 'entity.parse.failed') message = 'Request body contains invalid JSON.';
    if (databaseError) ({ status, message } = databaseError);
    if (databaseError || status === 500) console.error(`[${req.requestId}]`, err);
    if (status === 500) message = 'An unexpected error occurred.';

    res.status(status).json({
        error: err.details ? 'Validation failed' : labels[status],
        message,
        requestId: req.requestId,
        details: err.details
    });
}

export function methodNotAllowed(allow) {
    return (req, res, next) => {
        res.set('Allow', allow);
        next(new AppError(405, 'This endpoint does not support that method.'));
    };
}