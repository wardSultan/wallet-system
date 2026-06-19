import { HttpException, HttpStatus } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';


export interface RpcErrorPayload {
  statusCode: number;
  message: string;
  code: string;
}

export class DomainRpcException extends RpcException {
  constructor(statusCode: number, code: string, message: string) {
    const payload: RpcErrorPayload = { statusCode, code, message };
    super(payload);
  }
}


export const RpcErrors = {
  notFound: (code: string, message: string) =>
    new DomainRpcException(HttpStatus.NOT_FOUND, code, message),
  conflict: (code: string, message: string) =>
    new DomainRpcException(HttpStatus.CONFLICT, code, message),
  badRequest: (code: string, message: string) =>
    new DomainRpcException(HttpStatus.BAD_REQUEST, code, message),
  unprocessable: (code: string, message: string) =>
    new DomainRpcException(HttpStatus.UNPROCESSABLE_ENTITY, code, message),
};


function isRpcErrorPayload(value: unknown): value is RpcErrorPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as RpcErrorPayload).statusCode === 'number' &&
    typeof (value as RpcErrorPayload).message === 'string'
  );
}


export function rpcToHttpException(error: unknown): HttpException {
  if (isRpcErrorPayload(error)) {
    return new HttpException(
      { statusCode: error.statusCode, code: error.code, message: error.message },
      error.statusCode,
    );
  }
  return new HttpException(
    {
      statusCode: HttpStatus.BAD_GATEWAY,
      code: 'UPSTREAM_UNAVAILABLE',
      message: 'Wallet service is unavailable, please retry.',
    },
    HttpStatus.BAD_GATEWAY,
  );
}
