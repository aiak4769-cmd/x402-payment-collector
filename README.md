# X402 Payment Collector

A Solana-based payment collection system using X402 protocol, designed for seamless integration with x402scan.

## Features

- 🚀 **X402 Protocol Integration**: HTTP 402 status code based payment protocol
- 💰 **Smart Collection**: Fixed 1 USDC per payment
- 📊 **Auto-Stop Mechanism**: Automatically stops at 100k USDC
- 📝 **Transaction Tracking**: Records payment amounts, counts, and timestamps per address
- 🌐 **Web Interface**: Real-time payment progress and statistics dashboard
- 🔒 **Secure Verification**: Transaction validation via Helius API

## Tech Stack

- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Railway)
- **Blockchain**: Solana + Helius API
- **Hosting**: Railway
- **Protocol**: X402

## Quick Start

For detailed usage instructions and deployment guide, see [v1/README.md](v1/README.md)

## Project Structure

```
x402/
└── v1/
    ├── server.js              # Main server file
    ├── helius-client.js       # Helius API client
    ├── database.js            # Database manager
    ├── package.json           # Dependencies configuration
    ├── railway.json           # Railway deployment config
    ├── env.example            # Environment variables template
    ├── public/
    │   └── index.html         # Web interface
    └── README.md              # Detailed documentation
```

## Deployment

This project is designed for Railway deployment with one-click setup. See [v1/README.md](v1/README.md) for detailed steps.

## Environment Variables

```env
HELIUS_API_KEY=your_helius_api_key_here
COLLECTOR_WALLET=your_solana_wallet_address_here
NODE_ENV=production
```

## License

MIT License

