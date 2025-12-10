import { AbstraxionProvider } from '@burnt-labs/abstraxion';
import { XionWallet } from './components/XionWallet';

// Abstraxion configuration for XION testnet
const abstraxionConfig = {
  treasury: import.meta.env.VITE_TREASURY_ADDRESS || '',
  rpcUrl: import.meta.env.VITE_RPC_URL || 'https://rpc.xion-testnet-2.burnt.com:443',
  restUrl: import.meta.env.VITE_REST_URL || 'https://api.xion-testnet-2.burnt.com',
};

function App() {
  return (
    <AbstraxionProvider config={abstraxionConfig}>
      <div className="container">
        <header className="header">
          <h1>Xion Abstraxion</h1>
          <p>Electron Desktop App with XION Blockchain Integration</p>
        </header>
        <XionWallet />
      </div>
    </AbstraxionProvider>
  );
}

export default App;
