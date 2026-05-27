import "reflect-metadata";
import path from "path";
import dotenv from "dotenv";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { initDB } from "./config/database";
import { productoHandlers } from "./services/producto.service";

dotenv.config();

const PROTO_PATH = path.resolve(__dirname, "../src/proto/producto.proto");

async function bootstrap() {
  await initDB();

  const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });

  const grpcObject = grpc.loadPackageDefinition(packageDefinition) as any;
  const productoPkg = grpcObject.producto;

  const server = new grpc.Server();
  server.addService(productoPkg.ProductoService.service, productoHandlers);

  const port = process.env.GRPC_PORT || "50051";
  const bindAddr = `0.0.0.0:${port}`;

  server.bindAsync(bindAddr, grpc.ServerCredentials.createInsecure(), (err, p) => {
    if (err) {
      console.error("Bind fallo:", err);
      process.exit(1);
    }
    console.log(`[gRPC] escuchando en ${bindAddr} (puerto ${p})`);
  });
}

bootstrap().catch((err) => {
  console.error("Bootstrap fallo:", err);
  process.exit(1);
});
