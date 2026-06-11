import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class InternalTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | string[] | undefined> }>();
    const configuredToken = process.env.INTERNAL_API_TOKEN ?? 'dev-internal-token';
    const header = request.headers['x-internal-token'];
    const token = Array.isArray(header) ? header[0] : header;

    if (token !== configuredToken) {
      throw new UnauthorizedException('Invalid internal token.');
    }

    return true;
  }
}
