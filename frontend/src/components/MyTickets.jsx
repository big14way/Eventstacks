import { useState } from 'react';
import { openContractCall } from '@stacks/connect';
import { uintCV, standardPrincipalCV } from '@stacks/transactions';
import { CONTRACT_ADDRESS, CONTRACT_NAME, getNetwork } from '../config/walletconnect';
import { useWallet } from '../hooks/useWallet';

export function MyTickets() {
  const { userAddress } = useWallet();
  const [ticketId, setTicketId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleTransferTicket = async (e) => {
    e.preventDefault();
    if (!userAddress) {
      setMessage('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await openContractCall({
        network: getNetwork(),
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: 'transfer-ticket',
        functionArgs: [uintCV(parseInt(ticketId)), standardPrincipalCV(recipient)],
        onFinish: (data) => {
          setMessage(`Ticket transferred successfully! Transaction: ${data.txId}`);
          setTicketId('');
          setRecipient('');
        },
        onCancel: () => {
          setMessage('Transaction cancelled');
        },
      });
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-900 rounded-xl p-8 border border-slate-800">
        <h2 className="text-2xl font-bold mb-6">Transfer Ticket</h2>
        <form onSubmit={handleTransferTicket} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Ticket ID
            </label>
            <input
              type="number"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="Enter ticket ID"
              required
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="ST1..."
              required
            />
            <p className="mt-2 text-sm text-slate-400">
              Enter the Stacks address of the person you want to transfer to
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !userAddress}
            className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Transferring...' : 'Transfer Ticket'}
          </button>
        </form>

        {message && (
          <div className={`mt-4 p-4 rounded-lg ${
            message.includes('Error') || message.includes('cancelled')
              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
              : 'bg-green-500/10 text-green-400 border border-green-500/20'
          }`}>
            {message}
          </div>
        )}
      </div>

      <div className="mt-8 bg-slate-900/50 rounded-xl p-6 border border-slate-800">
        <h3 className="text-lg font-semibold mb-4">🎫 Ticket Management</h3>
        <ul className="space-y-2 text-slate-400 text-sm">
          <li>• You can transfer your tickets to another user</li>
          <li>• Only the ticket owner can transfer the ticket</li>
          <li>• Make sure to enter a valid Stacks address</li>
          <li>• Tickets start with ID 0 and increment with each purchase</li>
        </ul>
      </div>
    </div>
  );
}
