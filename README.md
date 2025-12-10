# Event Ticketing Smart Contract - Clarity 4 Enhanced ⚡

A decentralized event management and ticketing system built on the Stacks blockchain using **Clarity 4** smart contracts. This project provides a transparent, secure, and tamper-proof solution for creating events, selling tickets, and managing ticket ownership on-chain.

## 🔗 Deployed Contract (Testnet)

**Contract Address:** `ST1NA1KECSN6QSZQM652X5AEDKBR6RMEJ0JGCX99Q.event-v4`

**Transaction ID:** `b75cd446424fd9cc62cfa72acb46eaac27e00b282d1d28b8788430086853ae48`

**Clarity Version:** 4 (Epoch 3.3)

**Explorer:** https://explorer.hiro.so/txid/b75cd446424fd9cc62cfa72acb46eaac27e00b282d1d28b8788430086853ae48?chain=testnet

## ✨ New Clarity 4 Features Used

This contract leverages the following **NEW Clarity 4 functions**:

1. **`contract-hash?`** - Get contract hash for integrity verification
   - Function: `get-contract-hash()` - Returns the contract's hash
   - Function: `verify-contract-integrity()` - Verifies contract integrity

2. **`to-ascii?`** - Convert uint to ASCII string representation
   - Function: `get-event-id-string(event-id)` - Converts event ID to ASCII
   - Function: `get-ticket-id-string(ticket-id)` - Converts ticket ID to ASCII

3. **`stacks-block-height`** - Access current block height for time-based logic
   - Used throughout for block-height based event scheduling and validation

## 🎯 What This Project Does

Event Ticketing is a blockchain-based ticketing platform that eliminates intermediaries and provides complete transparency in event management. It solves several real-world problems in the traditional ticketing industry:

### Problem Statement
- **Ticket Fraud**: Counterfeit tickets are a major issue in traditional ticketing
- **Price Transparency**: Hidden fees and scalping make pricing unpredictable
- **Ownership Verification**: Difficult to prove legitimate ticket ownership
- **Refund Disputes**: Centralized control leads to unfair refund policies
- **Secondary Market**: Lack of control over ticket resales

### Solution
This smart contract provides:
- **Immutable Records**: All tickets are recorded on the blockchain, preventing fraud
- **Direct Transactions**: Buyers pay organizers directly in STX, eliminating middlemen
- **Transparent Pricing**: All prices and fees are visible on-chain
- **Verifiable Ownership**: Ticket ownership is cryptographically proven
- **Controlled Transfers**: Ticket holders can freely transfer tickets with full transparency
- **Fair Refunds**: Organizers can issue refunds with automated payment processing

## 🚀 Features

### Core Functionality

1. **Event Creation**
   - Event organizers can create events with customizable ticket quantities and pricing
   - Each event receives a unique ID tracked on-chain
   - Automatic tracking of tickets remaining

2. **Ticket Purchase**
   - Users purchase tickets with STX tokens
   - Payment automatically transferred to event organizer
   - Each ticket receives a unique ID and is assigned to the buyer
   - Real-time updates of ticket availability

3. **Ticket Transfer**
   - Ticket owners can transfer tickets to other users
   - Ownership changes are recorded on-chain
   - Enables legitimate secondary market transactions

4. **Ticket Refund**
   - Event organizers can issue refunds to ticket holders
   - Automatic STX transfer back to ticket owner
   - Ticket is deleted and availability updated

## 🏗️ Smart Contract Architecture

### Data Structures

#### Events Map
```clarity
{event-id: uint} -> {
  organizer: principal,
  total-tickets: uint,
  price: uint,
  tickets-remaining: uint
}
```

#### Tickets Map
```clarity
{ticket-id: uint} -> {
  event-id: uint,
  owner: principal
}
```

#### Counters
- `event-counter`: Tracks total number of events created
- `ticket-counter`: Tracks total number of tickets issued

### Public Functions

#### `create-event`
```clarity
(define-public (create-event (total-tickets uint) (price uint)))
```
Creates a new event with specified ticket quantity and price. Returns the unique event ID.

**Parameters:**
- `total-tickets`: Number of tickets available (must be > 0)
- `price`: Ticket price in microSTX (must be > 0)

**Returns:** `(ok event-id)` on success

**Error Codes:**
- `u8`: Invalid total tickets (must be greater than zero)
- `u9`: Invalid price (must be greater than zero)

---

#### `buy-ticket`
```clarity
(define-public (buy-ticket (event-id uint)))
```
Purchases a ticket for the specified event. Transfers payment to organizer and assigns ticket to buyer.

**Parameters:**
- `event-id`: ID of the event to purchase ticket for

**Returns:** `(ok ticket-id)` on success

**Error Codes:**
- `u10`: Event not found
- `u0`: Event data could not be retrieved
- `u1`: No tickets remaining
- `u2`: Insufficient balance to purchase ticket

---

#### `transfer-ticket`
```clarity
(define-public (transfer-ticket (ticket-id uint) (new-owner principal)))
```
Transfers ticket ownership to another user. Only the current owner can transfer.

