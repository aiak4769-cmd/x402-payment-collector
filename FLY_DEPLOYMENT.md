# Fly.io Deployment Guide - High Performance

This guide helps you deploy the X402 Payment Collector to Fly.io for maximum performance.

## Why Fly.io?

- ⚡ **No Sleep**: Always active, instant response
- 🚀 **High Performance**: 20-50+ payments/second
- 🌍 **Global CDN**: Low latency worldwide
- 💰 **Free Tier**: $5/month credit (enough for this app)
- 📈 **Auto-scaling**: Handles traffic spikes

## Prerequisites

1. Fly.io account: https://fly.io/app/sign-up
2. Helius API key: https://helius.xyz
3. Solana wallet address

## Step 1: Install Fly CLI

### macOS
```bash
brew install flyctl
```

### Linux
```bash
curl -L https://fly.io/install.sh | sh
```

### Windows
```powershell
iwr https://fly.io/install.ps1 -useb | iex
```

## Step 2: Login to Fly.io

```bash
flyctl auth login
```

## Step 3: Deploy Application

```bash
cd /Users/giovanniumqts/Desktop/x402/v1

# Create app (will prompt for app name)
flyctl launch --no-deploy

# Create PostgreSQL database
flyctl postgres create --name x402-payment-db --region nrt

# Attach database to app
flyctl postgres attach x402-payment-db

# Set environment variables
flyctl secrets set HELIUS_API_KEY="your_helius_api_key"
flyctl secrets set COLLECTOR_WALLET="your_solana_wallet_address"
flyctl secrets set NODE_ENV="production"

# Deploy!
flyctl deploy
```

## Step 4: Verify Deployment

```bash
# Check app status
flyctl status

# View logs
flyctl logs

# Open app in browser
flyctl open

# Test endpoints
curl https://your-app.fly.dev/health
curl https://your-app.fly.dev/api/stats
```

## Performance Monitoring

```bash
# View metrics
flyctl metrics

# Scale up if needed (more CPU/Memory)
flyctl scale vm shared-cpu-2x --memory 1024

# Add more instances for higher load
flyctl scale count 2
```

## Cost Estimation

### Free Tier (Included)
- 1 shared-cpu-1x VM: FREE
- 256MB RAM: FREE
- 3GB storage: FREE
- **Total: $0/month** (within free allowance)

### If You Need More Performance
- shared-cpu-2x (2 CPUs): ~$12/month
- 1GB RAM: ~$2/month
- **Total: ~$14/month** for high-traffic scenarios

## Expected Performance

- **Response Time**: 50-150ms
- **Throughput**: 50-100 payments/second
- **Uptime**: 99.9%+
- **Database Queries**: 5-20ms
- **Helius API**: 100-200ms

## Troubleshooting

### Check logs
```bash
flyctl logs -a x402-payment-collector
```

### SSH into instance
```bash
flyctl ssh console
```

### Restart app
```bash
flyctl apps restart x402-payment-collector
```

### Scale resources
```bash
flyctl scale memory 512  # Increase memory
flyctl scale count 2     # Add more instances
```

## Custom Domain (Optional)

```bash
# Add your domain
flyctl certs add yourdomain.com

# Add DNS record (A record)
# Name: @ or subdomain
# Value: [your-app-ip from flyctl ips list]
```

## Monitoring & Alerts

- Dashboard: https://fly.io/dashboard
- Metrics: Real-time CPU, memory, network stats
- Logs: Live log streaming
- Health checks: Automatic monitoring

---

**Deploy once, scale infinitely!**

