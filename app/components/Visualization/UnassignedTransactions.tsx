'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Transaction } from '@/lib/types/transactions';

interface UnassignedTransactionsProps {
  transactions: Transaction[];
  dateRange: { startDate: Date; endDate: Date };
}

export default function UnassignedTransactions({ transactions, dateRange }: UnassignedTransactionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Filter for unassigned transactions (no category or empty category)
  const unassignedTxns = transactions.filter(
    (t) => t.date >= dateRange.startDate &&
           t.date <= dateRange.endDate &&
           (!t.category || t.category.trim() === '')
  );

  // If no unassigned transactions, don't render anything
  if (unassignedTxns.length === 0) {
    return null;
  }

  const totalAmount = unassignedTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <>
      {/* Alert Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2"
        style={{ background: '#7f1d1d', border: '1px solid #991b1b', color: 'white', height: '40px' }}
        title={`${unassignedTxns.length} unassigned ${unassignedTxns.length === 1 ? 'transaction' : 'transactions'} • $${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '0.9';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '1';
        }}
      >
        <span className="text-base">⚠️</span>
        <span>{unassignedTxns.length} Unassigned</span>
      </button>

      {/* Modal */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-24 pb-8 overflow-y-auto"
          style={{ zIndex: 9999 }}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="max-w-2xl w-full mx-4 p-6 rounded-lg"
            style={{ background: '#7f1d1d', border: '1px solid #991b1b' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl">⚠️</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-semibold text-white">Unassigned Transactions</h3>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-red-300 hover:text-white transition-colors"
                    aria-label="Close"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="text-sm text-red-200">
                  <div className="mb-2">
                    <span className="font-semibold">{unassignedTxns.length}</span> {unassignedTxns.length === 1 ? 'transaction' : 'transactions'} •
                    <span className="font-semibold ml-1">${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="text-xs text-red-300 italic mb-4">
                    Please categorize these transactions in Google Sheets to get an accurate readout.
                  </div>

                  {/* Transaction List */}
                  <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                    {unassignedTxns.map((txn, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded"
                        style={{ background: 'rgba(0, 0, 0, 0.2)' }}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-white font-medium">{txn.description || 'No description'}</div>
                            <div className="text-xs text-red-300 mt-1">
                              {txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              {txn.account && ` • ${txn.account}`}
                            </div>
                          </div>
                          <div className="text-white font-semibold">
                            ${Math.abs(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
