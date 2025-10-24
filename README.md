# X402 收款系统

基于 X402 协议的 Solana 链上收款系统，支持在 x402scan 上进行收款。

## 功能特性

- 🚀 **X402 协议集成**：基于 HTTP 402 状态码的支付协议
- 💰 **智能收款**：每次固定收取 1 USDC
- 📊 **自动停止**：达到 10 万 USDC 后自动停止收款
- 📝 **记录追踪**：记录每个地址的付款金额和次数
- 🌐 **Web 界面**：实时显示收款状态和统计信息
- 🔒 **安全验证**：通过 Helius API 验证交易签名

## 技术栈

- **后端**：Node.js + Express
- **数据库**：PostgreSQL (Railway)
- **区块链**：Solana + Helius API
- **托管**：Railway
- **协议**：X402

## 快速开始

详细的使用说明和部署指南请查看 [v1/README.md](v1/README.md)

## 项目结构

```
x402/
└── v1/
    ├── server.js              # 主服务器文件
    ├── helius-client.js       # Helius API 客户端
    ├── database.js            # 数据库管理器
    ├── package.json           # 依赖配置
    ├── railway.json           # Railway 配置
    ├── env.example            # 环境变量模板
    ├── public/
    │   └── index.html         # Web 界面
    └── README.md              # 详细文档
```

## 部署

本项目使用 Railway 进行部署，支持一键部署。详细步骤请参考 [v1/README.md](v1/README.md)

## 环境变量

```env
HELIUS_API_KEY=your_helius_api_key_here
COLLECTOR_WALLET=your_solana_wallet_address_here
NODE_ENV=production
```

## 许可证

MIT License

