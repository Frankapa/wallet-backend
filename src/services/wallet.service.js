import pool from "../config/db.js";
import {v4 as uuidv4} from "uuid";

export const getWalletDetails = async (userId) => {
    const result = await pool.query(
        `
        SELECT wallet_number, balance, status, created_at FROM wallets WHERE user_id = $1
        `, [userId]
    );

    if (result.rows.length === 0){
        throw new Error("Wallet not found.");
    }

    return result.rows[0];
};

export const depositToWallet = async (userId, amount)=>{
    if(!amount||amount<=0){
        throw new Error("Amount must be greater than zero.");
    }
    const client =  await pool.connect();

    try{
        await client.query("BEGIN");

        const walletResult = await client.query(
            `
            SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE
            `,[userId]
        );
        if(walletResult.rows.length === 0){
            throw new Error("Wallet not found.");
        }
        const wallet = walletResult.rows[0];

        const balanceBefore = Number(wallet.balance);
        const balanceAfter = balanceBefore + Number(amount);

        await client.query(
            `
            UPDATE wallets SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
            `,[
                balanceAfter,
                wallet.id
            ]
        );
        await client.query(
            `
            INSERT INTO transactions(
            id,
            wallet_id,
            reference,
            type,
            amount,
            balance_before,
            balance_after,
            description
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `,[
                uuidv4(),
                wallet.id,
                "DEP-" + Date.now(),
                "deposit",
                amount,
                balanceBefore,
                balanceAfter,
                "Wallet Deposit"
            ]
        );
        await client.query("COMMIT");

        return {
            wallet_number: wallet.wallet_number,
            balance: balanceAfter
        };
    }catch(error){
        await client.query("ROLLBACK");
        throw error;
    }finally{
        client.release();
    }
};

export const withdrawFromWallet = async (userId, amount)=>{
    if(!amount||amount<=0){
        throw new Error("Amount must be greater than zero.");
    }
    const client =  await pool.connect();

    try{
        await client.query("BEGIN");

        const walletResult = await client.query(
            `
            SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE
            `,[userId]
        );
        if(walletResult.rows.length === 0){
            throw new Error("Wallet not found.");
        }
        const wallet = walletResult.rows[0];

        const balanceBefore = Number(wallet.balance);
        if (balanceBefore < Number(amount)){
            throw new Error("Insufficient wallet balance.");
        }

        const balanceAfter = balanceBefore - Number(amount);

        await client.query(
            `
            UPDATE wallets SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
            `,[
                balanceAfter,
                wallet.id
            ]
        );
        await client.query(
            `
            INSERT INTO transactions(
            id,
            wallet_id,
            reference,
            type,
            amount,
            balance_before,
            balance_after,
            description
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `,[
                uuidv4(),
                wallet.id,
                "WTH-" + Date.now(),
                "withdrawal",
                amount,
                balanceBefore,
                balanceAfter,
                "Wallet Withdrawal"
            ]
        );
        await client.query("COMMIT");

        return {
            wallet_number: wallet.wallet_number,
            balance: balanceAfter
        };
    }catch(error){
        await client.query("ROLLBACK");
        throw error;
    }finally{
        client.release();
    }
};

export const transferFunds = async (userId, receiverWalletNumber, amount)=>{
    if(!amount||amount<=0){
        throw new Error("Amount must be greater than zero.");
    }
    const client =  await pool.connect();

    try{
        await client.query("BEGIN");

        const senderResult = await client.query(
            `
            SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE
            `,[userId]
        );
        if(senderResult.rows.length === 0){
            throw new Error("Sender wallet not found.");
        }
        const senderWallet = senderResult.rows[0];

        const receiverResult =  await client.query(
            `
            SELECT * FROM wallets WHERE wallet_number = $1 FOR UPDATE
            `,[receiverWalletNumber]
        );

        if(receiverResult.rows.length === 0){
            throw new Error("Receiver wallet not found.");
        }

        const receiverWallet = receiverResult.rows[0];

        if(senderWallet.id === receiverWallet.id){
            throw new Error("You cannot transfer to your own wallet.");
        }

        const senderBalance = Number(senderWallet.balance);

        if(senderBalance<Number(amount)){
            throw new Error("Insufficient wallet balance.");
        }

        const receiverBalance = Number(receiverWallet.balance);

        const senderAfter = senderBalance - Number(amount);
        const receiverAfter = receiverBalance + Number(amount);

        await client.query(
            `
            UPDATE wallets SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
            `,[
                senderAfter,
                senderWallet.id
            ]
        );
        await client.query(
            `
            UPDATE wallets SET balance = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2
            `,[
                receiverAfter,
                receiverWallet.id
            ]
        );
        const transferReference = `TRF-${uuidv4()}`;
        const senderTransactionReference = `TRX-${uuidv4()}`;
        const receiverTransactionReference = `TRX-${uuidv4()}`;
        await client.query(
            `
            INSERT INTO transactions(
            id,
            wallet_id,
            reference,
            type,
            amount,
            balance_before,
            balance_after,
            description,
            status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `,[
                uuidv4(),
                senderWallet.id,
                senderTransactionReference,
                "transfer_out",
                amount,
                senderBalance,
                senderAfter,
                "Wallet Transfer Out",
                "success"
            ]
        );

        await client.query(
            `
            INSERT INTO transactions(
            id,
            wallet_id,
            reference,
            type,
            amount,
            balance_before,
            balance_after,
            description,
            status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `,[
                uuidv4(),
                receiverWallet.id,
                receiverTransactionReference,
                "transfer_in",
                amount,
                receiverBalance,
                receiverAfter,
                "Wallet Transfer in",
                "success"
            ]
        );

        await client.query(
            `
            INSERT INTO transfers(
            id,
            sender_wallet_id,
            receiver_wallet_id,
            amount,
            reference,
            status
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            `,[
                uuidv4(),
                senderWallet.id,
                receiverWallet.id,
                amount,
                transferReference,
                "success"
            ]
        );
        await client.query("COMMIT");

        return {
            reference: transferReference,
            amount,
            sender_balance: senderAfter,
            receiver_wallet_number: receiverWallet.wallet_number
        };
    }catch(error){
        await client.query("ROLLBACK");
        throw error;
    }finally{
        client.release();
    }
};