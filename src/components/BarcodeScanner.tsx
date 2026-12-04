"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  onScan: (code: string) => void;
};

export default function BarcodeScanner({ onScan }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scannerRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const lastScanRef = useRef<string>("");
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    let mounted = true;
    let html5QrCode: any;

    async function start() {
      try {
        const mod = await import("html5-qrcode");
        if (!mounted) return;
        const { Html5QrcodeScanner, Html5QrcodeSupportedFormats } = mod as any;
        const formats = [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.ITF,
          Html5QrcodeSupportedFormats.QR_CODE,
        ].filter(Boolean);

        const scanner = new Html5QrcodeScanner(
          "reader",
          {
            fps: 10,
            qrbox: { width: 250, height: 160 },
            rememberLastUsedCamera: true,
            supportedScanTypes: [0, 1], // SCAN_TYPE_CAMERA, SCAN_TYPE_FILE
            formatsToSupport: formats.length ? formats : undefined,
          },
          false
        );
        html5QrCode = scanner;
        scannerRef.current = scanner;
        scanner.render(
          (decodedText: string) => {
            const now = Date.now();
            if (decodedText === lastScanRef.current && now - lastTimeRef.current < 3000) return;
            lastScanRef.current = decodedText;
            lastTimeRef.current = now;
            onScan(decodedText);
          },
          (_err: any) => {
            // ignore scan misses
          }
        );
        setReady(true);
      } catch (e: any) {
        console.error(e);
        setError(
          e?.message?.includes("secure") || e?.name === "NotAllowedError"
            ? "Camera access was blocked. Please allow camera permission or use manual entry."
            : "Could not start the camera scanner. You can enter the barcode manually below."
        );
      }
    }

    start();

    return () => {
      mounted = false;
      try {
        const s = scannerRef.current || html5QrCode;
        if (s && s.clear) {
          s.clear().catch(() => {});
        }
      } catch {}
    };
  }, [onScan]);

  return (
    <div className="w-full">
      {error && (
        <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {error}
        </div>
      )}
      <div
        id="reader"
        ref={containerRef}
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 ${ready ? "" : "min-h-[280px] animate-pulse"}`}
      />
      <p className="mt-2 text-center text-xs text-slate-500">
        Tip: Hold the barcode steady in good light. You can also upload a barcode image.
      </p>
    </div>
  );
}
