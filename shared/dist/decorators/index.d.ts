export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
export declare const Roles: (...roles: string[]) => (target: any, key?: string, descriptor?: PropertyDescriptor) => PropertyDescriptor | undefined;
