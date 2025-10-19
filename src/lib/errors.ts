import { NextResponse } from 'next/server';

/**
 * Base error class for Vibe Check application
 */
export class VibeCheckError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'VibeCheckError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error thrown when input validation fails
 */
export class ValidationError extends VibeCheckError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}

/**
 * Error thrown when AI generation fails
 */
export class AIGenerationError extends VibeCheckError {
  constructor(message: string, details?: any) {
    super(message, 'AI_GENERATION_ERROR', 500, details);
    this.name = 'AIGenerationError';
  }
}

/**
 * Error thrown when authentication fails
 */
export class AuthenticationError extends VibeCheckError {
  constructor(message: string = 'Authentication required', details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

/**
 * Error thrown when user doesn't have permission
 */
export class AuthorizationError extends VibeCheckError {
  constructor(message: string = 'Insufficient permissions', details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

/**
 * Error thrown when a resource is not found
 */
export class NotFoundError extends VibeCheckError {
  constructor(message: string = 'Resource not found', details?: any) {
    super(message, 'NOT_FOUND_ERROR', 404, details);
    this.name = 'NotFoundError';
  }
}

/**
 * Error thrown when rate limit is exceeded
 */
export class RateLimitError extends VibeCheckError {
  constructor(message: string = 'Rate limit exceeded', public retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429, { retryAfter });
    this.name = 'RateLimitError';
  }
}

/**
 * Centralized error handler for API routes
 *
 * @param error - The error to handle
 * @returns NextResponse with appropriate status and error details
 *
 * @example
 * ```ts
 * export async function POST(request: NextRequest) {
 *   try {
 *     // Your logic here
 *   } catch (error) {
 *     return handleAPIError(error);
 *   }
 * }
 * ```
 */
export function handleAPIError(error: unknown): NextResponse {
  // Handle known VibeCheckError instances
  if (error instanceof VibeCheckError) {
    const response: any = {
      error: error.message,
      code: error.code,
    };

    if (error.details) {
      response.details = error.details;
    }

    // Add retry-after header for rate limit errors
    if (error instanceof RateLimitError && error.retryAfter) {
      return NextResponse.json(response, {
        status: error.statusCode,
        headers: {
          'Retry-After': error.retryAfter.toString(),
        },
      });
    }

    return NextResponse.json(response, { status: error.statusCode });
  }

  // Handle standard Error instances
  if (error instanceof Error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        code: 'INTERNAL_ERROR',
        ...(process.env.NODE_ENV === 'development' && {
          details: {
            message: error.message,
            stack: error.stack,
          },
        }),
      },
      { status: 500 }
    );
  }

  // Handle unknown error types
  console.error('Unknown error type:', error);
  return NextResponse.json(
    {
      error: 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
    },
    { status: 500 }
  );
}

/**
 * Async wrapper that catches errors and handles them with handleAPIError
 *
 * @example
 * ```ts
 * export const POST = withErrorHandler(async (request: NextRequest) => {
 *   // Your logic here
 *   throw new ValidationError('Invalid input');
 * });
 * ```
 */
export function withErrorHandler(
  handler: (request: Request) => Promise<NextResponse>
) {
  return async (request: Request): Promise<NextResponse> => {
    try {
      return await handler(request);
    } catch (error) {
      return handleAPIError(error);
    }
  };
}
