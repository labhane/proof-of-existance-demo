import React, { useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { ensureLocalhostChain, chainLabel, HARDHAT_CHAIN_ID } from './lib/eth.js';
import contractInfo from './contractInfo.json';

export default function App() {
  // Wallet State
  const [status, setStatus] = useState('Not connected');
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [networkName, setNetworkName] = useState(null);
  
  // Contract State
  const [contract, setContract] = useState(null);
  const [contractAddress, setContractAddress] = useState(contractInfo?.address || '-');

  // App Logic State
  const [file, setFile] = useState(null);
  const [fileHash, setFileHash] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [txHash, setTxHash] = useState(null);

  // --- 1. Helper to setup Provider, Signer & Contract ---
  const setupConnection = useCallback(async (acc) => {
    if (!window.ethereum) return;
    
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      
      setNetworkName(chainLabel(chainId));

      if (chainId !== HARDHAT_CHAIN_ID) {
        setStatus('Wrong Network (Switch to Localhost)');
        setContract(null);
        return; 
      }

      // Get Balance
      const bal = await provider.getBalance(acc);
      setBalance(ethers.formatEther(bal));

      // Get Signer & Create Contract Instance
      const signer = await provider.getSigner(acc);
      
      if (contractInfo?.address && contractInfo?.abi) {
        const c = new ethers.Contract(contractInfo.address, contractInfo.abi, signer);
        setContract(c);
        setContractAddress(contractInfo.address);
        setStatus('Connected');
      } else {
        console.error("Contract info missing");
      }
    } catch (err) {
      console.error("Setup failed:", err);
      setStatus('Error connecting');
    }
  }, []);

  // --- 2. Event Listeners for MetaMask ---
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        // Re-setup everything with the new account
        await setupConnection(accounts[0]);
        // Clear previous results to avoid confusion
        setResult(null); 
        setTxHash(null);
      } else {
        setAccount(null);
        setStatus('Not connected');
        setContract(null);
      }
    };

    const handleChainChanged = () => window.location.reload();

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Check if already connected on load
    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setupConnection(accounts[0]);
      }
    });

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [setupConnection]);

  // --- 3. Connect Button Action ---
  const connect = async () => {
    if (!window.ethereum) return alert('MetaMask not found');
    try {
      setStatus('Connecting...');
      await ensureLocalhostChain();
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setAccount(accounts[0]);
      await setupConnection(accounts[0]);
    } catch (e) {
      console.error(e);
      setStatus('Connection failed');
    }
  };

  // --- 4. Logic: Hash File ---
  const handleFileSelect = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setResult(null);
    setTxHash(null);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      setFileHash('0x' + hashHex);
    } catch (err) {
      alert('Failed to hash file');
    }
  };

  // --- 5. Logic: Register ---
  const handleRegister = async () => {
    if (!contract) return alert('No contract connection');
    try {
      setLoading(true);
      setResult(null);
      
      const tx = await contract.register(fileHash);
      setTxHash(tx.hash);
      
      await tx.wait();
      
      setResult({
        type: 'success',
        message: '✓ Document registered successfully!',
        owner: account, // We know we just registered it
        timestamp: new Date().toLocaleString()
      });
    } catch (error) {
      console.error(error);
      setResult({ type: 'error', message: error.reason || error.message });
    } finally {
      setLoading(false);
    }
  };

  // --- 6. Logic: Check ---
  const handleCheck = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      setResult(null);
      
      const [isReg, owner, timestamp] = await contract.isRegistered(fileHash);
      
      if (isReg) {
        setResult({
          type: 'success',
          message: '✓ Document is registered!',
          owner: owner,
          timestamp: new Date(Number(timestamp) * 1000).toLocaleString()
        });
      } else {
        setResult({ type: 'info', message: '⊘ Document is NOT registered' });
      }
    } catch (error) {
      setResult({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 600, margin: '20px auto', padding: 20 }}>
      <h1>⛓️ Proof Of Existence</h1>

      {/* STATUS BOX */}
      <div style={{ background: '#f8f9fa', padding: 15, borderRadius: 8, border: '1px solid #dee2e6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <strong>Status:</strong> 
          <span style={{ color: status === 'Connected' ? 'green' : 'red' }}>{status}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <strong>Network:</strong> <span>{networkName || '-'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <strong>Account:</strong> 
          <span style={{ fontFamily: 'monospace' }}>
            {account ? `${account.slice(0,6)}...${account.slice(-4)}` : '-'}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <strong>Balance:</strong> 
          <span>{balance ? parseFloat(balance).toFixed(4) : '0'} ETH</span>
        </div>
      </div>

      {status !== 'Connected' && (
        <button onClick={connect} style={{ width: '100%', marginTop: 15, padding: 12, background: '#0d6efd', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 16 }}>
          Connect MetaMask
        </button>
      )}

      {status === 'Connected' && (
        <div style={{ marginTop: 20 }}>
          <h3>📄 Upload & Verify</h3>
          <input type="file" onChange={handleFileSelect} style={{ marginBottom: 15 }} />
          
          {fileHash && (
             <div style={{ background: '#e9ecef', padding: 10, borderRadius: 4, marginBottom: 15, fontSize: '0.9em', wordBreak: 'break-all' }}>
               <strong>Hash:</strong> {fileHash}
             </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              onClick={handleRegister} 
              disabled={loading || !fileHash}
              style={{ flex: 1, padding: 12, background: '#198754', color: '#fff', border: 'none', borderRadius: 4, cursor: (loading || !fileHash) ? 'not-allowed' : 'pointer', opacity: (loading || !fileHash) ? 0.6 : 1 }}
            >
              {loading ? 'Processing...' : 'Register'}
            </button>
            <button 
              onClick={handleCheck} 
              disabled={loading || !fileHash}
              style={{ flex: 1, padding: 12, background: '#0dcaf0', color: '#000', border: 'none', borderRadius: 4, cursor: (loading || !fileHash) ? 'not-allowed' : 'pointer', opacity: (loading || !fileHash) ? 0.6 : 1 }}
            >
              Check Status
            </button>
          </div>
        </div>
      )}

      {/* RESULTS AREA */}
      {txHash && (
        <div style={{ marginTop: 15, padding: 10, background: '#fff3cd', color: '#856404', borderRadius: 4, fontSize: '0.9em' }}>
           <strong>Tx Sent:</strong> {txHash.slice(0, 20)}...
        </div>
      )}

      {result && (
        <div style={{ 
          marginTop: 15, 
          padding: 15, 
          borderRadius: 4, 
          borderLeft: '5px solid',
          borderColor: result.type === 'success' ? '#198754' : result.type === 'error' ? '#dc3545' : '#0dcaf0',
          background: result.type === 'success' ? '#d1e7dd' : result.type === 'error' ? '#f8d7da' : '#cff4fc'
        }}>
          <h4 style={{ margin: '0 0 10px 0' }}>{result.message}</h4>
          
          {result.owner && (
            <div style={{ fontSize: '0.9em' }}>
              <div>
                <strong>Owner:</strong> {result.owner} 
                {account && result.owner.toLowerCase() === account.toLowerCase() && (
                  <span style={{ marginLeft: 5, background: '#198754', color: '#fff', padding: '2px 6px', borderRadius: 10, fontSize: '0.8em' }}>
                    YOU
                  </span>
                )}
              </div>
              <div><strong>Registered:</strong> {result.timestamp}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
