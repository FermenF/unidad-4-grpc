import * as grpc from "@grpc/grpc-js";
import { z } from "zod";
import { Producto } from "../models/producto.model";
import { ServiceError, toGrpcError } from "../utils/errors";

const createSchema = z.object({
  nombre: z.string().min(1).max(120),
  descripcion: z.string().min(1).max(500),
  precio: z.number().nonnegative(),
});

const updateSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1).max(120).optional(),
  descripcion: z.string().min(1).max(500).optional(),
  precio: z.number().nonnegative().optional(),
});

function toPlain(p: Producto) {
  return {
    id: p.id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    precio: Number(p.precio),
  };
}

type Handler<TReq, TRes> = grpc.handleUnaryCall<TReq, TRes>;

export const ListarProductos: Handler<any, any> = async (_call, callback) => {
  try {
    const list = await Producto.findAll({ order: [["id", "ASC"]] });
    callback(null, { productos: list.map(toPlain) });
  } catch (e) {
    callback(toGrpcError(e), null);
  }
};

export const ObtenerProducto: Handler<any, any> = async (call, callback) => {
  try {
    const id = Number(call.request.id);
    if (!id) throw new ServiceError(grpc.status.INVALID_ARGUMENT, "id requerido");
    const p = await Producto.findByPk(id);
    if (!p) throw new ServiceError(grpc.status.NOT_FOUND, `Producto ${id} no encontrado`);
    callback(null, toPlain(p));
  } catch (e) {
    callback(toGrpcError(e), null);
  }
};

export const CrearProducto: Handler<any, any> = async (call, callback) => {
  try {
    const parsed = createSchema.safeParse({
      nombre: call.request.nombre,
      descripcion: call.request.descripcion,
      precio: Number(call.request.precio),
    });
    if (!parsed.success) {
      throw new ServiceError(grpc.status.INVALID_ARGUMENT, parsed.error.issues[0].message);
    }
    const p = await Producto.create(parsed.data as any);
    callback(null, toPlain(p));
  } catch (e) {
    callback(toGrpcError(e), null);
  }
};

export const ActualizarProducto: Handler<any, any> = async (call, callback) => {
  try {
    const parsed = updateSchema.safeParse({
      id: Number(call.request.id),
      nombre: call.request.nombre || undefined,
      descripcion: call.request.descripcion || undefined,
      precio:
        call.request.precio !== undefined && call.request.precio !== 0
          ? Number(call.request.precio)
          : undefined,
    });
    if (!parsed.success) {
      throw new ServiceError(grpc.status.INVALID_ARGUMENT, parsed.error.issues[0].message);
    }
    const { id, ...rest } = parsed.data;
    const p = await Producto.findByPk(id);
    if (!p) throw new ServiceError(grpc.status.NOT_FOUND, `Producto ${id} no encontrado`);
    await p.update(rest);
    callback(null, toPlain(p));
  } catch (e) {
    callback(toGrpcError(e), null);
  }
};

export const EliminarProducto: Handler<any, any> = async (call, callback) => {
  try {
    const id = Number(call.request.id);
    if (!id) throw new ServiceError(grpc.status.INVALID_ARGUMENT, "id requerido");
    const p = await Producto.findByPk(id);
    if (!p) throw new ServiceError(grpc.status.NOT_FOUND, `Producto ${id} no encontrado`);
    await p.destroy();
    callback(null, { success: true, message: `Producto ${id} eliminado` });
  } catch (e) {
    callback(toGrpcError(e), null);
  }
};

export const productoHandlers = {
  ListarProductos,
  ObtenerProducto,
  CrearProducto,
  ActualizarProducto,
  EliminarProducto,
};
