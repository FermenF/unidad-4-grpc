import path from "path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const PROTO_PATH = path.resolve(__dirname, "../../src/proto/producto.proto");

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const grpcObject = grpc.loadPackageDefinition(packageDefinition) as any;
const client = new grpcObject.producto.ProductoService(
  "127.0.0.1:50051",
  grpc.credentials.createInsecure(),
);

function rpc<T>(method: string, payload: any): Promise<T> {
  return new Promise((resolve, reject) => {
    client[method](payload, (err: any, res: T) => {
      if (err) return reject(err);
      resolve(res);
    });
  });
}

async function main() {
  console.log("--- CREAR ---");
  const creado = await rpc<any>("CrearProducto", {
    nombre: "Teclado mecanico",
    descripcion: "Switches rojos, RGB",
    precio: 250000,
  });
  console.log(creado);

  console.log("--- LISTAR ---");
  console.log(await rpc("ListarProductos", {}));

  console.log("--- OBTENER ---");
  console.log(await rpc("ObtenerProducto", { id: creado.id }));

  console.log("--- ACTUALIZAR ---");
  console.log(
    await rpc("ActualizarProducto", {
      id: creado.id,
      nombre: "Teclado mecanico TKL",
      descripcion: creado.descripcion,
      precio: 275000,
    }),
  );

  console.log("--- ELIMINAR ---");
  console.log(await rpc("EliminarProducto", { id: creado.id }));
}

main().catch((e) => {
  console.error("Test client error:", e);
  process.exit(1);
});
