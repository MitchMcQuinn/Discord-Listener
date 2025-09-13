export type EventType =
  | 'message.create'
  | 'message.update'
  | 'message.delete'
  | 'reaction.add'
  | 'reaction.remove';

export interface WebhookPayloadBase {
  event_type: EventType;
  event_id: string; // idempotency key
  created_at: number; // unix ms
  guild?: { id: string; name?: string };
  channel?: { id: string; name?: string; type?: string };
}

export interface AuthorInfo {
  id: string;
  username?: string;
  discriminator?: string;
  display_name?: string | null;
  bot?: boolean;
}

export interface MessageInfo {
  id: string;
  content?: string | null;
  attachments?: Array<{ id: string; url: string; content_type?: string | null; size?: number }>;
  embeds?: unknown[];
  mentions?: { users?: string[]; roles?: string[]; channels?: string[] };
  created_at?: number | null;
  edited_at?: number | null;
}

export interface MessageEventPayload extends WebhookPayloadBase {
  author?: AuthorInfo;
  message?: MessageInfo;
}



