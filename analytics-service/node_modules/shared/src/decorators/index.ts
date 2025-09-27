import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  }
);

export const Roles = (...roles: string[]) => {
  return (target: any, key?: string, descriptor?: PropertyDescriptor) => {
    if (descriptor) {
      const originalMethod = descriptor.value;
      descriptor.value = function (...args: any[]) {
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