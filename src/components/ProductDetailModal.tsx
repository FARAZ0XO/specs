import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LENS_OPTIONS } from '../data/frames';
import type { FrameProduct, LensOptionId } from '../types/eyewear';
import { formatPKR } from '../utils/pricing';
import { FrameArtwork } from './FrameArtwork';

interface ProductDetailModalProps {
  frame: FrameProduct | null;
  initialColorwayId?: string;
  onClose: () => void;
  onAddToBag: (
    frame: FrameProduct,
    colorwayId: string,
    lensOptionId: LensOptionId,
  ) => void;
}

export function ProductDetailModal({
  frame,
  initialColorwayId,
  onClose,
  onAddToBag,
}: ProductDetailModalProps) {
  const [colorwayId, setColorwayId] = useState<string>('');
  const [lensOptionId, setLensOptionId] =
    useState<LensOptionId>('single-vision');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!frame) return;
    setColorwayId(initialColorwayId ?? frame.colorways[0].id);
    setLensOptionId(
      frame.category === 'Sunglasses'
        ? 'polarized-sun'
        : frame.category === 'Blue-Light'
          ? 'blue-light'
          : 'single-vision',
    );
    setImgFailed(false);
  }, [frame, initialColorwayId]);

  if (!frame) return null;

  const activeColorway =
    frame.colorways.find((c) => c.id === colorwayId) ?? frame.colorways[0];
  const selectedLens =
    LENS_OPTIONS.find((l) => l.id === lensOptionId) ?? LENS_OPTIONS[0];
  const totalUnitPrice = frame.price + selectedLens.priceAdd;
  const showPhoto =
    Boolean(frame.image) &&
    !imgFailed &&
    activeColorway.id === frame.colorways[0].id;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
    >
      <div className="bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[#E5E7EB] shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
          <div className="text-xs text-[#6B7280]">
            <span>{frame.brand}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono">{frame.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close frame details"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F4F5F6] hover:text-[#111315] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
          {/* Left Visual & Specs */}
          <div className="md:col-span-5 space-y-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F4F5F6] border border-[#E5E7EB] flex items-center justify-center">
              {showPhoto ? (
                <img
                  src={frame.image}
                  alt={`${frame.name} in ${activeColorway.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-6 w-full flex flex-col items-center">
                  <FrameArtwork
                    style={frame.style}
                    material={frame.material}
                    colorway={activeColorway}
                    tint={selectedLens.defaultTint}
                    className="w-full max-w-[230px]"
                  />
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F4F5F6] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Dimensions</span>
                <span className="font-mono font-medium text-[#111315] tabular-nums">
                  {frame.measurements.lensWidth}-
                  {frame.measurements.bridgeWidth}-
                  {frame.measurements.templeLength} mm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Weight</span>
                <span className="font-mono font-medium text-[#111315] tabular-nums">
                  {frame.weightGrams} g
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5563]">Best for Face Shapes</span>
                <span className="font-medium text-[#111315]">
                  {frame.faceShapes.join(', ')}
                </span>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="md:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-medium text-[#6B7280]">
                  {frame.material} · {frame.style} · {frame.category}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-4">
                  <h2
                    id="pdp-title"
                    className="font-display text-2xl font-bold text-[#111315]"
                  >
                    {frame.name}
                  </h2>
                  <span className="font-mono text-lg font-semibold text-[#111315] tabular-nums shrink-0">
                    {formatPKR(totalUnitPrice)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                  {frame.description}
                </p>
              </div>

              {/* Colorway Selection */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#111315]">
                  Finish: <span className="text-[#4B5563]">{activeColorway.name}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {frame.colorways.map((cw) => {
                    const selected = cw.id === activeColorway.id;
                    return (
                      <button
                        key={cw.id}
                        type="button"
                        onClick={() => setColorwayId(cw.id)}
                        className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#1E3A5F] bg-[#F4F5F6] text-[#111315]'
                            : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#9CA3AF]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: cw.hex }}
                        />
                        <span>{cw.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lens Selection */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#111315]">
                  Select Lens Package
                </p>
                <div className="space-y-2">
                  {LENS_OPTIONS.map((option) => {
                    const active = option.id === lensOptionId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setLensOptionId(option.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          active
                            ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.04]'
                            : 'border-[#E5E7EB] bg-white hover:border-[#9CA3AF]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                              active
                                ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                                : 'border-[#9CA3AF]'
                            }`}
                          >
                            {active && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <div>
                            <p className="text-xs sm:text-sm font-medium text-[#111315]">
                              {option.label}
                            </p>
                            <p className="text-xs text-[#4B5563]">
                              {option.description}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-medium text-[#111315] tabular-nums shrink-0">
                          {option.priceAdd === 0
                            ? 'Included'
                            : `+${formatPKR(option.priceAdd)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#4B5563]">Total Frame &amp; Lens</p>
                <p className="font-mono text-base font-bold text-[#111315] tabular-nums">
                  {formatPKR(totalUnitPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToBag(frame, activeColorway.id, lensOptionId);
                  onClose();
                }}
                className="min-h-[44px] px-6 py-2.5 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] transition-colors cursor-pointer"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
