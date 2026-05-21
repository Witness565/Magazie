import { useState, useEffect, useRef } from "react";
import { ArticolScanat } from "../types";
import { decodeBarcode } from "../utils/barcodeDecoder";

/**
 * Custom hook for handling barcode scanner input
 */
export const useBarcodeScanner = (isEnabled: boolean = true) => {
  const [scannedArticles, setScannedArticles] = useState<ArticolScanat[]>([]);
  const barcodeBufferRef = useRef<string>("");

  useEffect(() => {
    if (!isEnabled) return;

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const scannedBarcode = barcodeBufferRef.current.trim();
        if (scannedBarcode !== "") {
          setScannedArticles((prev) => {
            // Check for duplicate barcode
            if (prev.some((articol) => articol.Id === scannedBarcode)) {
              console.log("Duplicate barcode ignored:", scannedBarcode);
              return prev;
            }
            console.log("Scanned barcode:", scannedBarcode);

            // Decode barcode
            const articolScanat = decodeBarcode(scannedBarcode);
            return [...prev, articolScanat];
          });
          barcodeBufferRef.current = ""; // Clear buffer after scanning
        }
      } else {
        if (e.key.length === 1) {
          // Add keyboard characters to barcode buffer (ignore special keys)
          barcodeBufferRef.current += e.key;
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isEnabled]);

  const removeArticle = (id: string) => {
    setScannedArticles((prev) => prev.filter((a) => a.Id !== id));
  };

  const clearArticles = () => {
    setScannedArticles([]);
  };

  const addArticle = (articol: ArticolScanat) => {
    setScannedArticles((prev) => {
      // Check for duplicate
      if (prev.some((a) => a.Id === articol.Id)) {
        console.log("Duplicate article ignored:", articol.Id);
        return prev;
      }
      return [...prev, articol];
    });
  };

  return { scannedArticles, removeArticle, clearArticles, addArticle };
};
