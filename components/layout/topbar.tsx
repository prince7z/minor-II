"use client";

import { WalletConnectButton } from "@/components/wallet/wallet-connect-button";
import { toUsd } from "@/lib/defi";
import { useIsClient } from "@/lib/use-is-client";
import { useAppStore } from "@/store/useAppStore";
import { useWallet } from "@solana/wallet-adapter-react";
import { Bell, Search } from "lucide-react";

function shortAddress(value: string) {
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

export function Topbar() {
  const { connected, publicKey } = useWallet();
  const walletBalances = useAppStore((state) => state.walletBalances);
  const isClient = useIsClient();

  const walletUsd =
    toUsd("SOL", walletBalances.SOL) + toUsd("USDC", walletBalances.USDC) + toUsd("USDT", walletBalances.USDT);

  return (
    <header className="sticky top-0 z-10 mb-6 border-b border-[rgba(118,99,184,0.18)] bg-white/70 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-8">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8378a6]" />
          <input
            readOnly
            value="Search markets, pools, tx..."
            className="h-10 w-full rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/75 pl-9 pr-3 text-sm text-[#6f6789] outline-none"
            aria-label="Fake search"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/75 px-3 py-1.5 text-xs text-[#6f6789] lg:block">
            Devnet Wallet: <span className="text-[#241d39]">${walletUsd.toFixed(2)}</span>
          </div>

          <WalletConnectButton className="!h-10 !rounded-xl !border !border-[rgba(255,255,255,0.08)] !bg-[#161226] !px-3 !text-sm !font-semibold !text-white !shadow-none hover:!brightness-110" />

          <button className="grid h-10 w-10 place-content-center rounded-xl border border-[rgba(118,99,184,0.2)] bg-white/75 text-[#6f6789] hover:text-[#221c34]">
            <Bell className="h-4 w-4" />
          </button>
          <div className="grid h-10 w-10 place-content-center rounded-full border border-[rgba(118,99,184,0.24)] bg-[#ece6ff] text-xs font-semibold text-[#2a2340]">
            {isClient && connected && publicKey ? shortAddress(publicKey.toBase58()).slice(0, 2).toUpperCase() : "--"}
          </div>
        </div>
      </div>
    </header>
  );
}
