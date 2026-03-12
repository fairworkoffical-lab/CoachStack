import { toast } from 'sonner';

const ERROR_MESSAGES: Record<string, string> = {
  attendance: "Couldn't save attendance. Please try again.",
  student: "Couldn't save student. Please try again.",
  batch: "Couldn't save batch. Please try again.",
  test: "Couldn't save test scores. Please try again.",
  fee: "Couldn't record payment. Please try again.",
  material: "Couldn't upload material. Please try again.",
  settings: "Couldn't save settings. Please try again.",
  default: 'Something went wrong. Please try again.',
};

export function handleSaveError(context: string, err?: unknown) {
  console.error(`[CoachStack] ${context} save failed:`, err);
  toast.error(ERROR_MESSAGES[context] ?? ERROR_MESSAGES.default);
}
