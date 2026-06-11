export type SearchErrorCode = 'LISTING_DOCUMENT_INVALID' | 'INTERNAL_TOKEN_INVALID';

export class SearchError extends Error {
  constructor(
    readonly code: SearchErrorCode,
    message: string
  ) {
    super(message);
  }
}

export const searchError = (code: SearchErrorCode, message: string) => new SearchError(code, message);
