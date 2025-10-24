# X402 Payment Collector V1

A high-performance Solana-based payment collection system using X402 protocol, Railway hosting, and Helius API integration.

## 🚀 Features

- **X402 Protocol Integration**: HTTP 402 status code based payment protocol
- **Smart Collection Control**: Fixed 1 USDC per payment, auto-stop at 100k USDC
- **Complete Record System**: Track payment amounts, counts, and timestamps per address
- **Secure Transaction Verification**: Verify transaction signatures, amounts, and addresses
- **Real-time Monitoring**: Beautiful web interface showing collection progress and statistics
- **High Performance**: 20-50 payments per second using Helius API

## 📊 Performance

- **Throughput**: 20-50 payments/second
- **Response Time**: 200-500ms
- **Database Queries**: 10-50ms
- **Helius API**: 100-300ms
- **Cost**: $0/month (free tier)

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Railway)
- **Blockchain**: Solana + Helius API
- **Hosting**: Railway
- **Protocol**: X402

## 🚀 Quick Start

### Prerequisites

1. **Railway Account**: https://railway.app
2. **Helius Account**: https://helius.xyz
3. **GitHub Account**: For code hosting
4. **Solana Wallet**: For receiving USDC

### 1. Get API Keys

#### Helius API Key
1. Register at https://helius.xyz
2. Create new project
3. Select "Mainnet" network
4. Copy API key

#### Collector Wallet Address
- Your Solana wallet address for receiving USDC

### 2. Deploy to Railway

1. **Create Railway Project**
   ```bash
   # Push code to GitHub repository
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Railway**
   - Login to Railway
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Click "Deploy Now"

3. **Add PostgreSQL Database**
   - In Railway project, click "New"
   - Select "Database" → "PostgreSQL"
   - Wait for database creation

4. **Configure Environment Variables**
   ```env
   HELIUS_API_KEY=your_helius_api_key_here
   COLLECTOR_WALLET=your_solana_wallet_address_here
   NODE_ENV=production
   ```

### 3. Test Deployment

```bash
# Health check
curl https://your-app.railway.app/health

# Test Helius connection
curl https://your-app.railway.app/api/test-helius

# Get statistics
curl https://your-app.railway.app/api/stats

# Payment request
curl https://your-app.railway.app/api/pay
```

## 📁 Project Structure

```
v1/
├── server.js              # Main server file
├── helius-client.js       # Helius API client
├── database.js            # Database manager
├── package.json           # Dependencies
├── railway.json           # Railway configuration
├── env.example            # Environment variables template
├── test.js                # Test suite
├── public/
│   └── index.html         # Web interface
└── README.md              # This file
```

## 🔧 API Endpoints

### Payment Request
```http
GET /api/pay
```
Returns 402 status code with payment information.

### Payment Verification
```http
POST /api/verify-payment
Content-Type: application/json

{
  "transactionSignature": "transaction_signature",
  "payerAddress": "payer_address"
}
```

### Get Statistics
```http
GET /api/stats
```

### Get Address Records
```http
GET /api/address/{address}
```

### Test Helius Connection
```http
GET /api/test-helius
```

### Health Check
```http
GET /health
```

## 🗄️ Database Schema

### payments table
- `id`: Primary key
- `payer_address`: Payer address
- `amount`: Payment amount
- `transaction_signature`: Transaction signature
- `timestamp`: Payment timestamp
- `status`: Payment status

### payment_stats table
- `total_collected`: Total collected amount
- `total_payments`: Total payment count
- `is_active`: Collection active status

## 🔒 Security Features

- Transaction signature verification
- Duplicate payment prevention
- Amount validation
- Address verification
- Automatic collection limit enforcement

## 📈 Monitoring

- Real-time statistics dashboard
- Payment progress tracking
- Recent payment history
- Helius API connection status
- Database health monitoring

## 🚨 Troubleshooting

### Common Issues

1. **Deployment Failed**
   - Check environment variables
   - Verify all files uploaded
   - Check Railway deployment logs

2. **Database Connection Failed**
   - Ensure PostgreSQL service started
   - Check DATABASE_URL environment variable
   - Review database connection logs

3. **Helius API Errors**
   - Verify API key correctness
   - Check network connectivity
   - Confirm API quota not exceeded

4. **Application Won't Start**
   - Check port configuration
   - Ensure all dependencies installed
   - Review startup logs

## 💰 Cost Analysis

### Free Tier Usage
- **Railway**: $0/month (500 hours)
- **Helius**: $0/month (free quota)
- **Total**: $0/month

### Upgrade Options
- **Railway Pro**: $5/month (unlimited time)
- **Helius Paid**: $99/month (higher quota)
- **Total**: $104/month

## 🎯 Performance Optimization

### RPC Optimization
- Multiple RPC endpoints
- Request caching
- Batch processing

### Database Optimization
- Connection pooling
- Async writes
- Index optimization

### Architecture Optimization
- Message queues
- Async processing
- Load balancing

## 📝 License

MIT License

## 🤝 Support

For issues and questions:
1. Check troubleshooting section
2. Review Railway logs
3. Test Helius API connection
4. Contact support team

---

**Deploy and start collecting payments at 20-50 payments per second!**
