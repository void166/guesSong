import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/db";

export interface userAttributes{
    id: string,
    email: string,
    password: string,
    score: number
}


interface userCreationAttributes extends Optional<userAttributes, "id">{}

export class User extends Model<userAttributes, userCreationAttributes> implements userAttributes{
    declare id: string;
    declare email: string;
    declare password: string;
    declare score: number;
}


User.init({
    id: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    email:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    password:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    score: {
        type: DataTypes.NUMBER,
        allowNull: false,
        defaultValue: 0
    }
},{
    sequelize,
    tableName: "Users",
    timestamps: true
})