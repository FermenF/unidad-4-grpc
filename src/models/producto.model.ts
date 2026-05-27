import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
} from "sequelize-typescript";

@Table({ tableName: "productos", timestamps: true })
export class Producto extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  declare id: number;

  @AllowNull(false)
  @Column(DataType.STRING(120))
  declare nombre: string;

  @AllowNull(false)
  @Column(DataType.STRING(500))
  declare descripcion: string;

  @AllowNull(false)
  @Column(DataType.DECIMAL(12, 2))
  declare precio: number;
}
