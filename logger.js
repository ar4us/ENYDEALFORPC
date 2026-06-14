/**
 * Asynchronous Logging Utility for Serverless/Node environments.
 * Logs to standard output/error, which are captured by Vercel / container logging services.
 */

const logger = {
  info: (message, meta = {}) => {
    const timestamp = new Date().toISOString();
    const logObject = { timestamp, level: 'INFO', message, ...meta };
    process.stdout.write(JSON.stringify(logObject) + '\n');
  },
  
  warn: (message, meta = {}) => {
    const timestamp = new Date().toISOString();
    const logObject = { timestamp, level: 'WARN', message, ...meta };
    process.stdout.write(JSON.stringify(logObject) + '\n');
  },
  
  error: (message, error = null, meta = {}) => {
    const timestamp = new Date().toISOString();
    const logObject = { 
      timestamp, 
      level: 'ERROR', 
      message, 
      error: error ? { message: error.message, stack: error.stack } : null,
      ...meta 
    };
    process.stderr.write(JSON.stringify(logObject) + '\n');
  }
};

module.exports = logger;
