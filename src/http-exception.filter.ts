import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Response, Request } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType<GqlContextType>() === 'graphql') {
      throw exception;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const responseBody = exception instanceof HttpException
      ? exception.getResponse()
      : 'Internal server error';

    const errorId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const isProd = process.env.NODE_ENV === 'production';

    const message = this.extractMessage(responseBody, exception);
    const details = this.extractDetails(responseBody, exception);

    this.logger.error(
      `[${errorId}] ${request.method} ${request.originalUrl} -> ${status} | ${message}`,
      exception instanceof Error ? exception.stack : JSON.stringify(details),
    );

    this.logger.error(
      `[${errorId}] Request context: ${JSON.stringify({
        params: request.params,
        query: request.query,
        body: request.body,
        ip: request.ip,
      })}`,
    );

    if (request.url.startsWith('/api/')) {
      response.status(status).json({
        statusCode: status,
        message,
        errorId,
        timestamp: new Date().toISOString(),
        path: request.url,
        ...(isProd ? {} : { details }),
      });
      return;
    }

    const errorTitles = {
      400: 'Неверный запрос',
      401: 'Требуется авторизация',
      403: 'Доступ запрещён',
      404: 'Страница не найдена',
      500: 'Внутренняя ошибка сервера',
    };

    response.status(status).render('error', {
      statusCode: status,
      title: errorTitles[status] || 'Произошла ошибка',
      message: message,
      errorId: errorId,
      details: isProd ? null : details,
    });
  }

  private extractMessage(responseBody: unknown, exception: unknown): string {
    if (typeof responseBody === 'string') {
      return responseBody;
    }
    if (responseBody && typeof responseBody === 'object') {
      const body = responseBody as Record<string, unknown>;
      const bodyMessage = body.message;
      if (Array.isArray(bodyMessage)) {
        return bodyMessage.join('; ');
      }
      if (typeof bodyMessage === 'string') {
        return bodyMessage;
      }
      return JSON.stringify(responseBody);
    }
    if (exception instanceof Error) {
      return exception.message;
    }
    return 'Internal server error';
  }

  private extractDetails(responseBody: unknown, exception: unknown): unknown {
    if (responseBody && typeof responseBody === 'object') {
      return responseBody;
    }
    if (exception instanceof Error) {
      return {
        name: exception.name,
        message: exception.message,
      };
    }
    return { message: 'No additional error details' };
  }
}