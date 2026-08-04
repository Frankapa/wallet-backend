import pool from "../config/db.js";
import bcrypt from "bcrypt";
import {v4 as uuidv4} from "uuid";
import { generateWalletNumber } from "../utils/generateWalletNumber.js";
import { generateToken } from "../utils/generateToken.js";

export const registerUser = async (userData) => {
    const {full_name, email, phone_number, password} = userData;

    if(!full_name || !email || !phone_number || !password){
        throw new Error("All fields are required.");
    }

    const existingEmail = await pool.query(
        "SELECT id FROM users WHERE email = $1",[email]
    );

    if (existingEmail.rows.length > 0){
        throw new Error("Email already exists.");
    }

    const existingPhone = await pool.query(
        "SELECT id FROM users WHERE phone_number = $1", [phone_number]
    );

    if (existingPhone.rows.length > 0){
        throw new Error("Phone number already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const userId = uuidv4();
    const walletId = uuidv4();

    const walletNumber = generateWalletNumber();

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            `INSERT INTO users(
            id,
            full_name,
            email,
            phone_number,
            password_hash
            )
            VALUES ($1, $2, $3, $4, $5)
            `,
            [
                userId,
                full_name,
                email,
                phone_number,
                passwordHash
            ]
        );
        await client.query(
            `
            INSERT INTO wallets (
            id,
            user_id,
            wallet_number
            )
            VALUES ($1, $2, $3)
            `,
            [
                walletId,
                userId,
                walletNumber
            ]
        );
        await client.query("COMMIT");
        return{
            success: true,
            message: "Account created successfully.",
            wallet_number: walletNumber
        };

    }catch(error) {
        await client.query("ROLLBACK");
        throw error;
    } finally{
        client.release();
    }
};

export const loginUser = async (userData) => {
    const {email, phone_number, password} = userData;

    if((!email && !phone_number)|| !password){
        throw new Error(
            "Email or phone number and password are required."
        );
    }
    const result = await pool.query(
        `SELECT * FROM users WHERE email = $1 OR phone_number = $2`,
        [
            email || null,
            phone_number || null
        ]
    );

    if(result.rows.length === 0){
        throw new Error("Invalid credientials.");
    }
    const user = result.rows[0];

    const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);

    if(!isPasswordCorrect){
        throw new Error("Invalid Credentials.");
    }

    const token = generateToken(user.id);

    return{
        success: true,
        message:"Login Successfull.",
        token,
        user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number
        }
    };
};