import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Order, OrderItem } from '../../types/database';
import { useBrand } from '../../context/BrandContext';
import { formatPaiseSimple } from '../../utils/currency';
import { downloadInvoicePdf, printInvoicePdf } from '../../utils/invoice';
import { generateWhatsAppOrderUrl } from '../../utils/whatsapp';
import { dataService } from '../../lib/dataService';
import {
  CheckCircle2,
  Download,
  Printer,
  MessageCircle,
  Share2,
  Check,
} from 'lucide-react';

interface OrderInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  items: OrderItem[];
  customerName: string;
  customerCode: string;
  customerPhone: string;
  previousBalancePaise: number;
  promoConsumedPaise: number;
  paidConsumedPaise: number;
  remainingBalancePaise: number;
}

export const OrderInvoiceModal: React.FC<OrderInvoiceModalProps> = ({
  isOpen,
  onClose,
  order,
  items,
  customerName,
  customerCode,
  customerPhone,
  previousBalancePaise,
  promoConsumedPaise,
  paidConsumedPaise,
  remainingBalancePaise,
}) => {
  const { settings } = useBrand();
  const [waSentConfirmed, setWaSentConfirmed] = useState(false);

  if (!order) return null;

  const invoiceData = {
    order,
    items,
    customerName,
    customerCode,
    customerPhone,
    previousBalancePaise,
    promoConsumedPaise,
    paidConsumedPaise,
    remainingBalancePaise,
    settings,
  };

  const whatsAppUrl = generateWhatsAppOrderUrl({
    phone: customerPhone,
    customerName,
    cafeName: settings.cafeName,
    orderNumber: order.orderNumber,
    items: items.map((it) => ({
      name: it.productName,
      quantity: it.quantity,
      subtotalPaise: it.subtotalPaise,
    })),
    totalPaise: order.totalAmountPaise,
    previousBalancePaise,
    remainingBalancePaise,
  });

  const handleOpenWhatsApp = async () => {
    // Open Click-to-chat
    window.open(whatsAppUrl, '_blank');
    try {
      await dataService.logWhatsAppMessage({
        customerId: order.customerId,
        orderId: order.id,
        phone: customerPhone,
        messageType: 'order_receipt',
        messageBody: `Order Receipt: ${order.orderNumber}`,
        status: 'prepared',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmSent = () => {
    setWaSentConfirmed(true);
  };

  const handleShareMobile = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${settings.cafeName} Invoice ${order.invoiceNumber}`,
          text: `Thank you for fueling at ${settings.cafeName}! Order #${order.orderNumber} Total: ${formatPaiseSimple(order.totalAmountPaise)}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share dismissed');
      }
    } else {
      handleOpenWhatsApp();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Order Confirmed & Billed"
      subtitle={`Invoice #${order.invoiceNumber} • ${new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Success Banner */}
        <div className="flex items-center gap-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div className="text-xs">
            <span className="font-bold block text-sm">
              Payment of {formatPaiseSimple(order.totalAmountPaise)} processed!
            </span>
            <span className="text-emerald-700">
              {order.paymentMethod === 'wallet'
                ? `Debited from ${customerName}'s wallet (Promo first, then Paid).`
                : `Paid via ${order.paymentMethod.toUpperCase()}.`}
            </span>
          </div>
        </div>

        {/* WhatsApp Click-to-Chat Action Bar */}
        <div className="p-4 bg-emerald-900 text-white rounded-2xl space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="font-bold text-sm">Send WhatsApp Digital Receipt</h4>
                <p className="text-[11px] text-emerald-200">
                  Opens WhatsApp Business with prefilled receipt for {customerPhone}
                </p>
              </div>
            </div>
            {waSentConfirmed ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1">
                <Check className="w-3 h-3" />
                <span>Marked Sent</span>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleOpenWhatsApp}
              className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-charcoal-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4 fill-charcoal-950 text-emerald-500" />
              <span>Open WhatsApp & Send</span>
            </a>

            {!waSentConfirmed && (
              <button
                type="button"
                onClick={handleConfirmSent}
                className="py-2.5 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-medium text-xs transition-colors"
              >
                Confirm Sent
              </button>
            )}

            {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
              <button
                type="button"
                onClick={handleShareMobile}
                className="py-2.5 px-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 font-medium text-xs flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            )}
          </div>
        </div>

        {/* Invoice Summary Preview */}
        <div className="bg-warm-50 rounded-2xl p-4 border border-warm-200 text-xs space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-warm-200">
            <div>
              <span className="font-bold text-charcoal-900 block">{customerName}</span>
              <span className="text-[11px] text-charcoal-500 font-mono">{customerCode}</span>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-charcoal-900 block">
                {order.orderNumber}
              </span>
              <span className="text-[10px] text-charcoal-400 uppercase">
                {order.paymentMethod} Payment
              </span>
            </div>
          </div>

          {/* Items Preview */}
          <div className="space-y-1.5">
            {items.map((it) => (
              <div key={it.id} className="flex justify-between text-charcoal-700">
                <span>
                  {it.productName} <strong className="text-charcoal-900 font-mono">x{it.quantity}</strong>
                </span>
                <span className="font-mono font-medium">
                  {formatPaiseSimple(it.subtotalPaise)}
                </span>
              </div>
            ))}
          </div>

          {/* Balance breakdown */}
          {order.paymentMethod === 'wallet' && (
            <div className="pt-2 border-t border-warm-200 space-y-1 text-[11px] font-mono">
              <div className="flex justify-between text-charcoal-500">
                <span>Previous Wallet Balance:</span>
                <span>{formatPaiseSimple(previousBalancePaise)}</span>
              </div>
              <div className="flex justify-between text-olive-700">
                <span>Promo Credit Consumed:</span>
                <span>- {formatPaiseSimple(promoConsumedPaise)}</span>
              </div>
              <div className="flex justify-between text-charcoal-700">
                <span>Paid Credit Consumed:</span>
                <span>- {formatPaiseSimple(paidConsumedPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-warm-200 pt-1 font-bold text-forest-900 text-xs">
                <span>Remaining Wallet Balance:</span>
                <span>{formatPaiseSimple(remainingBalancePaise)}</span>
              </div>
            </div>
          )}
        </div>

        {/* PDF Download and Print buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-warm-100">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => downloadInvoicePdf(invoiceData)}
              className="gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => printInvoicePdf(invoiceData)}
              className="gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </Button>
          </div>

          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Complete & Next Order
          </Button>
        </div>
      </div>
    </Modal>
  );
};
