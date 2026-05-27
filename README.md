# Backend gRPC - CRUD Producto

Backend con **gRPC (@grpc/grpc-js) + Sequelize + PostgreSQL** para operaciones CRUD sobre la entidad `Producto`.

## Stack

- Node.js + TypeScript
- @grpc/grpc-js + @grpc/proto-loader
- Protocol Buffers (.proto)
- Sequelize + sequelize-typescript (ORM)
- PostgreSQL
- Zod (validación de input)

## Estructura

```
grpc-api/
├── src/
│   ├── config/database.ts        # Conexión Sequelize a PostgreSQL
│   ├── models/producto.model.ts  # Modelo ORM Producto
│   ├── proto/producto.proto      # Contrato gRPC (Protocol Buffers)
│   ├── services/producto.service.ts # Handlers RPC CRUD
│   ├── utils/errors.ts           # Errores tipados gRPC
│   ├── client/test-client.ts     # Cliente de prueba (CRUD end-to-end)
│   └── server.ts                 # Bootstrap del servidor gRPC
├── .env.example
├── package.json
└── tsconfig.json
```

## Setup

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear base de datos PostgreSQL (compartida con GraphQL):
   ```sql
   CREATE DATABASE productos;
   ```
3. Copiar `.env.example` a `.env` y ajustar credenciales.
4. Ejecutar servidor:
   ```bash
   npm run dev
   ```
   Escucha: `localhost:50051`

## Contrato Proto

```proto
service ProductoService {
  rpc ListarProductos (Empty) returns (ProductoList);
  rpc ObtenerProducto (ProductoId) returns (Producto);
  rpc CrearProducto (CreateProductoRequest) returns (Producto);
  rpc ActualizarProducto (UpdateProductoRequest) returns (Producto);
  rpc EliminarProducto (ProductoId) returns (DeleteResponse);
}
```

## Pruebas

### Opción A: Cliente incluido

Con el servidor corriendo, en otra terminal:

```bash
npm run client
```

Ejecuta secuencia: Crear → Listar → Obtener → Actualizar → Eliminar.

### Opción B: Postman (soporta gRPC)

1. New → gRPC Request.
2. URL: `localhost:50051`.
3. Importar `src/proto/producto.proto`.
4. Seleccionar método (ej. `CrearProducto`) y enviar payload:
   ```json
   {
     "nombre": "Audifonos",
     "descripcion": "Over-ear, cancelacion activa",
     "precio": 450000
   }
   ```

### Opción C: grpcurl

```bash
grpcurl -plaintext -import-path src/proto -proto producto.proto \
  -d '{"nombre":"Lampara","descripcion":"LED 12W","precio":75000}' \
  localhost:50051 producto.ProductoService/CrearProducto

grpcurl -plaintext -import-path src/proto -proto producto.proto \
  localhost:50051 producto.ProductoService/ListarProductos
```

## Manejo de errores

- `INVALID_ARGUMENT`: validación Zod falla.
- `NOT_FOUND`: producto inexistente.
- `INTERNAL`: fallo de base de datos u otro.
