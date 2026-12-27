import { AppError } from '../app-error.js';

const labels = {
    400: 'Bad Request',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    500: 'Internal Server Error'
};

export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const status = labels[err.status] ? err.status : 500;
    let message = err.message;

    if (err.type === 'entity.parse.failed') message = 'Request body contains invalid JSON.';
    if (status === 500) {
        console.error(`[${req.requestId}]`, err);
        message = 'An unexpected error occurred.';
    }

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
