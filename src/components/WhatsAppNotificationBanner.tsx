import React from 'react';
import { ArrowRight, MessageCircle, X } from 'lucide-react';
import { WhatsAppNotification } from '../types/domain';

interface WhatsAppNotificationBannerProps {
  notification: WhatsAppNotification;
  onOpenInDistributor: (notification: WhatsAppNotification) => void;
  onDismiss: (id: string) => void;
}

export const WhatsAppNotificationBanner: React.FC<WhatsAppNotificationBannerProps> = ({
  notification,
  onOpenInDistributor,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-md overflow-hidden rounded-2xl border border-emerald-700/20 bg-white shadow-2xl shadow-slate-900/15 sm:left-auto sm:w-full"
    >
      {/* WhatsApp-style header bar */}
      <div className="flex items-center justify-between bg-[#075E54] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-white">
            <MessageCircle className="h-3.5 w-3.5 fill-current" />
          </span>
          <span className="text-xs font-semibold tracking-wide">
            VoiceInn WhatsApp Alert • Just now
          </span>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(notification.id)}
          aria-label="Dismiss notification"
          className="rounded-md p-1 text-white/80 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Chat bubble body */}
      <div className="bg-[#ECE5DD] p-3.5">
        <div className="rounded-xl rounded-tl-none bg-white p-3.5 shadow-sm">
          <p className="text-sm font-bold text-slate-900">
            New order received from {notification.shopkeeperName}.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">{notification.orderNumber}:</span>{' '}
            {notification.summary}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <span className="text-[11px] font-medium text-slate-400">
              {notification.itemCount} item{notification.itemCount > 1 ? 's' : ''} • Tap to review
            </span>
            <button
              type="button"
              onClick={() => onOpenInDistributor(notification)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#128C7E] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#075E54]"
            >
              <span>Open in Distributor Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
