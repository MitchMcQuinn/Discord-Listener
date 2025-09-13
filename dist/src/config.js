import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();
const csvToSet = (value) => {
    if (!value)
        return undefined;
    const items = value
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    return new Set(items);
};
const EnvSchema = z.object({
    DISCORD_BOT_TOKEN: z.string().min(1, 'DISCORD_BOT_TOKEN is required'),
    DISCORD_CLIENT_ID: z.string().min(1, 'DISCORD_CLIENT_ID is required'),
    DISCORD_GUILD_ALLOWLIST: z.string().optional(),
    DISCORD_CHANNEL_ALLOWLIST: z.string().optional(),
    DISCORD_USER_ALLOWLIST: z.string().optional(),
    WEBHOOK_URL: z.string().url('WEBHOOK_URL must be a valid URL'),
    WEBHOOK_SECRET: z.string().min(1, 'WEBHOOK_SECRET is required'),
    WEBHOOK_TIMEOUT_MS: z
        .string()
        .optional()
        .transform((v) => (v ? Number(v) : 10000)),
    WEBHOOK_MAX_RETRIES: z
        .string()
        .optional()
        .transform((v) => (v ? Number(v) : 5)),
    PORT: z.string().optional().transform((v) => (v ? Number(v) : 8080)),
    LOG_LEVEL: z.string().optional().default('info'),
    NODE_ENV: z.string().optional().default('production'),
});
const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
    // Throw a readable error
    const errors = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    throw new Error(`Invalid environment: ${errors}`);
}
export const config = {
    discordBotToken: parsed.data.DISCORD_BOT_TOKEN,
    discordClientId: parsed.data.DISCORD_CLIENT_ID,
    guildAllowlist: csvToSet(parsed.data.DISCORD_GUILD_ALLOWLIST),
    channelAllowlist: csvToSet(parsed.data.DISCORD_CHANNEL_ALLOWLIST),
    userAllowlist: csvToSet(parsed.data.DISCORD_USER_ALLOWLIST),
    webhookUrl: parsed.data.WEBHOOK_URL,
    webhookSecret: parsed.data.WEBHOOK_SECRET,
    webhookTimeoutMs: parsed.data.WEBHOOK_TIMEOUT_MS,
    webhookMaxRetries: parsed.data.WEBHOOK_MAX_RETRIES,
    port: parsed.data.PORT,
    logLevel: parsed.data.LOG_LEVEL,
    nodeEnv: parsed.data.NODE_ENV,
};
