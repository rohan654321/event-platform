import { IsString, IsOptional, IsArray } from 'class-validator';
import { BaseEntity } from './common';

export class Message implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  @IsString()
    senderId!: string;

  @IsString()
    receiverId!: string;

  @IsString()
    content!: string;

  @IsOptional()
  @IsString()
  threadId?: string;

  @IsOptional()
  @IsString()
  replyToId?: string;

  @IsArray()
  attachments: string[] = [];

  isRead: boolean = false;
  readAt?: Date;

  constructor(partial: Partial<Message>) {
    Object.assign(this, partial);
  }
}

export class SendMessageDto {
  @IsString()
    receiverId!: string;

  @IsString()
    content!: string;

  @IsOptional()
  @IsString()
  threadId?: string;

  @IsOptional()
  @IsString()
  replyToId?: string;

  @IsOptional()
  @IsArray()
  attachments?: string[];
}

export class Conversation {
  id!: string;
  participants!: string[];
  lastMessage?: Message;
  unreadCount: number = 0;
  updatedAt!: Date;

  constructor(partial: Partial<Conversation>) {
    Object.assign(this, partial);
  }
}