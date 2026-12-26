export interface WhatsAppBillParams {
  phone: string;
  businessName: string;
  monthYear: string;
  customerName: string;
  totalLiters: number;
  absentDays: number;
  currentMonthTotal: number;
  previousPending: number;
  paidThisMonth: number;
  netPayable: number;
  upiId?: string | null;
}

/**
 * Normalizes an Indian mobile number to 91XXXXXXXXXX without '+' or leading zeros.
 * Preserves 10-digit numbers that legitimately start with "91" (e.g., 9123456789).
 */
export function sanitizeIndianPhone(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return `91${digits}`;
}

function formatRupees(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

function formatLiters(liters: number): string {
  const rounded = Math.round(liters * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function generateWhatsAppBillUrl(params: WhatsAppBillParams): string {
  const sanitizedPhone = sanitizeIndianPhone(params.phone);
  const business = params.businessName.trim() || "Doodhwala Dairy";

  const lines: string[] = [
    `*${business} — Milk Bill (${params.monthYear})*`,
    `Customer: ${params.customerName}`,
    `Total Milk: ${formatLiters(params.totalLiters)} L (Absent: ${params.absentDays} days)`,
    `Current Month: ₹${formatRupees(params.currentMonthTotal)}`,
  ];

  if (Math.round(params.previousPending * 100) !== 0) {
    lines.push(`Previous Pending: ₹${formatRupees(params.previousPending)}`);
  }

  if (params.paidThisMonth > 0) {
    lines.push(`Paid: ₹${formatRupees(params.paidThisMonth)}`);
  }

  lines.push(`*Net Payable: ₹${formatRupees(params.netPayable)}*`);

  const trimmedUpi = params.upiId?.trim();
  if (trimmedUpi && params.netPayable > 0) {
    const amountFixed = (Math.round(params.netPayable * 100) / 100).toFixed(2);
    const note = `Milk Bill ${params.monthYear} - ${params.customerName}`;
    const upiLink = `upi://pay?pa=${trimmedUpi}&pn=${encodeURIComponent(business)}&am=${amountFixed}&cu=INR&tn=${encodeURIComponent(note)}`;

    lines.push("");
    lines.push(`Pay via UPI: ${trimmedUpi}`);
    lines.push(upiLink);
  }

  lines.push("");
  lines.push("_Bill generated via DoodhHisab App_");

  const message = lines.join("\n");
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}
