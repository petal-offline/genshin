import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { BannerPoolType, WishHistoryRecord } from '../types/gacha';
import { GenshinCloseIcon } from './icons/GenshinIcons';

interface HistoryModalProps {
  history: WishHistoryRecord[];
  initialPool: BannerPoolType;
  onClose: () => void;
}

const ITEMS_PER_PAGE = 5;

const POOL_OPTIONS: { value: BannerPoolType; label: string }[] = [
  { value: 'character', label: 'Character Event Wish' },
  { value: 'weapon', label: 'Weapon Event Wish' },
  { value: 'standard', label: 'Standard Wish' },
];

function formatGenshinTimestamp(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  history,
  initialPool,
  onClose,
}) => {
  const [poolFilter, setPoolFilter] = useState<BannerPoolType>(initialPool);
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => history.filter((record) => record.pool === poolFilter),
    [history, poolFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-history-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1b]/74 backdrop-blur-[4px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[1080px] h-[680px] rounded-[16px] bg-[#ede7da] text-[#4c473e] border-[3px] border-[#d3bc8e] shadow-[0_28px_80px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-[8px] rounded-[10px] border border-[#c6b595]" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-[42px] pt-[28px] pb-[18px] border-b border-[#d5c8b0]">
          <div className="flex items-center gap-[20px]">
            <h2
              id="wish-history-title"
              className="text-[28px] font-bold text-[#4a4337]"
            >
              Wish History
            </h2>

            <div className="flex items-center gap-[10px]">
              <label
                htmlFor="history-pool-select"
                className="text-[16px] font-semibold text-[#6e6658]"
              >
                Select Wish Type:
              </label>
              <select
                id="history-pool-select"
                value={poolFilter}
                onChange={(e) => {
                  setPoolFilter(e.target.value as BannerPoolType);
                  setPage(1);
                }}
                className="h-[42px] px-[16px] rounded-[8px] bg-[#e2dac8] border border-[#bfb094] text-[#3d382f] text-[16px] font-semibold focus:outline-2 focus:outline-[#b89552] cursor-pointer"
              >
                {POOL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wish History"
            className="w-[40px] h-[40px] rounded-full bg-[#d8ceba] hover:bg-[#cbc0aa] text-[#4a4337] flex items-center justify-center transition cursor-pointer"
          >
            <GenshinCloseIcon size={18} />
          </button>
        </div>

        {/* Table Body */}
        <div className="relative z-10 flex-1 px-[42px] py-[24px] flex flex-col justify-between">
          <div className="overflow-hidden rounded-[8px] border border-[#cec1a9] bg-[#f5f0e4]">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#e3dac7] text-[#595246] text-[16px] font-semibold border-b border-[#cec1a9]">
                  <th className="py-[14px] px-[20px] w-[150px]">Item Type</th>
                  <th className="py-[14px] px-[20px]">Item Name</th>
                  <th className="py-[14px] px-[20px] w-[260px]">Wish Type</th>
                  <th className="py-[14px] px-[20px] w-[220px]">Time Received</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-[120px] text-center text-[18px] text-[#857c6d]"
                    >
                      No wish records for this banner yet.
                    </td>
                  </tr>
                ) : (
                  pageItems.map((row) => {
                    const nameColor =
                      row.rarity === 5
                        ? 'text-[#bd6932] font-bold'
                        : row.rarity === 4
                          ? 'text-[#9b4dca] font-semibold'
                          : 'text-[#555046]';

                    return (
                      <tr
                        key={row.id}
                        className="border-b border-[#e4dbc8] last:border-b-0 text-[16px] hover:bg-[#ebe4d4]/70"
                      >
                        <td className="py-[16px] px-[20px] text-[#6d6558]">
                          {row.category === 'character' ? 'Character' : 'Weapon'}
                        </td>
                        <td className={`py-[16px] px-[20px] ${nameColor}`}>
                          {row.itemName} ({row.rarity}-Star)
                          {row.isCapturingRadiance && (
                            <span className="ml-[8px] text-[13px] text-[#c74f98] font-semibold">
                              · Capturing Radiance
                            </span>
                          )}
                        </td>
                        <td className="py-[16px] px-[20px] text-[#686054]">
                          {row.bannerName}
                        </td>
                        <td className="py-[16px] px-[20px] text-[#686054] tabular-nums">
                          {formatGenshinTimestamp(row.timestamp)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between pt-[18px]">
            <div className="text-[15px] text-[#756d5f]">
              Showing {filtered.length} total record{filtered.length === 1 ? '' : 's'}
            </div>

            <div className="flex items-center gap-[16px]">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-[40px] px-[18px] rounded-[8px] bg-[#dfd6c3] hover:bg-[#d3c8b2] text-[#4a4337] font-semibold text-[15px] disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <span className="text-[17px] font-bold text-[#4a4337] min-w-[90px] text-center">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-[40px] px-[18px] rounded-[8px] bg-[#dfd6c3] hover:bg-[#d3c8b2] text-[#4a4337] font-semibold text-[15px] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
