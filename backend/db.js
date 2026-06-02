// db.js

import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();    

const connection = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "db_bussines",
});

export default connection;