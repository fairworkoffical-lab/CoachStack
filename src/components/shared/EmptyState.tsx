import { Button } from '@/components/ui/button';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionHref }: EmptyStateProps) {
  const ActionButton = () => {
    if (!actionLabel) return null;
    if (actionHref) {
      return (
        <a href={actionHref}>
          <Button className="bg-[#1A56DB] hover:bg-[#1245B4] text-white mt-4">
            {actionLabel} →
          </Button>
        </a>
      );
    }
    return (
      <Button onClick={onAction} className="bg-[#1A56DB] hover:bg-[#1245B4] text-white mt-4">
        {actionLabel} →
      </Button>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-[#EFF6FF] flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-[#93C5FD]" />
      </div>
      <h3 className="text-lg font-semibold text-[#0F172A] mb-1">{title}</h3>
      <p className="text-sm text-[#475569] max-w-sm">{description}</p>
      <ActionButton />
    </div>
  );
}
