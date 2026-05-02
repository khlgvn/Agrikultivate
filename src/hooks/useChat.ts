/**
 * useChat — thin re-export of the shared ChatContext data.
 * All chat state, subscriptions, and actions live in ChatContext
 * so both ChatOverlay and MessagesView share the same realtime channel.
 */
export { useChatState as useChat } from '../context/ChatContext';
export type { Contact, Message } from '../context/ChatContext';
