import { appendFile, mkdir } from 'node:fs/promises';

const logsFolder = new URL('../logs/', import.meta.url);
const logFile = new URL('requests.log', logsFolder);
let pendingLog = Promise.resolve();

export function logMessage(message) {
  console.log(message);
}

export function logRequest(req, res) {
  const started = Date.now();

  res.once('finish', () => {
    const line = `[${new Date(started).toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - started}ms`;
    logMessage(line);

    pendingLog = pendingLog.then(async () => {
      await mkdir(logsFolder, { recursive: true });
      await appendFile(logFile, `${line}\n`, 'utf8');
    }).catch(error => console.error('Could not write request log:', error));
  });
}
