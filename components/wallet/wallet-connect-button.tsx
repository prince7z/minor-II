"use client";

import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";

type WalletConnectButtonProps = {
  className?: string;
  fallbackLabel?: string;
};

export function WalletConnectButton({
  className,
  fallbackLabel = "Connect Wallet",
}: WalletConnectButtonProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <button
        type="button"
        disabled
        aria-hidden="true"
        className={cn(
          "inline-flex items-center justify-center rounded-xl px-3 text-sm font-semibold text-white/90",
          className,
        )}
      >
        {fallbackLabel}
      </button>
    );
  }

  return <WalletMultiButton className={className} />;
}