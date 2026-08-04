import {getWalletDetails, depositToWallet, withdrawFromWallet, transferFunds} from "../services/wallet.service.js";

export const getWallet = async (req, res) => {
    try{
        const wallet = await getWalletDetails(req.user.id);

        return res.status(200).json({
            success: true,
            data: wallet
        });
    }catch(error){
        return res.status(400).json({
            success:false,
            message:error.message
        });
    }
};

export const deposit = async (req, res) => {
    try{
        const result = await depositToWallet(
            req.user.id,
            req.body.amount
        );
        return res.status(200).json({
            success: true,
            message: "Deposit Successful.",
            data: result
        });
    }catch(error){
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const withdraw = async (req, res) => {
    try{
        const result = await withdrawFromWallet(
            req.user.id,
            req.body.amount
        );
        return res.status(200).json({
            success: true,
            message: "Withdrawal Successful.",
            data: result
        });
    }catch(error){
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const transfer = async (req, res) => {
    try{
        const result = await transferFunds(
            req.user.id,
            req.body.receiver_wallet_number,
            req.body.amount
        );
        return res.status(200).json({
            success: true,
            message: "Transfer Successful.",
            data: result
        });
    }catch(error){
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};