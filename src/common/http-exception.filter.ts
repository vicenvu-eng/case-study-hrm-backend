import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const isHttpError = exception instanceof HttpException;
    const statusCode = isHttpError ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = isHttpError ? exception.getResponse() : undefined;
    const details = typeof payload === 'object' && payload !== null ? payload as { message?: string | string[]; error?: string } : undefined;
    if (!isHttpError) this.logger.error(exception);
    response.status(statusCode).json({
      success: false,
      statusCode,
      message: details?.message ?? (typeof payload === 'string' ? payload : 'Internal server error'),
      error: details?.error ?? (isHttpError ? exception.name : 'Internal Server Error'),
      timestamp: new Date().toISOString(),
    });
  }
}
