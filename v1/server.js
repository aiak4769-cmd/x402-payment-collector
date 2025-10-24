const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const HeliusClient = require('./helius-client');
const DatabaseManager = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
const COLLECTOR_WALLET = process.env.COLLECTOR_WALLET;
const MAX_TOTAL_AMOUNT = 100000; // 100k USDC
const PAYMENT_AMOUNT = 1; // 1 USDC per payment

// Validate required environment variables
if (!HELIUS_API_KEY) {
    console.error('❌ Error: HELIUS_API_KEY environment variable is required');
    process.exit(1);
}

if (!COLLECTOR_WALLET) {
    console.error('❌ Error: COLLECTOR_WALLET environment variable is required');
    process.exit(1);
}

// Initialize services
const heliusClient = new HeliusClient(HELIUS_API_KEY);
const database = new DatabaseManager();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// X402 Protocol - Payment request endpoint
app.get('/api/pay', async (req, res) => {
    try {
        console.log('Received payment request');
        
        // Check if collection limit reached
        const stats = await database.getPaymentStats();
        if (stats.is_complete) {
            return res.status(410).json({
                error: 'Collection completed',
                message: 'Payment collection completed, reached 100k USDC limit'
            });
        }

        // Return 402 status code with payment information
        res.status(402).json({
            payment_required: true,
            amount: PAYMENT_AMOUNT,
            currency: 'USDC',
            recipient: COLLECTOR_WALLET,
            message: 'Please pay 1 USDC to continue',
            payment_url: `/api/verify-payment`,
            instructions: {
                network: 'Solana',
                token: 'USDC',
                amount: PAYMENT_AMOUNT,
                recipient: COLLECTOR_WALLET,
                helius_rpc: heliusClient.getRpcUrl()
            }
        });

    } catch (error) {
        console.error('Payment request error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Verify payment
app.post('/api/verify-payment', async (req, res) => {
    try {
        const { transactionSignature, payerAddress } = req.body;
        
        console.log(`Verifying payment: ${transactionSignature} from ${payerAddress}`);
        
        if (!transactionSignature || !payerAddress) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }

        // Check if collection limit reached
        const stats = await database.getPaymentStats();
        if (stats.is_complete) {
            return res.status(410).json({
                error: 'Collection completed',
                message: 'Payment collection completed'
            });
        }

        // Check for duplicate transaction
        const isDuplicate = await database.isTransactionDuplicate(transactionSignature);
        if (isDuplicate) {
            return res.status(400).json({ error: 'Transaction already exists, please do not resubmit' });
        }

        // Verify transaction using Helius
        const isValid = await heliusClient.validateUSDCTransfer(
            transactionSignature,
            payerAddress,
            COLLECTOR_WALLET,
            PAYMENT_AMOUNT
        );
        
        if (isValid) {
            // Record payment
            const paymentId = await database.recordPayment(
                payerAddress, 
                PAYMENT_AMOUNT, 
                transactionSignature
            );
            
            console.log(`✅ Payment verification successful: ${paymentId}`);
            
            res.json({
                success: true,
                message: 'Payment verification successful',
                payment_id: paymentId,
                transaction_signature: transactionSignature
            });
        } else {
            console.log(`❌ Payment verification failed: ${transactionSignature}`);
            res.status(400).json({ error: 'Payment verification failed, please check transaction signature and amount' });
        }

    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get payment statistics
app.get('/api/stats', async (req, res) => {
    try {
        const stats = await database.getPaymentStats();
        const recentPayments = await database.getRecentPayments(10);
        
        const progressPercentage = (stats.total_collected / MAX_TOTAL_AMOUNT * 100).toFixed(2);

        res.json({
            total_collected: stats.total_collected,
            total_payments: stats.total_payments,
            max_amount: MAX_TOTAL_AMOUNT,
            payment_amount: PAYMENT_AMOUNT,
            is_complete: stats.is_complete,
            progress_percentage: progressPercentage,
            recent_payments: recentPayments,
            helius_status: 'connected'
        });

    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get payment records for specific address
app.get('/api/address/:address', async (req, res) => {
    try {
        const { address } = req.params;
        
        const addressPayments = await database.getAddressPayments(address);

        res.json(addressPayments);

    } catch (error) {
        console.error('Get address records error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Test Helius connection
app.get('/api/test-helius', async (req, res) => {
    try {
        const isConnected = await heliusClient.testConnection();
        
        res.json({
            helius_connected: isConnected,
            api_key: HELIUS_API_KEY ? 'configured' : 'missing',
            collector_wallet: COLLECTOR_WALLET ? 'configured' : 'missing'
        });

    } catch (error) {
        console.error('Test Helius connection error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 X402 Payment Collector started successfully!`);
    console.log(`📡 Port: ${PORT}`);
    console.log(`💰 Collector wallet: ${COLLECTOR_WALLET}`);
    console.log(`💵 Payment amount: ${PAYMENT_AMOUNT} USDC`);
    console.log(`🎯 Collection limit: ${MAX_TOTAL_AMOUNT} USDC`);
    console.log(`🔗 Helius API: ${HELIUS_API_KEY ? 'configured' : 'not configured'}`);
    
    // Test Helius connection
    try {
        const isConnected = await heliusClient.testConnection();
        console.log(`🌐 Helius connection status: ${isConnected ? '✅ Connected' : '❌ Connection failed'}`);
    } catch (error) {
        console.log(`🌐 Helius connection status: ❌ Connection failed - ${error.message}`);
    }
    
    // Show initial statistics
    try {
        const stats = await database.getPaymentStats();
        console.log(`📊 Current stats: ${stats.total_collected} USDC (${stats.total_payments} payments)`);
    } catch (error) {
        console.log(`📊 Database connection: ❌ Connection failed - ${error.message}`);
    }
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down server...');
    try {
        await database.close();
        console.log('Database connection closed');
    } catch (error) {
        console.error('Database close error:', error);
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Received termination signal, shutting down server...');
    try {
        await database.close();
        console.log('Database connection closed');
    } catch (error) {
        console.error('Database close error:', error);
    }
    process.exit(0);
});
