"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthResponse = exports.UserLoginDto = exports.UpdateUserDto = exports.CreateUserDto = exports.User = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["ORGANIZER"] = "ORGANIZER";
    UserRole["ATTENDEE"] = "ATTENDEE";
    UserRole["SPEAKER"] = "SPEAKER";
    UserRole["EXHIBITOR"] = "EXHIBITOR";
    UserRole["VENUE_MANAGER"] = "VENUE_MANAGER";
})(UserRole || (exports.UserRole = UserRole = {}));
// export interface BaseEntity {
//   id: string;
//   createdAt: Date;
//   updatedAt: Date;
// }
class User {
    constructor(partial) {
        this.isVerified = false;
        this.isActive = true;
        this.emailVerified = false;
        this.phoneVerified = false;
        this.twoFactorEnabled = false;
        // Statistics
        this.totalEvents = 0;
        this.activeEvents = 0;
        this.totalAttendees = 0;
        this.totalRevenue = 0;
        Object.assign(this, {
            id: partial.id || '',
            createdAt: partial.createdAt || new Date(),
            updatedAt: partial.updatedAt || new Date(),
            email: partial.email || '',
            firstName: partial.firstName || '',
            lastName: partial.lastName || '',
            role: partial.role || UserRole.ATTENDEE,
            isVerified: partial.isVerified || false,
            isActive: partial.isActive !== undefined ? partial.isActive : true,
            ...partial
        });
    }
}
exports.User = User;
class CreateUserDto {
    constructor(partial) {
        Object.assign(this, partial);
    }
}
exports.CreateUserDto = CreateUserDto;
class UpdateUserDto {
    constructor(partial) {
        Object.assign(this, partial);
    }
}
exports.UpdateUserDto = UpdateUserDto;
class UserLoginDto {
    constructor(partial) {
        Object.assign(this, partial);
    }
}
exports.UserLoginDto = UserLoginDto;
class AuthResponse {
    constructor(token, user, expiresIn = 86400) {
        this.token = token;
        this.user = user;
        this.expiresIn = expiresIn;
    }
}
exports.AuthResponse = AuthResponse;
