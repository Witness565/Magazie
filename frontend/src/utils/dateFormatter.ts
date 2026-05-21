/**
 * Formats a date string to Romanian locale format
 * @param dateString - ISO date string
 * @returns Formatted date string (DD.MM.YYYY HH:MM)
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString("ro-RO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Formats a date string to short Romanian locale format (date only)
 * @param dateString - ISO date string
 * @returns Formatted date string (DD.MM.YYYY)
 */
export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("ro-RO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};
