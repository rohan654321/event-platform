import { BaseEntity } from './common';
export declare enum UserRole {
    ADMIN = "ADMIN",
    ORGANIZER = "ORGANIZER",
    ATTENDEE = "ATTENDEE",
    SPEAKER = "SPEAKER",
    EXHIBITOR = "EXHIBITOR",
    VENUE_MANAGER = "VENUE_MANAGER"
}
export declare class User implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
    role: UserRole;
    isVerified: boolean;
    isActive: boolean;
    emailVerified: boolean;
    phoneVerified: boolean;
    twoFactorEnabled: boolean;
    bio?: string;
    website?: string;
    company?: string;
    jobTitle?: string;
    location?: string;
    organizationName?: string;
    description?: string;
    venueName?: string;
    venueAddress?: string;
    maxCapacity?: number;
    totalEvents: number;
    activeEvents: number;
    totalAttendees: number;
    totalRevenue: number;
    constructor(partial: Partial<User>);
}
export declare class CreateUserDto {
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    password?: string;
    constructor(partial: Partial<CreateUserDto>);
}
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    bio?: string;
    company?: string;
    jobTitle?: string;
    constructor(partial: Partial<UpdateUserDto>);
}
export declare class UserLoginDto {
    email: string;
    password: string;
    constructor(partial: Partial<UserLoginDto>);
}
export declare class AuthResponse {
    token: string;
    user: User;
    expiresIn: number;
    constructor(token: string, user: User, expiresIn?: number);
}
