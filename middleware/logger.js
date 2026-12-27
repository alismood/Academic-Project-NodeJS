import { randomUUID } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';

const logsFolder = new URL('../logs/', import.meta.url);
const logFile = new URL('requests.log', logsFolder);
let pendingLog = Promise.resolve();

export function logRequest(req, res, next) {
    const started = Date.now();
    req.requestId = randomUUID();
    res.set('X-Request-Id', req.requestId);

    res.once('finish', () => {
        const line = `[${new Date(started).toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms ${req.requestId}`;
        console.log(line);

        pendingLog = pendingLog.then(async () => {
            await mkdir(logsFolder, { recursive: true });
            await appendFile(logFile, `${line}\n`, 'utf8');
        }).catch(error => console.error('Could not write request log:', error));
    });

    next();
}
