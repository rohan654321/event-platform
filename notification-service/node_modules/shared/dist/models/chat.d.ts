import { BaseEntity } from './common';
export declare class Message implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    senderId: string;
    receiverId: string;
    content: string;
    threadId?: string;
    replyToId?: string;
    attachments: string[];
    isRead: boolean;
    readAt?: Date;
    constructor(partial: Partial<Message>);
}
export declare class SendMessageDto {
    receiverId: string;
    content: string;
    threadId?: string;
    replyToId?: string;
    attachments?: string[];
}
export declare class Conversation {
    id: string;
    participants: string[];
    lastMessage?: Message;
    unreadCount: number;
    updatedAt: Date;
    constructor(partial: Partial<Conversation>);
}
