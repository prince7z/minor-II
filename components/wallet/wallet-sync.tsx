"use client";

import { DEVNET_MINTS, TokenSymbol } from "@/lib/defi";
import { TokenBalances, useAppStore } from "@/store/useAppStore";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useMemo } from "react";
import toast from "react-hot-toast";

function safePublicKey(mint: string) {
  try {
    return new PublicKey(mint);
  } catch {
    return null;
  }
}

export function WalletSync() {
  const { connection } = useConnection();
  const { connected, publicKey } = useWallet();
  const hydrateWallet = useAppStore((state) => state.hydrateWallet);
  const clearWalletSession = useAppStore((state) => state.clearWalletSession);
  const setWalletHydrating = useAppStore((state) => state.setWalletHydrating);

  const usdcMint = useMemo(() => safePublicKey(DEVNET_MINTS.USDC), []);
  const usdtMint = useMemo(() => safePublicKey(DEVNET_MINTS.USDT), []);

  useEffect(() => {
    if (!connected || !publicKey) {
      clearWalletSession();
      return;
    }

    let cancelled = false;

    const syncWallet = async () => {
      setWalletHydrating(true);

      try {
        const [solLamports, tokenAccounts] = await Promise.all([
          connection.getBalance(publicKey),
          connection.getParsedTokenAccountsByOwner(publicKey, {
            programId: TOKEN_PROGRAM_ID,
          }),
        ]);

        const balances: TokenBalances = {
          SOL: +(solLamports / 1_000_000_000).toFixed(6),
          USDC: 0,
          USDT: 0,
        };

        for (const tokenAccount of tokenAccounts.value) {
          const parsed = tokenAccount.account.data.parsed;
          const mint = parsed.info.mint as string;
          const uiAmount = Number(parsed.info.tokenAmount.uiAmount ?? 0);

          if (usdcMint && mint === usdcMint.toBase58()) {
            balances.USDC += uiAmount;
          }

          if (usdtMint && mint === usdtMint.toBase58()) {
            balances.USDT += uiAmount;
          }
        }

        if (cancelled) return;

        const normalized = Object.keys(balances).reduce((acc, symbol) => {
          const key = symbol as TokenSymbol;
          acc[key] = +balances[key].toFixed(6);
          return acc;
        }, { SOL: 0, USDC: 0, USDT: 0 } as TokenBalances);

        hydrateWallet(publicKey.toBase58(), normalized);
      } catch {
        if (!cancelled) {
          toast.error("Failed to fetch devnet balances. Check your RPC / token accounts.");
        }
      } finally {
        if (!cancelled) {
          setWalletHydrating(false);
        }
      }
    };

    syncWallet();

    return () => {
      cancelled = true;
    };
  }, [connected, publicKey, connection, hydrateWallet, clearWalletSession, setWalletHydrating, usdcMint, usdtMint]);

  return null;
}
