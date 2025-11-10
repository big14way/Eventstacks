import { useState } from 'react';
import { openContractCall } from '@stacks/connect';
import { uintCV } from '@stacks/transactions';
import { CONTRACT_ADDRESS, CONTRACT_NAME, getNetwork } from '../config/walletconnect';
import { useWallet } from '../hooks/useWallet';

export function CreateEvent() {
  const { userAddress } = useWallet();
  const [totalTickets, setTotalTickets] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!userAddress) {
      setMessage('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const priceInMicroStx = Math.floor(parseFloat(price) * 1000000);

      await openContractCall({
        network: getNetwork(),
        contractAddress: CONTRACT_ADDRESS,
        contractName: CONTRACT_NAME,
        functionName: 'create-event',
        functionArgs: [uintCV(parseInt(totalTickets)), uintCV(priceInMicroStx)],
        onFinish: (data) => {
          setMessage(`Event created successfully! Transaction: ${data.txId}`);
          setTotalTickets('');
          setPrice('');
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
        <h2 className="text-2xl font-bold mb-6">Create New Event</h2>
        <form onSubmit={handleCreateEvent} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Total Tickets
            </label>
            <input
              type="number"
              value={totalTickets}
              onChange={(e) => setTotalTickets(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="e.g., 100"
              required
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Ticket Price (STX)
            </label>
            <input
              type="number"
              step="0.000001"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              placeholder="e.g., 5.0"
              required
              min="0.000001"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !userAddress}
            className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Event'}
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
        <h3 className="text-lg font-semibold mb-4">📝 Instructions</h3>
        <ul className="space-y-2 text-slate-400 text-sm">
          <li>• Set the total number of tickets available for your event</li>
          <li>• Set the price per ticket in STX</li>
          <li>• Once created, users can purchase tickets</li>
          <li>• You can refund tickets if needed</li>
        </ul>
      </div>
    </div>
  );
}
