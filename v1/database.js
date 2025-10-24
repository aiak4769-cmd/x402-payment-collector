const { Pool } = require('pg');

class DatabaseManager {
    constructor() {
        // Railway will automatically provide DATABASE_URL environment variable
        this.pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: {
                rejectUnauthorized: false
            },
            max: 20, // Maximum connections
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });

        this.initializeTables();
    }

    /**
     * Initialize database tables
     */
    async initializeTables() {
        const client = await this.pool.connect();
        try {
            // Create payments table
            await client.query(`
                CREATE TABLE IF NOT EXISTS payments (
                    id SERIAL PRIMARY KEY,
                    payer_address VARCHAR(44) NOT NULL,
                    amount DECIMAL(18,6) NOT NULL,
                    transaction_signature VARCHAR(88) UNIQUE NOT NULL,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    status VARCHAR(20) DEFAULT 'completed',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Create payment stats table
            await client.query(`
                CREATE TABLE IF NOT EXISTS payment_stats (
                    id INTEGER PRIMARY KEY DEFAULT 1,
                    total_collected DECIMAL(18,6) DEFAULT 0,
                    total_payments INTEGER DEFAULT 0,
                    is_active BOOLEAN DEFAULT true,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Insert initial stats record
            await client.query(`
                INSERT INTO payment_stats (id) 
                VALUES (1) 
                ON CONFLICT (id) DO NOTHING
            `);

            // Create indexes for better query performance
            await client.query(`
                CREATE INDEX IF NOT EXISTS idx_payments_payer_address 
                ON payments(payer_address)
            `);

            await client.query(`
                CREATE INDEX IF NOT EXISTS idx_payments_timestamp 
                ON payments(timestamp)
            `);

            await client.query(`
                CREATE INDEX IF NOT EXISTS idx_payments_signature 
                ON payments(transaction_signature)
            `);

            console.log('✅ Database tables initialized successfully');

        } catch (error) {
            console.error('Database initialization failed:', error);
        } finally {
            client.release();
        }
    }

    /**
     * Get payment statistics
     * @returns {Promise<Object>} Statistics
     */
    async getPaymentStats() {
        const client = await this.pool.connect();
        try {
            const result = await client.query(`
                SELECT 
                    total_collected,
                    total_payments,
                    is_active
                FROM payment_stats 
                WHERE id = 1
            `);

            if (result.rows.length === 0) {
                return {
                    total_collected: 0,
                    total_payments: 0,
                    is_complete: false
                };
            }

            const stats = result.rows[0];
            return {
                total_collected: parseFloat(stats.total_collected) || 0,
                total_payments: stats.total_payments || 0,
                is_complete: !stats.is_active || parseFloat(stats.total_collected) >= 100000
            };

        } catch (error) {
            console.error('Failed to get payment statistics:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Record payment
     * @param {string} payerAddress - Payer address
     * @param {number} amount - Payment amount
     * @param {string} txSignature - Transaction signature
     * @returns {Promise<number>} Payment record ID
     */
    async recordPayment(payerAddress, amount, txSignature) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');

            // Insert payment record
            const paymentResult = await client.query(`
                INSERT INTO payments (payer_address, amount, transaction_signature, status)
                VALUES ($1, $2, $3, 'completed')
                RETURNING id
            `, [payerAddress, amount, txSignature]);

            const paymentId = paymentResult.rows[0].id;

            // Update statistics
            await client.query(`
                UPDATE payment_stats 
                SET 
                    total_collected = total_collected + $1,
                    total_payments = total_payments + 1,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = 1
            `, [amount]);

            // Check if collection limit reached
            const statsResult = await client.query(`
                SELECT total_collected FROM payment_stats WHERE id = 1
            `);
            
            const totalCollected = parseFloat(statsResult.rows[0].total_collected);
            if (totalCollected >= 100000) {
                await client.query(`
                    UPDATE payment_stats 
                    SET is_active = false 
                    WHERE id = 1
                `);
                console.log('🎉 Payment collection completed, reached 100k USDC limit!');
            }

            await client.query('COMMIT');
            return paymentId;

        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Failed to record payment:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Check if transaction is duplicate
     * @param {string} txSignature - Transaction signature
     * @returns {Promise<boolean>} Is duplicate
     */
    async isTransactionDuplicate(txSignature) {
        const client = await this.pool.connect();
        try {
            const result = await client.query(`
                SELECT id FROM payments 
                WHERE transaction_signature = $1
            `, [txSignature]);

            return result.rows.length > 0;

        } catch (error) {
            console.error('Failed to check transaction duplicate:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get recent payment records
     * @param {number} limit - Record limit
     * @returns {Promise<Array>} Recent payment records
     */
    async getRecentPayments(limit = 10) {
        const client = await this.pool.connect();
        try {
            const result = await client.query(`
                SELECT 
                    payer_address,
                    amount,
                    timestamp,
                    transaction_signature
                FROM payments 
                WHERE status = 'completed'
                ORDER BY timestamp DESC 
                LIMIT $1
            `, [limit]);

            return result.rows.map(row => ({
                payer_address: row.payer_address,
                amount: parseFloat(row.amount),
                timestamp: row.timestamp,
                transaction_signature: row.transaction_signature
            }));

        } catch (error) {
            console.error('Failed to get recent payment records:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get payment records for specific address
     * @param {string} address - Address
     * @returns {Promise<Object>} Address payment information
     */
    async getAddressPayments(address) {
        const client = await this.pool.connect();
        try {
            const result = await client.query(`
                SELECT 
                    amount,
                    timestamp,
                    transaction_signature
                FROM payments 
                WHERE payer_address = $1 AND status = 'completed'
                ORDER BY timestamp DESC
            `, [address]);

            const payments = result.rows.map(row => ({
                amount: parseFloat(row.amount),
                timestamp: row.timestamp,
                transaction_signature: row.transaction_signature
            }));

            const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);

            return {
                address: address,
                total_paid: totalPaid,
                payment_count: payments.length,
                payments: payments
            };

        } catch (error) {
            console.error('Failed to get address payment records:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Close database connection pool
     */
    async close() {
        await this.pool.end();
    }
}

module.exports = DatabaseManager;
