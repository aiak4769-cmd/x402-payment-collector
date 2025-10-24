const axios = require('axios');

class HeliusClient {
    constructor(apiKey, network = 'mainnet-beta') {
        this.apiKey = apiKey;
        this.network = network;
        this.baseURL = `https://api.helius.xyz/v0`;
        this.rpcURL = `https://rpc.helius.xyz/?api-key=${apiKey}`;
        
        // Request configuration
        this.axiosConfig = {
            timeout: 10000, // 10 second timeout
            headers: {
                'Content-Type': 'application/json',
            }
        };
    }

    /**
     * Get transaction details
     * @param {string} signature - Transaction signature
     * @returns {Promise<Object>} Transaction details
     */
    async getTransaction(signature) {
        try {
            const response = await axios.post(
                `${this.baseURL}/transactions`,
                {
                    transactions: [signature]
                },
                this.axiosConfig
            );

            if (response.data && response.data.length > 0) {
                return response.data[0];
            }
            return null;
        } catch (error) {
            console.error('Failed to get transaction details:', error.message);
            throw error;
        }
    }

    /**
     * Validate USDC transfer
     * @param {string} signature - Transaction signature
     * @param {string} expectedPayer - Expected payer address
     * @param {string} expectedRecipient - Expected recipient address
     * @param {number} expectedAmount - Expected amount (USDC)
     * @returns {Promise<boolean>} Validation result
     */
    async validateUSDCTransfer(signature, expectedPayer, expectedRecipient, expectedAmount = 1) {
        try {
            const transaction = await this.getTransaction(signature);
            
            if (!transaction) {
                console.log('Transaction does not exist');
                return false;
            }

            // Check transaction status
            if (transaction.type !== 'TRANSFER' && transaction.type !== 'SWAP') {
                console.log('Not a transfer transaction');
                return false;
            }

            // Find USDC transfer
            const usdcTransfer = this.findUSDCTransfer(transaction, expectedRecipient, expectedAmount);
            
            if (!usdcTransfer) {
                console.log('No matching USDC transfer found');
                return false;
            }

            // Verify payer address
            if (usdcTransfer.fromUserAccount !== expectedPayer) {
                console.log('Payer address does not match');
                return false;
            }

            console.log('✅ USDC transfer validation successful');
            return true;

        } catch (error) {
            console.error('Failed to validate USDC transfer:', error.message);
            return false;
        }
    }

    /**
     * Find USDC transfer record
     * @param {Object} transaction - Transaction object
     * @param {string} expectedRecipient - Expected recipient address
     * @param {number} expectedAmount - Expected amount
     * @returns {Object|null} USDC transfer record
     */
    findUSDCTransfer(transaction, expectedRecipient, expectedAmount) {
        if (!transaction.tokenTransfers) {
            return null;
        }

        for (const transfer of transaction.tokenTransfers) {
            // Check if it's a USDC transfer
            if (transfer.mint === 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v') {
                // Check amount (USDC has 6 decimal places)
                const transferAmount = transfer.tokenAmount / Math.pow(10, 6);
                
                if (Math.abs(transferAmount - expectedAmount) < 0.000001) {
                    // Check recipient address
                    if (transfer.toUserAccount === expectedRecipient) {
                        return transfer;
                    }
                }
            }
        }

        return null;
    }

    /**
     * Get batch transaction details
     * @param {string[]} signatures - Array of transaction signatures
     * @returns {Promise<Object[]>} Array of transaction details
     */
    async getBatchTransactions(signatures) {
        try {
            const response = await axios.post(
                `${this.baseURL}/transactions`,
                {
                    transactions: signatures
                },
                this.axiosConfig
            );

            return response.data || [];
        } catch (error) {
            console.error('Failed to get batch transactions:', error.message);
            throw error;
        }
    }

    /**
     * Get account information
     * @param {string} address - Account address
     * @returns {Promise<Object>} Account information
     */
    async getAccountInfo(address) {
        try {
            const response = await axios.post(
                `${this.baseURL}/accounts`,
                {
                    accounts: [address]
                },
                this.axiosConfig
            );

            if (response.data && response.data.length > 0) {
                return response.data[0];
            }
            return null;
        } catch (error) {
            console.error('Failed to get account information:', error.message);
            throw error;
        }
    }

    /**
     * Get RPC connection URL
     * @returns {string} RPC URL
     */
    getRpcUrl() {
        return this.rpcURL;
    }

    /**
     * Test API connection
     * @returns {Promise<boolean>} Connection status
     */
    async testConnection() {
        try {
            const response = await axios.get(
                `${this.baseURL}/health`,
                this.axiosConfig
            );
            return response.status === 200;
        } catch (error) {
            console.error('Helius API connection test failed:', error.message);
            return false;
        }
    }
}

module.exports = HeliusClient;
