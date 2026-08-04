import dotenv from "dotenv";
dotenv.config();

import "./config/db.js";
import app from "./app.js";

const PORT = process.env.PORT;

app.listen(PORT, ()=>{
    console.log(`Server running on https://localhost:${PORT}`);
});