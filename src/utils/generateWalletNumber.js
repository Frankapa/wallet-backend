export const generateWalletNumber = () => {
    return Math.floor(
        1000000000 + Math.random() * 900000000
    ).toString();
};