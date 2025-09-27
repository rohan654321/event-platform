import { BaseEntity } from './common';

export enum UserRole {
  ADMIN = 'ADMIN',
  ORGANIZER = 'ORGANIZER',
  ATTENDEE = 'ATTENDEE',
  SPEAKER = 'SPEAKER',
  EXHIBITOR = 'EXHIBITOR',
  VENUE_MANAGER = 'VENUE_MANAGER'
}

export class User implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  email!: string;
  firstName!: string;
  lastName!: string;
  password!: string; // must exist in User
  phone?: string;
  avatar?: string;
  role!: UserRole;

  isVerified: boolean = false;
  isActive: boolean = true;

  constructor(partial: Partial<User>) {
    Object.assign(this, {
      id: partial.id || '',
      createdAt: partial.createdAt || new Date(),
      updatedAt: partial.updatedAt || new Date(),
      email: partial.email || '',
      firstName: partial.firstName || '',
      lastName: partial.lastName || '',
      password: partial.password || '',
      role: partial.role || UserRole.ATTENDEE,
      isVerified: partial.isVerified || false,
      isActive: partial.isActive ?? true,
      ...partial
    });
  }
}

// ✅ Use a separate DTO for creation
export class CreateUserDto {
  email!: string;
  firstName!: string;
  lastName!: string;
  password!: string;
  role!: UserRole;

  constructor(partial: Partial<CreateUserDto>) {
    Object.assign(this, partial);
  }
}

// ✅ Use a separate DTO for updates
export class UpdateUserDto {
  firstName?: string;
  lastName?: string;
  phone?: string;

  constructor(partial: Partial<UpdateUserDto>) {
    Object.assign(this, partial);
  }
}

export class UserLoginDto {
  email!: string;
  password!: string;

  constructor(partial: Partial<UserLoginDto>) {
    Object.assign(this, partial);
  }
}

export class AuthResponse {
  token: string;
  user: User;
  expiresIn: number;

  constructor(token: string, user: User, expiresIn: number = 86400) {
    this.token = token;
    this.user = user;
    this.expiresIn = expiresIn;
  }
}