**Parameters:**
- `ticket-id`: ID of the ticket to transfer
- `new-owner`: Principal address of the new ticket owner

**Returns:** `(ok true)` on success

**Error Codes:**
- `u12`: Invalid ticket ID
- `u3`: Ticket data could not be retrieved
- `u4`: Sender does not own the ticket

---

#### `refund-ticket`
```clarity
(define-public (refund-ticket (ticket-id uint)))
```
Issues a refund for a ticket. Only the event organizer can issue refunds.

**Parameters:**
- `ticket-id`: ID of the ticket to refund

**Returns:** `(ok true)` on success

**Error Codes:**
- `u13`: Invalid ticket ID
- `u5`: Ticket data could not be retrieved
- `u6`: Event data could not be retrieved
- `u7`: Only the event organizer can issue refunds

## 📋 Prerequisites

Before working with this project, ensure you have:

- [Clarinet](https://github.com/hirosystems/clarinet) installed
- Basic understanding of Clarity programming language
- Basic understanding of Stacks blockchain
- A code editor (VS Code recommended)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Event-Ticketing
```

### 2. Verify Contract Validity

Run Clarinet check to ensure the contract is valid:

```bash
clarinet check
```

You should see:
```
✔ 1 contract checked
```

### 3. Run Tests (Optional)

If you want to run tests:

```bash
npm install
npm test
```

## 💡 Usage Examples

### Creating an Event

```clarity
;; Create an event with 100 tickets at 1000000 microSTX (1 STX) each
(contract-call? .event create-event u100 u1000000)
;; Returns: (ok u0) - Event ID 0 created
```

### Buying a Ticket

```clarity
;; Buy a ticket for event ID 0
(contract-call? .event buy-ticket u0)
;; Returns: (ok u0) - Ticket ID 0 purchased
```

### Transferring a Ticket

```clarity
;; Transfer ticket ID 0 to another user
(contract-call? .event transfer-ticket u0 'ST1SJ3DTE5DN7X54YDH5D64R3BCB6A2AG2ZQ8YPD5)
;; Returns: (ok true)
```

### Issuing a Refund

```clarity
;; Organizer refunds ticket ID 0
(contract-call? .event refund-ticket u0)
;; Returns: (ok true)
```

## 🎨 Future Enhancements

This contract is designed to be extensible. Here are some potential additions:

### Short-term Enhancements
- [ ] Add event metadata (name, description, date, venue location)
- [ ] Implement event start/end dates with time-based validation
- [ ] Add event cancellation functionality with bulk refunds
- [ ] Implement maximum tickets per buyer limit
- [ ] Add event visibility settings (public/private)

### Medium-term Enhancements
- [ ] Multiple ticket types (VIP, General Admission, Early Bird)
- [ ] Dynamic pricing based on demand
- [ ] Discount codes and promotional pricing
- [ ] Waitlist functionality for sold-out events
- [ ] Event check-in verification system
- [ ] Ticket QR code generation for verification

### Long-term Enhancements
- [ ] Secondary marketplace with royalty fees to organizers
- [ ] Multi-organizer events with revenue splitting
- [ ] NFT tickets with collectible artwork
- [ ] Reputation system for organizers and attendees
- [ ] Integration with real-world venue systems
- [ ] DAO governance for platform decisions

## 🔒 Security Considerations

- All ticket purchases require sufficient STX balance
- Only ticket owners can transfer their tickets
- Only event organizers can issue refunds
- Event and ticket IDs are sequential and immutable
- All transactions are recorded on-chain for transparency

## 📚 Learning Resources

- [Stacks Documentation](https://docs.stacks.co/)
- [Clarity Language Reference](https://docs.stacks.co/clarity/overview)
- [Clarinet Documentation](https://docs.hiro.so/clarinet/overview)
- [Stacks Discord Community](https://discord.gg/stacks)

## 🤝 Contributing

Contributions are welcome! This project is designed to be a foundation for more complex ticketing solutions.

If you'd like to contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Error Code Reference

| Code | Description |
|------|-------------|
| u0 | Event data could not be retrieved |
| u1 | No tickets remaining for event |
| u2 | Insufficient balance to purchase ticket |
| u3 | Ticket data could not be retrieved |
| u4 | Sender does not own the ticket |
| u5 | Ticket data could not be retrieved (refund) |
| u6 | Event data could not be retrieved (refund) |
| u7 | Only event organizer can issue refunds |
| u8 | Invalid total tickets (must be > 0) |
| u9 | Invalid price (must be > 0) |
| u10 | Event not found |
| u12 | Invalid ticket ID |
| u13 | Invalid ticket ID (refund) |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**

- GitHub: [@big14way](https://github.com/big14way)

## 🙏 Acknowledgments

- Built during Stacks blockchain learning journey
- Inspired by the need for transparent, decentralized ticketing solutions
- Thanks to the Stacks and Clarity community for resources and support

---

**Note**: This contract has not been deployed yet and is ready for further development and testing. It passes `clarinet check` and is ready to be used as a foundation for more advanced ticketing features.
