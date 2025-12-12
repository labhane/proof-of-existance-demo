// src/lib/eth.js
import { ethers } from 'ethers';

export const HARDHAT_CHAIN_HEX = '0x7a69'; // 31337
export const HARDHAT_CHAIN_ID = 31337;

export async function ensureLocalhostChain() {
  if (!window.ethereum) throw new Error('MetaMask not found');
  const current = await window.ethereum.request({ method: 'eth_chainId' });
  if (current === HARDHAT_CHAIN_HEX) return;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: HARDHAT_CHAIN_HEX }],
    });
  } catch (e) {
    if (e.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: HARDHAT_CHAIN_HEX,
          chainName: 'Localhost 8545',
          rpcUrls: ['http://127.0.0.1:8545'],
          nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        }],
      });
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: HARDHAT_CHAIN_HEX }],
      });
    } else {
      throw e;
    }
  }
}

export async function getProvider() {
  if (!window.ethereum) throw new Error('MetaMask not found');
  // Use the injected provider (NOT default/mainnet)
  const provider = new ethers.BrowserProvider(window.ethereum);
  return provider;
}

export function chainLabel(chainId) {
  if (Number(chainId) === HARDHAT_CHAIN_ID) return 'localhost 8545 (31337)';
  if (Number(chainId) === 1) return 'mainnet (1)';
  return String(chainId);
}

