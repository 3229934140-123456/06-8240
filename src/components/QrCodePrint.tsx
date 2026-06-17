import { QRCodeCanvas } from 'qrcode.react';
import { Printer, X } from 'lucide-react';
import { useRef } from 'react';
import type { Asset } from '@/types';
import { formatDate, formatCurrency } from '@/utils/helpers';
import { getCategoryLabel } from '@/utils/constants';

interface Props {
  asset: Asset;
  onClose: () => void;
}

export default function QrCodePrint({ asset, onClose }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  const labelInfoLines = [
    `品类：${getCategoryLabel(asset.category)}`,
    `型号：${asset.model}`,
    `购置日期：${formatDate(asset.purchaseDate)}`,
    `价值：${formatCurrency(asset.value)}`,
    `所在位置：${asset.location}`,
  ];
  const labelInfoHtml = labelInfoLines.join('<br/>');

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !printRef.current) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>资产二维码标签 - ${asset.code}</title>
          <style>
            @page { size: 80mm 60mm; margin: 0; }
            body { margin: 0; padding: 6mm; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
            .label { width: 68mm; text-align: center; }
            .title { font-size: 13px; font-weight: bold; margin-bottom: 3px; }
            .qr-wrap { display: flex; justify-content: center; margin-bottom: 3px; }
            .code { font-size: 11px; font-family: monospace; margin-bottom: 4px; color: #333; font-weight: 600; }
            .info { font-size: 9px; color: #555; line-height: 1.5; text-align: left; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="label">
            <div class="title">${asset.name}</div>
            <div class="qr-wrap">${printRef.current.querySelector('canvas')?.outerHTML || ''}</div>
            <div class="code">${asset.code}</div>
            <div class="info">${labelInfoHtml}</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-xl w-[440px] animate-slide-up">
        <div className="card-header flex items-center justify-between">
          <h3 className="font-semibold text-neutral-800">二维码标签打印</h3>
          <button onClick={onClose} className="p-1 hover:bg-neutral-100 rounded-lg">
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>
        <div className="card-body">
          <div ref={printRef} className="flex flex-col items-center p-6 bg-neutral-50 rounded-xl border border-dashed border-neutral-300">
            <p className="text-base font-semibold text-neutral-800 mb-2">{asset.name}</p>
            <div className="bg-white p-3 rounded-lg shadow-sm mb-3">
              <QRCodeCanvas value={asset.qrCodeData} size={140} level="M" />
            </div>
            <p className="font-mono text-sm text-primary-700 font-semibold">{asset.code}</p>
            <div className="mt-3 text-xs text-neutral-500 space-y-1">
              {labelInfoLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
          <div className="mt-5 flex gap-3 justify-end">
            <button onClick={onClose} className="btn-secondary">
              关闭
            </button>
            <button onClick={handlePrint} className="btn-primary">
              <Printer className="w-4 h-4" />
              打印标签
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
