# Event Ticketing - Live Deployment

## 🚀 Live Application

**Vercel Deployment:** [https://frontend-64nqikduw-big14ways-projects.vercel.app](https://frontend-64nqikduw-big14ways-projects.vercel.app)

## 🎫 Features

A decentralized event ticketing platform on Stacks blockchain with:
- **Create Events:** Organizers can create events with ticket quantity and pricing
- **Buy Tickets:** Users purchase tickets with STX tokens
- **Transfer Tickets:** Owners can transfer tickets to others
- **WalletConnect v2:** Browser and mobile wallet support

## 🔗 WalletConnect Integration

- **Project ID:** 1eebe528ca0ce94a99ceaa2e915058d7
- **Browser Support:** Leather & Xverse extensions
- **Mobile Support:** QR code scanning for any Stacks wallet

## 📱 How to Use

1. **Visit:** [https://frontend-64nqikduw-big14ways-projects.vercel.app](https://frontend-64nqikduw-big14ways-projects.vercel.app)
2. **Connect:** Click "Connect Wallet" (browser extension or QR code for mobile)
3. **Create Event:** Set ticket quantity and price
4. **Buy Tickets:** Enter event ID and purchase
5. **Transfer:** Send tickets to other users

## 🔐 Smart Contract

**Testnet Contract:** `ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.event`

## 🛠️ Tech Stack

- **Frontend:** React 18 + Vite
- **Styling:** TailwindCSS
- **Wallet Integration:** Stacks Connect + WalletConnect v2
- **Blockchain:** Stacks Testnet
- **Deployment:** Vercel

## 🌐 Environment Variables

```
VITE_STACKS_NETWORK=testnet
VITE_STACKS_API_URL=https://api.testnet.hiro.so
VITE_CONTRACT_ADDRESS=ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM
VITE_CONTRACT_NAME=event
VITE_WALLETCONNECT_PROJECT_ID=1eebe528ca0ce94a99ceaa2e915058d7
```

## ✅ Key Features

- ✅ Event creation with customizable parameters
- ✅ Secure ticket purchasing with STX
- ✅ Ticket transfer functionality
- ✅ WalletConnect v2 for mobile wallets
- ✅ Responsive modern UI
- ✅ Real-time transaction feedback

## 📚 Documentation

See [WALLET_CONNECT_README.md](./WALLET_CONNECT_README.md) for detailed WalletConnect integration guide.
