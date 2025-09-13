export function isGuildAllowed(guildId, allowlists) {
    if (!allowlists.guildAllowlist || allowlists.guildAllowlist.size === 0)
        return true;
    if (!guildId)
        return false;
    return allowlists.guildAllowlist.has(guildId);
}
export function isChannelAllowed(channelId, allowlists) {
    if (!allowlists.channelAllowlist || allowlists.channelAllowlist.size === 0)
        return true;
    if (!channelId)
        return false;
    return allowlists.channelAllowlist.has(channelId);
}
export function isUserAllowed(userId, allowlists) {
    if (!allowlists.userAllowlist || allowlists.userAllowlist.size === 0)
        return true;
    if (!userId)
        return false;
    return allowlists.userAllowlist.has(userId);
}
