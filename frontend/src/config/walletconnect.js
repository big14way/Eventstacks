import { StacksTestnet, StacksMainnet } from '@stacks/network';

export const WALLETCONNECT_PROJECT_ID = 
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '1eebe528ca0ce94a99ceaa2e915058d7';

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
export const CONTRACT_NAME = import.meta.env.VITE_CONTRACT_NAME || 'event';
export const NETWORK = import.meta.env.VITE_STACKS_NETWORK || 'testnet';

export const getNetwork = () => {
  return NETWORK === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
};

export const WALLET_CONFIG = {
  projectId: WALLETCONNECT_PROJECT_ID,
  metadata: {
    name: 'Event Ticketing',
    description: 'Decentralized event management and ticketing on Stacks blockchain',
    url: typeof window !== 'undefined' ? window.location.origin : 'https://event-ticketing.app',
    icons: ['https://cryptologos.cc/logos/stacks-stx-logo.png'],
  },
};
