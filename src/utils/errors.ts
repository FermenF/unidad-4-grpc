import * as grpc from "@grpc/grpc-js";

export class ServiceError extends Error {
  constructor(public code: grpc.status, message: string) {
    super(message);
  }
}

export function toGrpcError(err: unknown): grpc.ServiceError {
  if (err instanceof ServiceError) {
    return {
      name: "ServiceError",
      code: err.code,
      details: err.message,
      message: err.message,
      metadata: new grpc.Metadata(),
    };
  }
  const e = err as Error;
  return {
    name: "InternalError",
    code: grpc.status.INTERNAL,
    details: e.message ?? "Error interno",
    message: e.message ?? "Error interno",
    metadata: new grpc.Metadata(),
  };
}
