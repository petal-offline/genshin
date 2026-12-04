import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  STARDUST_MONTHLY_CAP,
  STARDUST_PER_FATE,
  STARGLITTER_PER_FATE,
  getMaxShopPurchasable,
  getShopRemainingCap,
  type FateKind,
  type ShopTab,
} from '../engine/gacha';
import type { SimulatorState } from '../types/gacha';
import {
  AcquaintFateIcon,
  GenshinCloseIcon,
  IntertwinedFateIcon,
  StardustIcon,
  StarglitterIcon,
} from './icons/GenshinIcons';

interface ShopModalProps {
  state: SimulatorState;
  onPurchase: (shopTab: ShopTab, fateKind: FateKind, quantity: number) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  state,
  onPurchase,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ShopTab>('starglitter');
  const [selectedFate, setSelectedFate] = useState<FateKind | null>(null);
  const [quantity, setQuantity] = useState(1);

  const unitCost =
    activeTab === 'starglitter' ? STARGLITTER_PER_FATE : STARDUST_PER_FATE;

  const openQuantityModal = (kind: FateKind) => {
    const max = getMaxShopPurchasable(state, activeTab, kind);
    setSelectedFate(kind);
    setQuantity(max > 0 ? 1 : 0);
  };

  const selectedMax = selectedFate
    ? getMaxShopPurchasable(state, activeTab, selectedFate)
    : 0;

  const handleConfirmExchange = () => {
    if (!selectedFate || quantity <= 0 || quantity > selectedMax) return;
    onPurchase(activeTab, selectedFate, quantity);
    setSelectedFate(null);
  };

