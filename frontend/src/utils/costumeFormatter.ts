import { ArticolScanat } from "../types";

/**
 * Formats costume name to include both costume type and completion status
 * Example: "Costum Oltenia - Albituri", "Costum Resita - Costum Complet"
 * 
 * @param articol - The article object with Nume and TipCostum properties
 * @returns Formatted costume name string
 */
export const formatCostumeName = (articol: ArticolScanat): string => {
  if (!articol.Nume) {
    return "";
  }
  
  if (!articol.TipCostum) {
    return articol.Nume;
  }
  
  return `${articol.Nume} - ${articol.TipCostum}`;
};
