import { Sequelize } from "sequelize-typescript";
import dotenv from "dotenv";
import { Producto } from "../models/producto.model";

dotenv.config();

export const sequelize = new Sequelize({
  dialect: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  models: [Producto],
  logging: false,
});

export async function initDB(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  console.log("[DB] PostgreSQL conectada, modelos sincronizados");
}
