export type TokenSymbol = "SOL" | "USDC" | "USDT";
export type CollateralToken = "SOL" | "USDC";

type TokenMeta = {
  label: string;
  stable: boolean;
  price: number;
  lendApy: number;
  acceptedAsCollateral: boolean;
  collateralRatio: number;
};

export const TOKEN_META: Record<TokenSymbol, TokenMeta> = {
  SOL: {
    label: "Solana",
    stable: false,
    price: 140,
    lendApy: 8.4,
    acceptedAsCollateral: true,
    collateralRatio: 1.8,
  },
  USDC: {
    label: "USD Coin",
    stable: true,
    price: 1,
    lendApy: 12,
    acceptedAsCollateral: true,
    collateralRatio: 1.5,
  },
  USDT: {
    label: "Tether",
    stable: true,
    price: 1,
    lendApy: 10.2,
    acceptedAsCollateral: false,
    collateralRatio: 0,
  },
};

export const ACCEPTED_LENDING_TOKENS: TokenSymbol[] = ["SOL", "USDC", "USDT"];
export const ACCEPTED_COLLATERAL_TOKENS: CollateralToken[] = ["SOL", "USDC"];

export const DEVNET_MINTS = {
  USDC: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
  USDT: process.env.NEXT_PUBLIC_USDT_DEVNET_MINT ?? "Es9vMFrzaCERz8w8D2tA4h6hN3V7fW4M4YV6p3f7kPq",
};

export function toUsd(symbol: TokenSymbol, amount: number) {
  return amount * TOKEN_META[symbol].price;
}

export function formatToken(amount: number) {
  return Number.isFinite(amount) ? amount.toFixed(4).replace(/\.?0+$/, "") : "0";
}

export function healthLabel(health: number) {
  if (health > 1.5) return "safe";
  if (health >= 1.2) return "warning";
  return "danger";
}
