import {
  ACCEPTED_COLLATERAL_TOKENS,
  ACCEPTED_LENDING_TOKENS,
  CollateralToken,
  TokenSymbol,
  TOKEN_META,
  toUsd,
} from "@/lib/defi";
import { create } from "zustand";

export type TxType = "lend" | "borrow" | "repay" | "withdraw";
export type TxStatus = "success" | "pending" | "failed";

export type TokenBalances = Record<TokenSymbol, number>;
export type CollateralBalances = Record<CollateralToken, number>;

export type Transaction = {
  id: string;
  type: TxType;
  amount: number;
  status: TxStatus;
  token?: TokenSymbol;
  time: string;
  details: string;
};

export type ActionResult = {
  ok: boolean;
  message: string;
};

type AppState = {
  walletAddress: string | null;
  isWalletHydrating: boolean;
  walletBalances: TokenBalances;
  supplied: TokenBalances;
  collateralLocked: CollateralBalances;
  borrowed: number;
  borrowInterest: number;
  totalInterestEarned: number;
  transactions: Transaction[];
  setWalletHydrating: (value: boolean) => void;
  hydrateWallet: (address: string, balances: TokenBalances) => void;
  clearWalletSession: () => void;
  lend: (token: TokenSymbol, amount: number) => ActionResult;
  withdraw: (token: TokenSymbol, amount: number) => ActionResult;
  borrow: (amount: number, collateralToken: CollateralToken) => ActionResult;
  repay: (amount: number) => ActionResult;
  addTimelineError: (details: string) => void;
};

function createEmptyTokenBalances(): TokenBalances {
  return { SOL: 0, USDC: 0, USDT: 0 };
}

function createEmptyCollateralBalances(): CollateralBalances {
  return { SOL: 0, USDC: 0 };
}

function round(value: number) {
  return +value.toFixed(6);
}

function makeTx(type: TxType, amount: number, status: TxStatus, details: string, token?: TokenSymbol): Transaction {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    amount,
    status,
    token,
    time: "just now",
    details,
  };
}

function collateralUsd(collateral: CollateralBalances) {
  return toUsd("SOL", collateral.SOL) + toUsd("USDC", collateral.USDC);
}

