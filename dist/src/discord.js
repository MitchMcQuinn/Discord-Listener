import { Client, GatewayIntentBits, Partials, } from 'discord.js';
import { logger } from './logger.js';
import { config } from './config.js';
import { isGuildAllowed, isChannelAllowed, isUserAllowed } from './filters.js';
import { sendSignedWebhook } from './webhook.js';
export function createDiscordClient() {
    const client = new Client({
        intents: [
            GatewayIntentBits.Guilds,
            GatewayIntentBits.GuildMessages,
            GatewayIntentBits.MessageContent,
            GatewayIntentBits.GuildMessageReactions,
        ],
        partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.User],
    });
    client.on('ready', () => {
        logger.info({ tag: 'discord' }, `Logged in as ${client.user?.tag}`);
    });
    client.on('messageCreate', async (message) => {
        if (message.author?.bot)
            return;
        const guildId = message.guild?.id;
        const channelId = message.channel?.id;
        const userId = message.author?.id;
        if (!isGuildAllowed(guildId, config) ||
            !isChannelAllowed(channelId, config) ||
            !isUserAllowed(userId, config)) {
            return;
        }
        const payload = {
            event_type: 'message.create',
            event_id: `snowflake:message:${message.id}`,
            created_at: Date.now(),
            guild: guildId ? { id: guildId, name: message.guild?.name } : undefined,
            channel: channelId
                ? { id: channelId, name: message.channel?.name, type: message.channel?.type }
                : undefined,
            author: message.author
                ? {
                    id: message.author.id,
                    username: message.author.username,
                    discriminator: message.author.discriminator,
                    display_name: message.member?.displayName ?? null,
                    bot: message.author.bot,
                }
                : undefined,
            message: {
                id: message.id,
                content: message.content ?? null,
                attachments: message.attachments.map((a) => ({
                    id: a.id,
                    url: a.url,
                    content_type: a.contentType ?? undefined,
                    size: a.size,
                })),
                embeds: message.embeds ?? [],
                mentions: {
                    users: message.mentions.users.map((u) => u.id),
                    roles: message.mentions.roles.map((r) => r.id),
                    channels: message.mentions.channels.map((c) => c.id),
                },
                created_at: message.createdTimestamp,
                edited_at: message.editedTimestamp ?? null,
            },
        };
        try {
            await sendSignedWebhook(payload, {
                url: config.webhookUrl,
                secret: config.webhookSecret,
                timeoutMs: config.webhookTimeoutMs,
                maxRetries: config.webhookMaxRetries,
            }, payload.event_id);
        }
        catch (err) {
            logger.error({ err: String(err) }, 'Failed to send webhook for messageCreate');
        }
    });
    client.on('messageUpdate', async (oldMsg, newMsg) => {
        const message = newMsg.partial ? await newMsg.fetch().catch(() => undefined) : newMsg;
        if (!message)
            return;
        if (message.author?.bot)
            return;
        const guildId = message.guild?.id;
        const channelId = message.channel?.id;
        const userId = message.author?.id;
        if (!isGuildAllowed(guildId, config) ||
            !isChannelAllowed(channelId, config) ||
            !isUserAllowed(userId, config)) {
            return;
        }
        const payload = {
            event_type: 'message.update',
            event_id: `snowflake:message:${message.id}:update:${message.editedTimestamp ?? Date.now()}`,
            created_at: Date.now(),
            guild: guildId ? { id: guildId, name: message.guild?.name } : undefined,
            channel: channelId
                ? { id: channelId, name: message.channel?.name, type: message.channel?.type }
                : undefined,
            author: message.author
                ? {
                    id: message.author.id,
                    username: message.author.username,
                    discriminator: message.author.discriminator,
                    display_name: message.member?.displayName ?? null,
                    bot: message.author.bot,
                }
                : undefined,
            message: {
                id: message.id,
                content: message.content ?? null,
                attachments: message.attachments.map((a) => ({ id: a.id, url: a.url, content_type: a.contentType ?? undefined, size: a.size })),
                embeds: message.embeds ?? [],
                mentions: {
                    users: message.mentions.users.map((u) => u.id),
                    roles: message.mentions.roles.map((r) => r.id),
                    channels: message.mentions.channels.map((c) => c.id),
                },
                created_at: message.createdTimestamp,
                edited_at: message.editedTimestamp ?? null,
            },
        };
        try {
            await sendSignedWebhook(payload, {
                url: config.webhookUrl,
                secret: config.webhookSecret,
                timeoutMs: config.webhookTimeoutMs,
                maxRetries: config.webhookMaxRetries,
            }, payload.event_id);
        }
        catch (err) {
            logger.error({ err: String(err) }, 'Failed to send webhook for messageUpdate');
        }
    });
    client.on('messageDelete', async (message) => {
        const guildId = message.guild?.id;
        const channelId = message.channel?.id;
        const userId = message.author?.id; // may be undefined on partials
        if (!isGuildAllowed(guildId, config) ||
            !isChannelAllowed(channelId, config) ||
            !isUserAllowed(userId, config)) {
            return;
        }
        const payload = {
            event_type: 'message.delete',
            event_id: `snowflake:message:${message.id}:delete`,
            created_at: Date.now(),
            guild: guildId ? { id: guildId, name: message.guild?.name } : undefined,
            channel: channelId
                ? { id: channelId, name: message.channel?.name, type: message.channel?.type }
                : undefined,
            author: message.author
                ? {
                    id: message.author.id,
                    username: message.author.username,
                    discriminator: message.author.discriminator,
                    display_name: message.member?.displayName ?? null,
                    bot: message.author.bot,
                }
                : undefined,
            message: { id: message.id },
        };
        try {
            await sendSignedWebhook(payload, {
                url: config.webhookUrl,
                secret: config.webhookSecret,
                timeoutMs: config.webhookTimeoutMs,
                maxRetries: config.webhookMaxRetries,
            }, payload.event_id);
        }
        catch (err) {
            logger.error({ err: String(err) }, 'Failed to send webhook for messageDelete');
        }
    });
    client.on('messageReactionAdd', async (reaction, user, _details) => {
        const message = reaction.message.partial ? await reaction.message.fetch().catch(() => undefined) : reaction.message;
        const guildId = message?.guild?.id;
        const channelId = message?.channel?.id;
        const userId = user?.id;
        if (!isGuildAllowed(guildId, config) ||
            !isChannelAllowed(channelId, config) ||
            !isUserAllowed(userId, config)) {
            return;
        }
        const payload = {
            event_type: 'reaction.add',
            event_id: `snowflake:message:${message?.id}:reaction:add:${reaction.emoji?.identifier}`,
            created_at: Date.now(),
            guild: guildId ? { id: guildId, name: message?.guild?.name } : undefined,
            channel: channelId
                ? { id: channelId, name: message?.channel?.name, type: message?.channel?.type }
                : undefined,
            author: user
                ? {
                    id: user.id,
                    username: user.username,
                    discriminator: user.discriminator,
                    display_name: null,
                    bot: user.bot,
                }
                : undefined,
            message: { id: message?.id },
        };
        try {
            await sendSignedWebhook(payload, {
                url: config.webhookUrl,
                secret: config.webhookSecret,
                timeoutMs: config.webhookTimeoutMs,
                maxRetries: config.webhookMaxRetries,
            }, payload.event_id);
        }
        catch (err) {
            logger.error({ err: String(err) }, 'Failed to send webhook for reactionAdd');
        }
    });
    client.on('messageReactionRemove', async (reaction, user, _details) => {
        const message = reaction.message.partial ? await reaction.message.fetch().catch(() => undefined) : reaction.message;
        const guildId = message?.guild?.id;
        const channelId = message?.channel?.id;
        const userId = user?.id;
        if (!isGuildAllowed(guildId, config) ||
            !isChannelAllowed(channelId, config) ||
            !isUserAllowed(userId, config)) {
            return;
        }
        const payload = {
            event_type: 'reaction.remove',
            event_id: `snowflake:message:${message?.id}:reaction:remove:${reaction.emoji?.identifier}`,
            created_at: Date.now(),
            guild: guildId ? { id: guildId, name: message?.guild?.name } : undefined,
            channel: channelId
                ? { id: channelId, name: message?.channel?.name, type: message?.channel?.type }
                : undefined,
            author: user
                ? {
                    id: user.id,
                    username: user.username,
                    discriminator: user.discriminator,
                    display_name: null,
                    bot: user.bot,
                }
                : undefined,
            message: { id: message?.id },
        };
        try {
            await sendSignedWebhook(payload, {
                url: config.webhookUrl,
                secret: config.webhookSecret,
                timeoutMs: config.webhookTimeoutMs,
                maxRetries: config.webhookMaxRetries,
            }, payload.event_id);
        }
        catch (err) {
            logger.error({ err: String(err) }, 'Failed to send webhook for reactionRemove');
        }
    });
    return client;
}
export async function startDiscordClient(client) {
    await client.login(config.discordBotToken);
}
