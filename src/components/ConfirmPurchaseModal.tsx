import React from 'react';
import { motion } from 'motion/react';
import {
  AcquaintFateIcon,
  GenshinCloseIcon,
  IntertwinedFateIcon,
  PrimogemIcon,
} from './icons/GenshinIcons';

interface ConfirmPurchaseModalProps {
  fatesMissing: number;
  primogemsNeeded: number;
  usesIntertwined: boolean;
  canAfford: boolean;
  currentPrimogems: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmPurchaseModal: React.FC<ConfirmPurchaseModalProps> = ({
  fatesMissing,
  primogemsNeeded,
  usesIntertwined,
  canAfford,
  currentPrimogems,
  onConfirm,
  onCancel,
}) => {
  const fateName = usesIntertwined ? 'Intertwined Fate' : 'Acquaint Fate';
  const plural = fatesMissing === 1 ? '' : 's';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-purchase-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1b]/70 backdrop-blur-[4px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[640px] rounded-[16px] bg-gradient-to-b from-[#3f4659] to-[#343b4d] border-[2px] border-[#d3bc8e]/80 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-[#d3bc8e]/30" />

        {/* Header */}
        <div className="relative flex items-center justify-between px-[32px] py-[20px] border-b border-[#d3bc8e]/25">
          <h2
            id="confirm-purchase-title"
            className="text-[24px] font-semibold text-[#f3ead8] tracking-wide"
          >
            {canAfford ? 'Purchase Confirmation' : 'Insufficient Primogems'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="w-[36px] h-[36px] rounded-full bg-[#ece5d8]/15 hover:bg-[#ece5d8]/25 text-[#f3ead8] flex items-center justify-center transition cursor-pointer"
          >
            <GenshinCloseIcon size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-[40px] py-[34px] text-center">
          <div className="flex items-center justify-center gap-[20px] mb-[24px]">
            <div className="flex flex-col items-center bg-[#282e3f] border border-[#d3bc8e]/45 rounded-[12px] px-[22px] py-[14px]">
              <PrimogemIcon size={40} />
              <span className="mt-[6px] text-[18px] font-semibold text-[#f4ede0]">
                {primogemsNeeded.toLocaleString()}
              </span>
            </div>
            <span className="text-[24px] font-bold text-[#d3bc8e]">→</span>
            <div className="flex flex-col items-center bg-[#282e3f] border border-[#d3bc8e]/45 rounded-[12px] px-[22px] py-[14px]">
              {usesIntertwined ? (
                <IntertwinedFateIcon size={40} />
              ) : (
                <AcquaintFateIcon size={40} />
              )}
              <span className="mt-[6px] text-[18px] font-semibold text-[#f4ede0]">
                ×{fatesMissing}
              </span>
            </div>
          </div>

          {canAfford ? (
            <p className="text-[20px] leading-[1.55] text-[#ece5d8]">
              An additional{' '}
              <span className="text-[#f5cf74] font-semibold">{fatesMissing}</span>{' '}
              {fateName}
              {plural} {fatesMissing === 1 ? 'is' : 'are'} needed. Purchase with{' '}
              <span className="text-[#7fd4ff] font-semibold">
                {primogemsNeeded.toLocaleString()}
              </span>{' '}
              Primogems?
            </p>
          ) : (
            <p className="text-[19px] leading-[1.55] text-[#ece5d8]">
              An additional{' '}
              <span className="text-[#f5cf74] font-semibold">{fatesMissing}</span>{' '}
              {fateName}
              {plural} ({primogemsNeeded.toLocaleString()} Primogems) needed, but
              you currently have{' '}
              <span className="text-[#ff8f8f] font-semibold">
                {currentPrimogems.toLocaleString()}
              </span>{' '}
              Primogems.
            </p>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-center gap-[24px] px-[32px] pb-[28px]">
          <button
            type="button"
            onClick={onCancel}
            className="h-[50px] min-w-[200px] rounded-full bg-[#4a5268] hover:bg-[#576079] text-[#f4ede0] border border-[#d3bc8e]/45 text-[18px] font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          {canAfford && (
            <button
              type="button"
              onClick={onConfirm}
              className="gi-pill-btn h-[50px] min-w-[200px] rounded-full text-[18px] font-semibold cursor-pointer"
            >
              Confirm
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
