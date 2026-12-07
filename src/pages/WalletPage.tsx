import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  PlusCircle,
  HelpCircle,
  User as UserIcon,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CURRENCIES, getMinWithdrawalInCurrency, extractReadableErrorMessage } from '../types';

export const WalletPage: React.FC = () => {
  const {
    user,
    signInWithGoogle,
    wallet,
    walletTransactions,
    currency,
    formatPrice,
    formatInr,
    depositToWallet,
    withdrawFromWallet,
    minWithdrawalInr,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'all' | 'deposits' | 'withdrawals' | 'orders'>('all');
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // Deposit Form State
  const [depositAmount, setDepositAmount] = useState<number>(1000);
  const [depositDesc, setDepositDesc] = useState('Account Balance Deposit');
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositError, setDepositError] = useState<string | null>(null);

  // Withdraw Form State
  const [withdrawAmount, setWithdrawAmount] = useState<number>(minWithdrawalInr);
  const [payoutDetails, setPayoutDetails] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const balanceInr = wallet?.balanceInr || 0;
  const balanceInUsd = balanceInr / CURRENCIES.INR.rate;
  const minLimitInActiveCurrency = getMinWithdrawalInCurrency(currency);

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDepositError(null);
    setIsDepositing(true);
    try {
      await depositToWallet(depositAmount, depositDesc);
      setShowDepositModal(false);
    } catch (err: unknown) {
      setDepositError(extractReadableErrorMessage(err, 'Deposit failed. Please try again.'));
    } finally {
      setIsDepositing(false);
    }
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);
    if (withdrawAmount < minWithdrawalInr) {
      setWithdrawError(`Minimum withdrawal is ₹${minWithdrawalInr.toLocaleString()} INR.`);
      return;
    }
    if (balanceInr < withdrawAmount) {
      setWithdrawError(`Insufficient funds. Your balance is ₹${balanceInr.toLocaleString()} INR.`);
      return;
    }
    if (!payoutDetails.trim()) {
      setWithdrawError('Please enter your Bank Account, UPI ID, or PayPal address.');
      return;
    }

    setIsWithdrawing(true);
    try {
      await withdrawFromWallet(withdrawAmount, payoutDetails);
      setShowWithdrawModal(false);
      setPayoutDetails('');
    } catch (err: unknown) {
      setWithdrawError(extractReadableErrorMessage(err, 'Withdrawal failed. Please try again.'));
    } finally {
      setIsWithdrawing(false);
    }
  };

  const filteredTransactions = walletTransactions.filter((tx) => {
    if (activeTab === 'deposits') return tx.type === 'Deposit';
    if (activeTab === 'withdrawals') return tx.type === 'Withdrawal';
    if (activeTab === 'orders') return tx.type === 'Purchase' || tx.type === 'Sale';
    return true;
  });

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="black-box-strong rounded-md p-8 text-white">
          <h1 className="font-display font-semibold text-2xl text-white">
            Sign In to Access Your Wallet
          </h1>
          <p className="mt-2 text-sm text-neutral-300 font-normal">
            All marketplace buying, selling payouts, and withdrawals flow through your secure digital wallet.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="btn-navy mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-md text-white font-medium text-sm shadow-md"
          >
            <UserIcon className="w-4 h-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md black-subbox text-white text-xs font-medium uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-red-400" />
            Beatrix.gl Financial Center
          </div>
          <h1 className="font-vintage font-semibold text-2xl sm:text-3xl text-on-silk-white text-white">
            Digital Gaming Wallet
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDepositModal(true)}
            className="btn-navy inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-white font-medium text-xs uppercase tracking-wide shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Funds</span>
          </button>
          <button
            type="button"
            onClick={() => setShowWithdrawModal(true)}
            className="btn-navy-outline inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md font-medium text-xs uppercase tracking-wide transition-colors"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Withdraw</span>
          </button>
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="black-box-strong rounded-md p-6 sm:p-8 text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Col 1: Primary Balance in INR */}
          <div className="md:col-span-2 space-y-2">
            <span className="text-xs font-medium uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
              <WalletIcon className="w-4 h-4 text-red-400" />
              Available Balance
            </span>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display font-semibold text-3xl sm:text-5xl text-white tracking-tight">
                {formatInr(balanceInr)}
              </span>
              <span className="font-mono text-base sm:text-lg font-medium text-white bg-neutral-900 px-3.5 py-1 rounded-md border border-red-500/40">
                ≈ {formatPrice(balanceInUsd)}
              </span>
            </div>
            <p className="text-xs text-neutral-300 font-normal">
              Balances are stored in Indian Rupees (INR) and automatically converted into your chosen currency ({currency}).
            </p>
          </div>

          {/* Col 2: Minimum Withdrawal Limit Notice Box */}
          <div className="black-subbox p-4 rounded-md border border-amber-500/45 text-neutral-100">
            <div className="flex items-center gap-2 text-amber-300 font-medium text-xs">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Withdrawal Limit</span>
            </div>
            <div className="mt-2">
              <div className="text-lg font-mono font-semibold text-white">
                ₹{minWithdrawalInr.toLocaleString()} INR
              </div>
              <div className="text-xs font-medium text-neutral-300 mt-0.5">
                ≈ {CURRENCIES[currency].symbol}{minLimitInActiveCurrency} {currency}
              </div>
            </div>
            <p className="text-[11px] text-neutral-400 font-normal mt-2 leading-relaxed">
              Minimum payout threshold for transfers to bank accounts, UPI, or PayPal.
            </p>
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="black-box-strong rounded-md p-6 sm:p-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-semibold text-lg text-white">
              Transaction History
            </h2>
            <p className="text-xs text-neutral-300 font-normal">
              Audit log of all deposits, order payments, seller payouts, and withdrawals.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-md black-subbox">
            {(['all', 'deposits', 'withdrawals', 'orders'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                  activeTab === tab
                    ? 'btn-navy text-white shadow-xs'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions Table / List */}
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-neutral-300 space-y-2">
            <div className="text-sm font-medium text-white">No transactions recorded yet.</div>
            <p className="text-xs text-neutral-400 font-normal max-w-sm mx-auto">
              When you deposit funds, purchase items, or withdraw money, every action will appear here with timestamps.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-red-950/60">
            {filteredTransactions.map((tx) => {
              const isCredit = tx.type === 'Deposit' || tx.type === 'Sale';
              const inUsd = tx.amountInr / CURRENCIES.INR.rate;
              return (
                <div
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-neutral-900/60 px-2 rounded-md transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/45'
                          : 'bg-rose-950/80 text-rose-400 border border-rose-500/45'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {tx.description || tx.type}
                      </div>
                      <div className="text-[11px] text-neutral-400 font-mono font-normal">
                        {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleString() : 'Just now'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-xs sm:text-sm font-semibold ${
                        isCredit ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {isCredit ? '+' : '-'}{formatInr(tx.amountInr)}
                    </div>
                    <div className="text-[10px] font-mono text-neutral-400 font-normal">
                      ≈ {formatPrice(inUsd)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="black-box-strong text-white rounded-md p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-neutral-900 border border-red-500/45 text-red-400 flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white">
                  Add Funds to Wallet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDepositModal(false)}
                className="text-neutral-400 hover:text-white p-1 font-medium"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              {depositError && (
                <div className="p-3 rounded-md bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-medium">
                  {depositError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1.5">
                  Select Quick Amount (INR)
                </label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[500, 1000, 2500, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`py-2 px-1 rounded-md text-xs font-mono font-medium transition-all ${
                        depositAmount === amt
                          ? 'btn-navy text-white shadow-xs'
                          : 'black-subbox text-neutral-200 hover:text-white'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1">
                  Or Custom Amount (INR)
                </label>
                <input
                  type="number"
                  min="50"
                  step="50"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Math.max(50, Number(e.target.value)))}
                  className="w-full black-input rounded-md px-4 py-2.5 text-sm font-mono font-medium text-white focus:outline-none"
                />
                <span className="text-[11px] font-mono text-neutral-400 font-normal mt-1 block">
                  Converted: {formatPrice(depositAmount / CURRENCIES.INR.rate)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1">
                  Note / Description
                </label>
                <input
                  type="text"
                  value={depositDesc}
                  onChange={(e) => setDepositDesc(e.target.value)}
                  maxLength={100}
                  className="w-full black-input rounded-md px-4 py-2 text-xs text-white font-normal focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isDepositing}
                  className="btn-navy w-full py-3 rounded-md text-white font-medium text-xs uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
                >
                  {isDepositing ? 'Processing Deposit...' : `Confirm Deposit of ₹${depositAmount.toLocaleString()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="black-box-strong text-white rounded-md p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-neutral-900 border border-red-500/45 text-red-400 flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-lg text-white">
                  Withdraw Funds
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="text-neutral-400 hover:text-white p-1 font-medium"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div className="p-3 rounded-md bg-amber-950/75 border border-amber-500/45 text-amber-200 text-xs flex items-center justify-between font-medium">
                <span>Minimum Withdrawal Limit:</span>
                <span className="font-mono font-semibold text-white">₹{minWithdrawalInr.toLocaleString()} INR</span>
              </div>

              {withdrawError && (
                <div className="p-3 rounded-md bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs font-medium">
                  {withdrawError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1">
                  Withdrawal Amount (INR) *
                </label>
                <input
                  type="number"
                  min={minWithdrawalInr}
                  max={balanceInr}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  className="w-full black-input rounded-md px-4 py-2.5 text-sm font-mono font-medium text-white focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 font-normal mt-1">
                  <span>Balance: {formatInr(balanceInr)}</span>
                  <span>≈ {formatPrice(withdrawAmount / CURRENCIES.INR.rate)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-neutral-200 mb-1">
                  Payout Destination (Bank Account, UPI ID, or PayPal) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={payoutDetails}
                  onChange={(e) => setPayoutDetails(e.target.value)}
                  placeholder="e.g. UPI: name@oksbi OR Bank: IFSC HDFC0000123, Acc #123456789"
                  maxLength={200}
                  className="w-full black-input rounded-md px-4 py-2 text-xs text-white font-normal placeholder:text-neutral-400 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isWithdrawing || balanceInr < minWithdrawalInr}
                  className="btn-navy w-full py-3 rounded-md text-white font-medium text-xs uppercase tracking-wider shadow-md transition-all disabled:opacity-50"
                >
                  {isWithdrawing
                    ? 'Submitting Request...'
                    : balanceInr < minWithdrawalInr
                    ? `Balance Below ₹${minWithdrawalInr} Limit`
                    : `Submit Withdrawal of ₹${withdrawAmount.toLocaleString()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

