import { useState } from 'react';
import { WalletProvider, useWallet } from './hooks/useWallet';
import { Navbar } from './components/Navbar';
import { CreateEvent } from './components/CreateEvent';
import { EventList } from './components/EventList';
import { MyTickets } from './components/MyTickets';

function AppContent() {
  const [activeTab, setActiveTab] = useState('events');
  const { isConnected } = useWallet();

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="py-12 px-4">
        {!isConnected ? (
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-slate-900/50 rounded-2xl p-12 border border-slate-800">
              <div className="text-6xl mb-6">🎫</div>
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                Welcome to Event Ticketing
              </h1>
              <p className="text-xl text-slate-400 mb-8">
                Decentralized event management powered by Stacks blockchain
              </p>
              <div className="grid md:grid-cols-3 gap-6 text-left mb-8">
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                  <div className="text-3xl mb-3">🎉</div>
                  <h3 className="font-semibold mb-2">Create Events</h3>
                  <p className="text-sm text-slate-400">
                    Launch events and sell tickets on-chain
                  </p>
                </div>
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                  <div className="text-3xl mb-3">🎟️</div>
                  <h3 className="font-semibold mb-2">Buy Tickets</h3>
                  <p className="text-sm text-slate-400">
                    Purchase tickets with STX tokens
                  </p>
                </div>
                <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                  <div className="text-3xl mb-3">🔄</div>
                  <h3 className="font-semibold mb-2">Transfer Tickets</h3>
                  <p className="text-sm text-slate-400">
                    Send tickets to friends seamlessly
                  </p>
                </div>
              </div>
              <p className="text-slate-400 mb-6">
                Connect your Stacks wallet to get started
              </p>
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
                <p className="text-sm text-purple-300">
                  🔗 <strong>WalletConnect Supported:</strong> Connect via browser extension or mobile wallet
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            {activeTab === 'create' && <CreateEvent />}
            {activeTab === 'events' && <EventList />}
            {activeTab === 'tickets' && <MyTickets />}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>Event Ticketing Platform • Powered by Stacks Blockchain • WalletConnect Integrated</p>
          <p className="mt-2">Project ID: 1eebe528ca0ce94a99ceaa2e915058d7</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  );
}

export default App;
