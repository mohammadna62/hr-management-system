
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Request, Response as ExpressResponse } from 'express';

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string;
  timestamp: string;
}

@Injectable()
export class TransformResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<ExpressResponse>();

    return next.handle().pipe(
      map((data) => {
        // Return already formatted responses without modification
        if (this.isFormattedResponse(data)) {
          return data;
        }

        const statusCode = response.statusCode;

        // Convert 204 No Content to 200 to allow a response body
        if (statusCode === 204) {
          response.statusCode = 200;
        }

        return this.buildResponse(
          data ?? null,
          this.getDefaultMessage(request.method, statusCode),
        );
      }),
    );
  }

  private buildResponse(
    data: T | null,
    message: string,
  ): ApiResponse<T> {
    return {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  private isFormattedResponse(data: unknown): data is ApiResponse<T> {
    return (
      typeof data === 'object' &&
      data !== null &&
      'success' in data &&
      typeof data.success === 'boolean' &&
      'data' in data &&
      'timestamp' in data
    );
  }

  private getDefaultMessage(method: string, statusCode: number): string {
    const messages: Record<string, Record<number, string>> = {
      GET: {
        200: 'Data retrieved successfully',
      },
      POST: {
        201: 'Record created successfully',
      },
      PATCH: {
        200: 'Record updated successfully',
      },
      PUT: {
        200: 'Record updated successfully',
      },
      DELETE: {
        200: 'Record deleted successfully',
        204: 'Record deleted successfully',
      },
    };

    return messages[method]?.[statusCode] || 'Operation completed successfully';
  }
}
