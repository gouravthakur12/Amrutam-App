type LogLevel = 'debug' | 'info' | 'warn' | 'error';

type LogMeta = Record<string, unknown>;

const shouldLogDebug = __DEV__;

function write(level: LogLevel, message: string, meta?: LogMeta) {
  if (level === 'debug' && !shouldLogDebug) {
    return;
  }

  const payload = meta ? `${message} ${JSON.stringify(meta)}` : message;

  if (level === 'error') {
    console.error(payload);
    return;
  }

  if (level === 'warn') {
    console.warn(payload);
    return;
  }

  console.log(payload);
}

export const logger = {
  debug(message: string, meta?: LogMeta) {
    write('debug', message, meta);
  },
  info(message: string, meta?: LogMeta) {
    write('info', message, meta);
  },
  warn(message: string, meta?: LogMeta) {
    write('warn', message, meta);
  },
  error(message: string, meta?: LogMeta) {
    write('error', message, meta);
  },
};