export const useAppStore = create<AppState>((set, get) => ({
  walletAddress: null,
  isWalletHydrating: false,
  walletBalances: createEmptyTokenBalances(),
  supplied: createEmptyTokenBalances(),
  collateralLocked: createEmptyCollateralBalances(),
  borrowed: 0,
  borrowInterest: 0,
  totalInterestEarned: 0,
  transactions: [],
  setWalletHydrating: (value) => set({ isWalletHydrating: value }),
  hydrateWallet: (address, balances) =>
    set({
      walletAddress: address,
      walletBalances: {
        SOL: round(balances.SOL),
        USDC: round(balances.USDC),
        USDT: round(balances.USDT),
      },
      supplied: createEmptyTokenBalances(),
      collateralLocked: createEmptyCollateralBalances(),
      borrowed: 0,
      borrowInterest: 0,
      totalInterestEarned: 0,
      transactions: [
        makeTx("lend", 0, "success", `Connected wallet ${address.slice(0, 4)}...${address.slice(-4)} on Solana devnet.`),
      ],
    }),
  clearWalletSession: () =>
    set({
      walletAddress: null,
      walletBalances: createEmptyTokenBalances(),
      supplied: createEmptyTokenBalances(),
      collateralLocked: createEmptyCollateralBalances(),
      borrowed: 0,
      borrowInterest: 0,
      totalInterestEarned: 0,
      transactions: [],
    }),
  lend: (token, amount) => {
    const state = get();
    const value = round(amount);

    if (!ACCEPTED_LENDING_TOKENS.includes(token)) {
      return { ok: false, message: `${token} is not accepted for lending.` };
    }

    if (value <= 0) {
      return { ok: false, message: "Enter a valid lend amount." };
    }

    if (state.walletBalances[token] < value) {
      return { ok: false, message: `Not enough ${token} balance.` };
    }

    const dailyPreview = (value * TOKEN_META[token].lendApy) / 100 / 365;

    set({
      walletBalances: {
        ...state.walletBalances,
        [token]: round(state.walletBalances[token] - value),
      },
      supplied: {
        ...state.supplied,
        [token]: round(state.supplied[token] + value),
      },
      totalInterestEarned: round(state.totalInterestEarned + dailyPreview),
      transactions: [
        makeTx("lend", value, "success", `Supplied ${value.toFixed(2)} ${token} into liquidity pool.`, token),
        ...state.transactions,
      ],
    });

    return { ok: true, message: `Supplied ${value.toFixed(2)} ${token}.` };
  },
  withdraw: (token, amount) => {
    const state = get();
    const value = round(amount);

    if (value <= 0) {
      return { ok: false, message: "Enter a valid withdraw amount." };
    }

    if (state.supplied[token] < value) {
      const lockedHint =
        ACCEPTED_COLLATERAL_TOKENS.includes(token as CollateralToken) && state.collateralLocked[token as CollateralToken] > 0;

      if (lockedHint) {
        return { ok: false, message: `Cannot withdraw: part of your ${token} is locked as collateral.` };
      }

      return { ok: false, message: `Insufficient supplied ${token} to withdraw.` };
    }

    const bonus = (value * TOKEN_META[token].lendApy) / 100 / 120;

    set({
      supplied: {
        ...state.supplied,
        [token]: round(state.supplied[token] - value),
      },
      walletBalances: {
        ...state.walletBalances,
        [token]: round(state.walletBalances[token] + value + bonus),
      },
      totalInterestEarned: round(state.totalInterestEarned + bonus),
      transactions: [
        makeTx(
          "withdraw",
          value,
          "success",
          `Withdrew ${value.toFixed(2)} ${token} from pool and realized ${bonus.toFixed(4)} ${token} yield.`,
          token,
        ),
        ...state.transactions,
      ],
    });

    return { ok: true, message: `Withdrew ${value.toFixed(2)} ${token}.` };
  },
  borrow: (amount, collateralToken) => {
    const state = get();
    const value = round(amount);

    if (!ACCEPTED_COLLATERAL_TOKENS.includes(collateralToken)) {
      return { ok: false, message: `${collateralToken} cannot be used as collateral.` };
    }

    if (value <= 0) {
      return { ok: false, message: "Enter a valid borrow amount." };
    }

    const ratio = TOKEN_META[collateralToken].collateralRatio;
    const requiredCollateralUsd = value * ratio;
    const requiredCollateralUnits = requiredCollateralUsd / TOKEN_META[collateralToken].price;
    const collateralAvailableUnits = state.supplied[collateralToken];

    if (collateralAvailableUnits < requiredCollateralUnits) {
      return {
        ok: false,
        message: `Borrow requires ${requiredCollateralUnits.toFixed(4)} ${collateralToken} collateral. Supply collateral first.`,
      };
    }

    const nextBorrowed = round(state.borrowed + value);
    const nextBorrowInterest = round(state.borrowInterest + value * 0.015);
    const nextLocked = {
      ...state.collateralLocked,
      [collateralToken]: round(state.collateralLocked[collateralToken] + requiredCollateralUnits),
    };
    const health = collateralUsd(nextLocked) / Math.max(nextBorrowed, 1);

    if (health < 1.2) {
      return { ok: false, message: "Borrow denied: health factor would drop below 1.2 danger threshold." };
    }

    set({
      supplied: {
        ...state.supplied,
        [collateralToken]: round(state.supplied[collateralToken] - requiredCollateralUnits),
      },
      collateralLocked: nextLocked,
      walletBalances: {
        ...state.walletBalances,
        USDC: round(state.walletBalances.USDC + value),
      },
      borrowed: nextBorrowed,
      borrowInterest: nextBorrowInterest,
      transactions: [
        makeTx(
          "borrow",
          value,
          "success",
          `Borrowed ${value.toFixed(2)} USDC by locking ${requiredCollateralUnits.toFixed(4)} ${collateralToken}.`,
          "USDC",
        ),
        ...state.transactions,
      ],
    });

    return { ok: true, message: `Borrow executed with ${collateralToken} collateral.` };
  },
  repay: (amount) => {
    const state = get();
    const value = round(amount);
    const totalDue = round(state.borrowed + state.borrowInterest);

    if (totalDue <= 0) {
      return { ok: false, message: "No active debt to repay." };
    }

    if (value <= 0) {
      return { ok: false, message: "Enter a valid repay amount." };
    }

    if (value > totalDue) {
      return { ok: false, message: `Repay amount exceeds total due (${totalDue.toFixed(2)} USDC).` };
    }

    if (value > state.walletBalances.USDC) {
      return { ok: false, message: "Insufficient USDC in wallet." };
    }

    const interestPaid = Math.min(value, state.borrowInterest);
    const principalPaid = Math.min(value - interestPaid, state.borrowed);
    const borrowedBefore = state.borrowed;

    let nextBorrowed = round(state.borrowed - principalPaid);
    let nextBorrowInterest = round(state.borrowInterest - interestPaid);

    const nextCollateralLocked: CollateralBalances = {
      SOL: state.collateralLocked.SOL,
      USDC: state.collateralLocked.USDC,
    };

    const nextSupplied = {
      ...state.supplied,
    };

    if (principalPaid > 0 && borrowedBefore > 0) {
      const unlockRatio = principalPaid / borrowedBefore;
      (Object.keys(nextCollateralLocked) as CollateralToken[]).forEach((token) => {
        const unlock = round(nextCollateralLocked[token] * unlockRatio);
        nextCollateralLocked[token] = round(nextCollateralLocked[token] - unlock);
        nextSupplied[token] = round(nextSupplied[token] + unlock);
      });
    }

    if (nextBorrowed <= 0 && nextBorrowInterest <= 0) {
      (Object.keys(nextCollateralLocked) as CollateralToken[]).forEach((token) => {
        nextSupplied[token] = round(nextSupplied[token] + nextCollateralLocked[token]);
        nextCollateralLocked[token] = 0;
      });
      nextBorrowed = 0;
      nextBorrowInterest = 0;
    }

    set({
      walletBalances: {
        ...state.walletBalances,
        USDC: round(state.walletBalances.USDC - value),
      },
      supplied: nextSupplied,
      collateralLocked: nextCollateralLocked,
      borrowed: nextBorrowed,
      borrowInterest: nextBorrowInterest,
      transactions: [
        makeTx(
          "repay",
          value,
          "success",
          `Repaid ${value.toFixed(2)} USDC (${interestPaid.toFixed(2)} interest). Collateral unlocked proportionally.`,
          "USDC",
        ),
        ...state.transactions,
      ],
    });

    return { ok: true, message: `Repaid ${value.toFixed(2)} USDC.` };
  },
  addTimelineError: (details) =>
    set((state) => ({
      transactions: [makeTx("borrow", 0, "failed", details, "USDC"), ...state.transactions],
    })),
}));
