import { ArticolScanat } from "../types";
import { COSTUME_CODE_MAP, GENDER_CODE_MAP, COSTUME_TYPE_MAP, CostumeGender } from "../constants/costumeTypes";

/**
 * Decodes a barcode into an article object
 * Example barcode: "1RES1200"
 * Format: [Gender Code][Costume Code][Number][Type Code]
 * - Position 0: Gender (1=Baiat, 2=Fata)
 * - Position 1-3: Costume code (RES, LUN, OLT)
 * - Position 4-5: Costume number (01-99)
 * - Position 6-7: Costume type (00=Complet, 01=Albituri, 02=Accesorii)
 * 
 * @param codBare - The barcode string to decode
 * @returns Decoded article object
 */
export const decodeBarcode = (codBare: string): ArticolScanat => {
  const articolScanat: ArticolScanat = {
    Id: codBare,
    Nume: "",
    Numar: -1,
    Gen: "",
    TipCostum: "",
  };

  const genderCode = codBare[0];
  const costumeCode = codBare.slice(1, 4).toUpperCase();
  const costumeNumber = parseInt(codBare.slice(4, 6));
  const costumeTypeCode = codBare.slice(6, 8);

  // Decode gender
  articolScanat.Gen = GENDER_CODE_MAP[genderCode] || CostumeGender.UNIVERSAL;

  // Decode costume type
  articolScanat.Nume = COSTUME_CODE_MAP[costumeCode] || "";

  articolScanat.Numar = costumeNumber;

  // Decode costume type (last 2 digits)
  articolScanat.TipCostum = COSTUME_TYPE_MAP[costumeTypeCode] || "";

  return articolScanat;
};
