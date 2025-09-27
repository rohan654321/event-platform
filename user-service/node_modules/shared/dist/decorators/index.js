"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Roles = exports.CurrentUser = void 0;
const common_1 = require("@nestjs/common");
exports.CurrentUser = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
});
const Roles = (...roles) => {
    return (target, key, descriptor) => {
        if (descriptor) {
            const originalMethod = descriptor.value;
            descriptor.value = function (...args) {
                const request = args[0];
                if (!request.user || !roles.includes(request.user.role)) {
                    throw new Error('Insufficient permissions');
                }
                return originalMethod.apply(this, args);
            };
        }
        return descriptor;
    };
};
exports.Roles = Roles;
