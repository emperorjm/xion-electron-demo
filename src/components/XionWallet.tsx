import { useState } from 'react';
import {
  useAbstraxionAccount,
  useAbstraxionSigningClient,
  useAbstraxionClient,
} from '@burnt-labs/abstraxion';

interface TransactionResult {
  success: boolean;
  message: string;
  txHash?: string;
}

export function XionWallet() {
  const { data: account, isConnected, login } = useAbstraxionAccount();
  const { client, logout } = useAbstraxionSigningClient();
  const { client: queryClient } = useAbstraxionClient();

  const [contractAddress, setContractAddress] = useState(
    import.meta.env.VITE_CONTRACT_ADDRESS || ''
  );
  const [executeMsg, setExecuteMsg] = useState('{\n  "increment": {}\n}');
  const [queryMsg, setQueryMsg] = useState('{\n  "get_count": {}\n}');
  const [txResult, setTxResult] = useState<TransactionResult | null>(null);
  const [queryResult, setQueryResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = () => {
    logout?.();
    setTxResult(null);
    setQueryResult(null);
  };

  const handleExecute = async () => {
    if (!client || !account?.bech32Address || !contractAddress) {
      setTxResult({
        success: false,
        message: 'Please connect your wallet and enter a contract address',
      });
      return;
    }

    setIsLoading(true);
    setTxResult(null);

    try {
      const msg = JSON.parse(executeMsg);
      const result = await client.execute(
        account.bech32Address,
        contractAddress,
        msg,
        'auto'
      );

      setTxResult({
        success: true,
        message: 'Transaction executed successfully!',
        txHash: result.transactionHash,
      });
    } catch (error) {
      setTxResult({
        success: false,
        message: error instanceof Error ? error.message : 'Transaction failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuery = async () => {
    if (!queryClient || !contractAddress) {
      setQueryResult('Please enter a contract address');
      return;
    }

    setIsLoading(true);
    setQueryResult(null);

    try {
      const msg = JSON.parse(queryMsg);
      const result = await queryClient.queryContractSmart(contractAddress, msg);
      setQueryResult(JSON.stringify(result, null, 2));
    } catch (error) {
      setQueryResult(
        error instanceof Error ? error.message : 'Query failed'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const truncateAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 10)}...${address.slice(-6)}`;
  };

  return (
    <div>
      {/* Connection Card */}
      <div className="card">
        <div className="flex-between">
          <h2>Wallet Connection</h2>
          {isConnected ? (
            <button className="btn btn-secondary" onClick={handleLogout}>
              Disconnect
            </button>
          ) : null}
        </div>

        {isConnected && account?.bech32Address ? (
          <div className="mt-2">
            <p className="text-muted">Connected Address:</p>
            <div className="address mt-1">{account.bech32Address}</div>
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-muted">
              Connect your wallet to interact with XION blockchain
            </p>
            <button className="btn btn-primary mt-2" onClick={handleLogin}>
              Connect with Abstraxion
            </button>
          </div>
        )}
      </div>

      {/* Contract Configuration */}
      <div className="card">
        <h2>Contract Configuration</h2>
        <div className="form-group mt-2">
          <label>Contract Address</label>
          <input
            type="text"
            value={contractAddress}
            onChange={(e) => setContractAddress(e.target.value)}
            placeholder="xion1..."
          />
        </div>
      </div>

      {/* Execute Transaction */}
      <div className="card">
        <h2>Execute Transaction</h2>
        <p className="text-muted">
          Send a transaction to the smart contract (requires wallet connection)
        </p>

        <div className="form-group mt-2">
          <label>Execute Message (JSON)</label>
          <textarea
            value={executeMsg}
            onChange={(e) => setExecuteMsg(e.target.value)}
            placeholder='{"method_name": {}}'
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={handleExecute}
          disabled={!isConnected || isLoading}
        >
          {isLoading ? 'Executing...' : 'Execute Transaction'}
        </button>

        {txResult && (
          <div
            className={`status ${
              txResult.success ? 'status-success' : 'status-error'
            }`}
          >
            <p>{txResult.message}</p>
            {txResult.txHash && (
              <p className="mt-1">
                <span className="text-muted">Tx Hash: </span>
                <a
                  href={`https://explorer.burnt.com/xion-testnet-1/tx/${txResult.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  {truncateAddress(txResult.txHash)}
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Query Contract */}
      <div className="card">
        <h2>Query Contract</h2>
        <p className="text-muted">
          Query the smart contract state (no wallet required)
        </p>

        <div className="form-group mt-2">
          <label>Query Message (JSON)</label>
          <textarea
            value={queryMsg}
            onChange={(e) => setQueryMsg(e.target.value)}
            placeholder='{"query_method": {}}'
          />
        </div>

        <button
          className="btn btn-secondary"
          onClick={handleQuery}
          disabled={isLoading}
        >
          {isLoading ? 'Querying...' : 'Query Contract'}
        </button>

        {queryResult && (
          <div className="status status-loading">
            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
              {queryResult}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
