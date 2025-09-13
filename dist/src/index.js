import { logger } from './logger.js';
import { config } from './config.js';
import { createDiscordClient, startDiscordClient } from './discord.js';
import { startServer } from './server.js';
async function main() {
    logger.level = config.logLevel;
    logger.info('Starting Discord → n8n listener');
    await startServer();
    const client = createDiscordClient();
    await startDiscordClient(client);
    const shutdown = async (signal) => {
        logger.info({ signal }, 'Shutting down');
        try {
            await client.destroy();
        }
        catch { }
        process.exit(0);
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}
main().catch((err) => {
    logger.error({ err: String(err) }, 'Fatal error');
    process.exit(1);
});
