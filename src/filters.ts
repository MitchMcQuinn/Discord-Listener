export interface Allowlists {
  guildAllowlist?: Set<string>;
  channelAllowlist?: Set<string>;
  userAllowlist?: Set<string>;
}

export function isGuildAllowed(guildId: string | undefined, allowlists: Allowlists): boolean {
  if (!allowlists.guildAllowlist || allowlists.guildAllowlist.size === 0) return true;
  if (!guildId) return false;
  return allowlists.guildAllowlist.has(guildId);
}

export function isChannelAllowed(channelId: string | undefined, allowlists: Allowlists): boolean {
  if (!allowlists.channelAllowlist || allowlists.channelAllowlist.size === 0) return true;
  if (!channelId) return false;
  return allowlists.channelAllowlist.has(channelId);
}

export function isUserAllowed(userId: string | undefined, allowlists: Allowlists): boolean {
  if (!allowlists.userAllowlist || allowlists.userAllowlist.size === 0) return true;
  if (!userId) return false;
  return allowlists.userAllowlist.has(userId);
}



