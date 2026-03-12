import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================
// DATE UTILITIES
// ============================================================
export function formatDate(date: string | Date): string {
  return format(new Date(date), "dd MMM yyyy");
}

export function formatDateShort(date: string | Date): string {
  return format(new Date(date), "dd/MM/yy");
}

export function formatRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function isToday(date: string | Date): boolean {
  const d = new Date(date);
  const today = new Date();
  return d.toDateString() === today.toDateString();
}

export function isFutureDate(date: string | Date): boolean {
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d > today;
}

// ============================================================
// CURRENCY
// ============================================================
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ============================================================
// FEE STATUS
// ============================================================
export function getFeeStatus(totalFee: number, feePaid: number): "paid" | "partial" | "pending" {
  if (feePaid >= totalFee) return "paid";
  if (feePaid > 0) return "partial";
  return "pending";
}

export function getFeeStatusLabel(status: "paid" | "partial" | "pending"): string {
  switch (status) {
    case "paid": return "Paid";
    case "partial": return "Partial";
    case "pending": return "Pending";
  }
}

// ============================================================
// TRIAL
// ============================================================
export function getTrialDaysLeft(trialEndsAt: string): number {
  return Math.max(0, differenceInDays(new Date(trialEndsAt), new Date()));
}

export function getTrialStatus(daysLeft: number): "normal" | "warning" | "danger" | "expired" {
  if (daysLeft <= 0) return "expired";
  if (daysLeft <= 3) return "danger";
  if (daysLeft <= 7) return "warning";
  return "normal";
}

// ============================================================
// ATTENDANCE
// ============================================================
export function getAttendancePercentage(present: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((present / total) * 100);
}

export function getAttendanceColor(percentage: number): string {
  if (percentage >= 75) return "text-green-600";
  if (percentage >= 50) return "text-amber-600";
  return "text-red-600";
}

// ============================================================
// SCORE
// ============================================================
export function getScoreColor(percentage: number): string {
  if (percentage >= 75) return "text-green-600 bg-green-50";
  if (percentage >= 50) return "text-amber-600 bg-amber-50";
  return "text-red-600 bg-red-50";
}

// ============================================================
// WHATSAPP
// ============================================================
export function generateFeeReminderMessage(
  parentName: string,
  instituteName: string,
  studentName: string,
  amount: number
): string {
  return `Dear ${parentName}, this is a reminder from ${instituteName} that fees of ${formatCurrency(amount)} are pending for ${studentName}. Please contact us at your earliest convenience.`;
}

export function generateReportCardMessage(
  studentName: string,
  instituteName: string,
  attendancePercent: number,
  attendanceDays: { present: number; total: number },
  tests: { name: string; marks: number; maxMarks: number; rank: number }[],
  feePaid: number,
  feePending: number,
  teacherName: string
): string {
  const testLines = tests
    .map((t) => `    • ${t.name}: ${t.marks}/${t.maxMarks} (Rank ${t.rank})`)
    .join("\n");

  return `📊 *Weekly Report - ${studentName}*
🏫 ${instituteName}

📅 Attendance: ${attendancePercent}% (${attendanceDays.present}/${attendanceDays.total} days)
📝 Tests this week:
${testLines}
💰 Fees: ${formatCurrency(feePaid)} paid${feePending > 0 ? `, ${formatCurrency(feePending)} pending` : ""}

— ${teacherName}, CoachStack`;
}

// ============================================================
// CLIPBOARD
// ============================================================
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ============================================================
// INDIAN STATES
// ============================================================
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
