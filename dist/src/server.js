import Fastify from 'fastify';
import { logger } from './logger.js';
import { config } from './config.js';
export function createServer() {
    const app = Fastify({ logger: false });
    app.get('/healthz', async () => {
        return { status: 'ok' };
    });
    return app;
}
export async function startServer() {
    const app = createServer();
    try {
        await app.listen({ port: config.port, host: '0.0.0.0' });
        logger.info({ port: config.port }, 'Health server started');
    }
    catch (err) {
        logger.error({ err: String(err) }, 'Failed to start server');
        process.exit(1);
    }
    return app;
}
