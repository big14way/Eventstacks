import { createContext, useContext, useState, useEffect } from 'react';
import { showConnect, disconnect } from '@stacks/connect';
import { WALLET_CONFIG } from '../config/walletconnect';

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [userAddress, setUserAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const savedAddress = localStorage.getItem('userAddress');
    if (savedAddress) {
      setUserAddress(savedAddress);
      setIsConnected(true);
    }
  }, []);

  const connectWallet = () => {
    showConnect({
      appDetails: {
        name: WALLET_CONFIG.metadata.name,
        icon: WALLET_CONFIG.metadata.icons[0],
      },
      onFinish: (data) => {
        const address = data.userSession.loadUserData().profile.stxAddress.testnet;
        setUserAddress(address);
        setIsConnected(true);
        localStorage.setItem('userAddress', address);
      },
      onCancel: () => {
        console.log('Connection cancelled');
      },
    });
  };

  const disconnectWallet = () => {
    disconnect();
    setUserAddress(null);
    setIsConnected(false);
    localStorage.removeItem('userAddress');
  };

  return (
    <WalletContext.Provider value={{ userAddress, isConnected, connectWallet, disconnectWallet }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};
