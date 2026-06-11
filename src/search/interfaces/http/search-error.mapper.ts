import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { SearchError } from '../../application/search.errors';

export function mapSearchError(error: unknown): never {
  if (error instanceof SearchError) {
    if (error.code === 'INTERNAL_TOKEN_INVALID') {
      throw new UnauthorizedException(error.message);
    }

    throw new BadRequestException(error.message);
  }

  throw error;
}
