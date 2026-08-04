import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD
});
pool.connect()
.then(()=>{
    console.log("postgres Connected");
})
.catch((err)=>{
    console.log("Connection Failed");
    console.log(err.message)
});

export default pool;