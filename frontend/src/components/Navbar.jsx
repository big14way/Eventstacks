import { useWallet } from '../hooks/useWallet';

export function Navbar({ activeTab, setActiveTab }) {
  const { userAddress, isConnected, connectWallet, disconnectWallet } = useWallet();

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
              🎫 Event Ticketing
            </h1>
            {isConnected && (
              <div className="hidden md:flex gap-4">
                <button
                  onClick={() => setActiveTab('events')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeTab === 'events'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Browse Events
                </button>
                <button
                  onClick={() => setActiveTab('create')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeTab === 'create'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Create Event
                </button>
                <button
                  onClick={() => setActiveTab('tickets')}
                  className={`px-4 py-2 rounded-lg transition ${
                    activeTab === 'tickets'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  My Tickets
                </button>
              </div>
            )}
          </div>
          <div>
            {isConnected ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-400">{formatAddress(userAddress)}</span>
                <button
                  onClick={disconnectWallet}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition font-medium"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
