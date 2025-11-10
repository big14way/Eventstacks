import { useState } from 'react';
import { openContractCall } from '@stacks/connect';
import { uintCV } from '@stacks/transactions';
import { CONTRACT_ADDRESS, CONTRACT_NAME, getNetwork } from '../config/walletconnect';
import { useWallet } from '../hooks/useWallet';

export function EventList() {
  const { userAddress } = useWallet();
  const [eventId, setEventId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleBuyTicket = async (e) => {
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
        functionName: 'buy-ticket',
        functionArgs: [uintCV(parseInt(eventId))],
        onFinish: (data) => {
          setMessage(`Ticket purchased successfully! Transaction: ${data.txId}`);
          setEventId('');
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
        <h2 className="text-2xl font-bold mb-6">Buy Event Ticket</h2>
        <form onSubmit={handleBuyTicket} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Event ID
            </label>
            <input
              type="number"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="Enter event ID"
              required
              min="0"
            />
            <p className="mt-2 text-sm text-slate-400">
              Enter the ID of the event you want to buy a ticket for
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !userAddress}
            className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Buy Ticket'}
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
        <h3 className="text-lg font-semibold mb-4">🎟️ How to Buy Tickets</h3>
        <ul className="space-y-2 text-slate-400 text-sm">
          <li>• Events are identified by unique IDs starting from 0</li>
          <li>• Make sure you have enough STX in your wallet</li>
          <li>• The ticket price will be transferred to the event organizer</li>
          <li>• Your ticket will appear in "My Tickets" section</li>
        </ul>
      </div>
    </div>
  );
}