  const items: {
    kind: FateKind;
    name: string;
    description: string;
  }[] = [
    {
      kind: 'intertwined',
      name: 'Intertwined Fate',
      description:
        'A fateful stone that connects dreams. Its glimmers can entwine fates and connect dreams, just as how its glimmer links stars into the shape of a heart\'s desire.',
    },
    {
      kind: 'acquaint',
      name: 'Acquaint Fate',
      description:
        'A seed that lights up the night. No matter the distance apart, guided by the stone\'s glimmer, the fated will meet under the stars.',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paimon-shop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090d1b]/76 backdrop-blur-[5px]"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[1140px] h-[680px] rounded-[18px] bg-gradient-to-b from-[#2f364b] to-[#23293a] border-[2px] border-[#d3bc8e]/80 shadow-[0_28px_80px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-[36px] py-[22px] bg-[#1e2436] border-b border-[#d3bc8e]/30">
          <div className="flex items-center gap-[24px]">
            <h2
              id="paimon-shop-title"
              className="text-[28px] font-bold text-[#f3ead8] tracking-wide"
            >
              Paimon&apos;s Bargains
            </h2>
            <div className="flex items-center gap-[10px]">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'starglitter'}
                onClick={() => {
                  setActiveTab('starglitter');
                  setSelectedFate(null);
                }}
                className={`px-[20px] py-[8px] rounded-full text-[16px] font-semibold transition cursor-pointer ${
                  activeTab === 'starglitter'
                    ? 'bg-[#ece5d8] text-[#353d50] shadow'
                    : 'bg-[#323a52] text-[#cfd5e6] hover:bg-[#3f4966]'
                }`}
              >
                Starglitter Exchange
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'stardust'}
                onClick={() => {
                  setActiveTab('stardust');
                  setSelectedFate(null);
                }}
                className={`px-[20px] py-[8px] rounded-full text-[16px] font-semibold transition cursor-pointer ${
                  activeTab === 'stardust'
                    ? 'bg-[#ece5d8] text-[#353d50] shadow'
                    : 'bg-[#323a52] text-[#cfd5e6] hover:bg-[#3f4966]'
                }`}
              >
                Stardust Exchange
              </button>
            </div>
          </div>

          <div className="flex items-center gap-[16px]">
            <div className="gi-currency-chip flex items-center gap-[8px] h-[40px] rounded-full px-[16px]">
              <StarglitterIcon size={20} />
              <span className="text-[17px] font-semibold text-[#f6f1e4]">
                {state.currencies.starglitter.toLocaleString()}
              </span>
            </div>
            <div className="gi-currency-chip flex items-center gap-[8px] h-[40px] rounded-full px-[16px]">
              <StardustIcon size={20} />
              <span className="text-[17px] font-semibold text-[#f6f1e4]">
                {state.currencies.stardust.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Paimon's Bargains"
              className="w-[42px] h-[42px] rounded-full bg-[#ece5d8] text-[#353d50] hover:bg-white flex items-center justify-center transition cursor-pointer"
            >
              <GenshinCloseIcon size={20} />
            </button>
          </div>
        </div>

        {/* Item Grid */}
        <div className="flex-1 p-[38px] grid grid-cols-2 gap-[28px] content-start">
          {items.map((item) => {
            const remaining = getShopRemainingCap(state, activeTab, item.kind);
            const maxBuy = getMaxShopPurchasable(state, activeTab, item.kind);
            const soldOut = remaining !== null && remaining <= 0;

            return (
              <button
                key={item.kind}
                type="button"
                disabled={soldOut}
                onClick={() => openQuantityModal(item.kind)}
                className={`group relative flex items-center gap-[24px] p-[24px] rounded-[14px] text-left border-2 transition ${
                  soldOut
                    ? 'bg-[#212738]/70 border-[#6e7488]/30 opacity-60 cursor-not-allowed'
                    : 'bg-gradient-to-br from-[#39425a] to-[#2b3246] border-[#d3bc8e]/50 hover:border-[#f5d58c] hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)] cursor-pointer'
                }`}
              >
                <div className="w-[104px] h-[104px] rounded-[14px] bg-gradient-to-b from-[#d19a47]/35 to-[#3d2e1b]/70 border border-[#f2d084]/60 flex items-center justify-center shrink-0">
                  {item.kind === 'intertwined' ? (
                    <IntertwinedFateIcon size={72} />
                  ) : (
                    <AcquaintFateIcon size={72} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[22px] font-bold text-[#faf4e8]">
                    {item.name}
                  </div>
                  <p className="text-[14px] text-[#c7cee0] mt-[6px] line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-[14px] flex items-center justify-between">
                    <div className="flex items-center gap-[8px] bg-[#1d2334] px-[14px] py-[6px] rounded-full border border-[#d3bc8e]/40">
                      {activeTab === 'starglitter' ? (
                        <StarglitterIcon size={18} />
                      ) : (
                        <StardustIcon size={18} />
                      )}
                      <span className="text-[17px] font-bold text-[#f7eedb]">
                        {unitCost}
                      </span>
                    </div>

                    <div className="text-[14px] font-semibold">
                      {remaining === null ? (
                        <span className="text-[#d3bc8e]">Unlimited</span>
                      ) : soldOut ? (
                        <span className="text-[#ef8a8a]">Monthly Limit Reached (0/{STARDUST_MONTHLY_CAP})</span>
                      ) : (
                        <span className="text-[#9be6b2]">
                          Monthly Remaining: {remaining}/{STARDUST_MONTHLY_CAP}
                        </span>
                      )}
                    </div>
                  </div>
                  {!soldOut && maxBuy === 0 && (
                    <div className="mt-[6px] text-[12px] text-[#f0a2a2]">
                      Insufficient {activeTab === 'starglitter' ? 'Masterless Starglitter' : 'Masterless Stardust'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quantity Slider Sub-Modal */}
        {selectedFate && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#090d1a]/75 backdrop-blur-[3px]">
            <div className="w-[560px] rounded-[16px] bg-gradient-to-b from-[#40485e] to-[#32394c] border-2 border-[#d3bc8e]/80 p-[30px] shadow-2xl">
              <div className="flex items-center justify-between mb-[20px]">
                <h3 className="text-[22px] font-bold text-[#f6efe2]">
                  Exchange{' '}
                  {selectedFate === 'intertwined'
                    ? 'Intertwined Fate'
                    : 'Acquaint Fate'}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedFate(null)}
                  aria-label="Close quantity selector"
                  className="w-[34px] h-[34px] rounded-full bg-white/10 hover:bg-white/20 text-[#f3ead8] flex items-center justify-center cursor-pointer"
                >
                  <GenshinCloseIcon size={16} />
                </button>
              </div>

              <div className="flex items-center justify-center gap-[18px] py-[16px] bg-[#262d3e] rounded-[12px] border border-[#d3bc8e]/35 mb-[22px]">
                {selectedFate === 'intertwined' ? (
                  <IntertwinedFateIcon size={54} />
                ) : (
                  <AcquaintFateIcon size={54} />
                )}
                <div>
                  <div className="text-[20px] font-bold text-[#faf5ea]">
                    Quantity: {quantity}
                  </div>
                  <div className="flex items-center gap-[6px] text-[15px] text-[#e3d2ab] mt-[4px]">
                    <span>Total Cost:</span>
                    {activeTab === 'starglitter' ? (
                      <StarglitterIcon size={18} />
                    ) : (
                      <StardustIcon size={18} />
                    )}
                    <span className="font-bold">
                      {(quantity * unitCost).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls: - / slider / + / Max */}
              <div className="flex items-center gap-[12px] mb-[26px]">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-[40px] h-[40px] rounded-full bg-[#ece5d8] text-[#353d50] font-bold text-[22px] disabled:opacity-40 cursor-pointer"
                >
                  -
                </button>
                <input
                  type="range"
                  aria-label="Exchange quantity"
                  min={selectedMax > 0 ? 1 : 0}
                  max={Math.max(1, selectedMax)}
                  value={quantity}
                  disabled={selectedMax <= 0}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="flex-1 accent-[#e3c37f] cursor-pointer"
                />
                <button
                  type="button"
                  disabled={quantity >= selectedMax}
                  onClick={() =>
                    setQuantity((q) => Math.min(selectedMax, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-[40px] h-[40px] rounded-full bg-[#ece5d8] text-[#353d50] font-bold text-[22px] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  disabled={selectedMax <= 0}
                  onClick={() => setQuantity(selectedMax)}
                  className="px-[14px] h-[40px] rounded-full bg-[#4c556e] hover:bg-[#5b6582] text-[#f5efe2] text-[14px] font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Max
                </button>
              </div>

              <div className="flex items-center justify-center gap-[18px]">
                <button
                  type="button"
                  onClick={() => setSelectedFate(null)}
                  className="h-[46px] min-w-[170px] rounded-full bg-[#4a5268] hover:bg-[#59627b] text-[#f4ede0] font-semibold text-[16px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={selectedMax <= 0 || quantity <= 0}
                  onClick={handleConfirmExchange}
                  className="gi-pill-btn h-[46px] min-w-[170px] rounded-full font-semibold text-[16px] disabled:opacity-45 cursor-pointer"
                >
                  Exchange
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
