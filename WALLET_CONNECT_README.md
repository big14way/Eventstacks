# Event Ticketing - WalletConnect Integration Guide

## 🚀 Live Application

**Vercel Deployment:** [https://frontend-64nqikduw-big14ways-projects.vercel.app](https://frontend-64nqikduw-big14ways-projects.vercel.app)

## 🔗 WalletConnect v2 Integration

This Event Ticketing platform now features full **WalletConnect v2** integration, enabling seamless connections with both browser extensions and mobile wallets!

### Supported Connection Methods

- 🖥️ **Browser Extensions:** Direct connection via Leather or Xverse
- 📱 **Mobile Wallets:** WalletConnect QR code scanning for any Stacks-compatible mobile wallet
- 🔐 **Secure Protocol:** End-to-end encrypted connections via WalletConnect

## 🚀 Getting Started with the Frontend

### Prerequisites

- Node.js 18+
- npm or yarn
- A Stacks wallet (Browser extension or mobile wallet)

### Installation

1. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment:**
   Create `frontend/.env.development`:
   ```env
   # Stacks Network Configuration
   VITE_STACKS_NETWORK=testnet
   VITE_STACKS_API_URL=https://api.testnet.hiro.so

   # Contract Configuration
   VITE_CONTRACT_ADDRESS=ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM
   VITE_CONTRACT_NAME=event

   # WalletConnect Configuration
   VITE_WALLETCONNECT_PROJECT_ID=1eebe528ca0ce94a99ceaa2e915058d7

   # App Configuration
   VITE_APP_NAME=Event Ticketing
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:5173`

### Connecting Your Wallet

#### Desktop (Browser Extension)
1. Click "Connect Wallet" button
2. Select your browser extension (Leather or Xverse)
3. Approve the connection in your wallet

#### Mobile (WalletConnect)
1. Click "Connect Wallet" button
2. Scan the QR code with your Stacks mobile wallet
3. Approve the connection on your mobile device

## 🎯 Features

### For Event Organizers

**Create Events**
- Navigate to "Create Event" tab
- Enter total tickets available
- Set ticket price in STX
- Submit and confirm transaction
- Receive unique Event ID

### For Ticket Buyers

**Purchase Tickets**
- Go to "Browse Events" tab
- Enter the Event ID
- Confirm purchase (ensure you have enough STX)
- Receive your Ticket ID

### For Ticket Holders

**Transfer Tickets**
- Access "My Tickets" tab
- Enter your Ticket ID
- Provide recipient's Stacks address (ST...)
- Confirm transfer transaction

## 🏗️ Frontend Architecture

### Tech Stack
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Wallet Integration:** 
  - @stacks/connect ^8.2.0
  - @walletconnect/universal-provider ^2.23.0
- **Blockchain:** @stacks/transactions ^7.2.0

### Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Navigation and wallet connection
│   │   ├── CreateEvent.jsx     # Event creation form
│   │   ├── EventList.jsx       # Browse and buy tickets
│   │   └── MyTickets.jsx       # Transfer tickets
│   ├── config/
│   │   └── walletconnect.js    # WalletConnect configuration
│   ├── hooks/
│   │   └── useWallet.js        # Wallet connection hook
│   ├── App.jsx                 # Main app component
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── public/
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🔐 Security Features

- **End-to-end Encryption:** All WalletConnect sessions are encrypted
- **No Private Keys Stored:** Keys remain in your wallet
- **Transaction Signing:** All blockchain interactions require wallet approval
- **Testnet Environment:** Safe testing without real assets

## 📝 Contract Integration

The frontend interacts with the following smart contract functions:

1. **create-event(total-tickets, price)**
   - Creates new event
   - Returns event ID

2. **buy-ticket(event-id)**
   - Purchases ticket for specified event
   - Transfers STX to organizer
   - Returns ticket ID

3. **transfer-ticket(ticket-id, new-owner)**
   - Transfers ticket to new owner
   - Only ticket owner can call

4. **refund-ticket(ticket-id)**
   - Refunds ticket (organizer only)
   - Returns STX to ticket holder

## 🛠️ Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_STACKS_NETWORK` | Stacks network (testnet/mainnet) | testnet |
| `VITE_CONTRACT_ADDRESS` | Deployed contract address | Required |
| `VITE_CONTRACT_NAME` | Contract name | event |
| `VITE_WALLETCONNECT_PROJECT_ID` | WalletConnect Project ID | Provided |

## 🌐 WalletConnect Project ID

The application uses WalletConnect Project ID: `1eebe528ca0ce94a99ceaa2e915058d7`

For production deployments, obtain your own Project ID at [WalletConnect Cloud](https://cloud.walletconnect.com/).

## 📱 Mobile Wallet Support

This application supports any Stacks-compatible mobile wallet that implements WalletConnect v2, including:
- Xverse Mobile
- Any custom Stacks wallet with WalletConnect support

## 🎨 User Interface

### Key Components

**Landing Page**
- Feature showcase
- Connection prompt
- WalletConnect information

**Navigation**
- Browse Events
- Create Event
- My Tickets
- Wallet status

**Transaction Feedback**
- Success/error messages
- Transaction IDs
- Real-time status updates

## 📚 Additional Resources

- [Stacks Documentation](https://docs.stacks.co/)
- [WalletConnect Documentation](https://docs.walletconnect.com/)
- [Clarity Language Reference](https://docs.stacks.co/clarity/language-overview)
- [Main README](./README.md) - Complete contract documentation

## 🤝 Contributing

The frontend is built with modern React patterns and is open for contributions. Key areas for enhancement:
- Event listing from blockchain
- Ticket display with metadata
- Enhanced UI/UX
- Mobile responsiveness improvements

## 📄 License

MIT License - See main [README](./README.md) for details
