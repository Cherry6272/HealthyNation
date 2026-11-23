// Zero-Cost WhatsApp Integration via Click-to-chat URL Encoding
import { formatPaiseSimple } from './currency';
import { normalizePhone } from './phone';

export interface OrderItemSummary {
  name: string;
  quantity: number;
  subtotalPaise: number;
}

/**
 * Generates an official WhatsApp click-to-chat URL with prefilled receipt message.
 * Adheres strictly to the master specification:
 * 
 * Hello {{customer_name}}!
 * Thank you for visiting {{cafe_name}}.
 * Your order summary:
 * {{order_items}}
 * Total consumed: ₹{{total}}
 * Previous balance: ₹{{previous_balance}}
 * Remaining balance: ₹{{remaining_balance}}
 * Keep eating healthy!
 * See you again!
 */
export function generateWhatsAppOrderUrl(params: {
  phone: string;
  customerName: string;
  cafeName: string;
  orderNumber: string;
  items: OrderItemSummary[];
  totalPaise: number;
  previousBalancePaise: number;
  remainingBalancePaise: number;
}): string {
  const normPhone = normalizePhone(params.phone);
  const countryPhone = normPhone.length === 10 ? `91${normPhone}` : normPhone;

  const itemsList = params.items
    .map(
      (item) =>
        `• ${item.name} x${item.quantity} (${formatPaiseSimple(item.subtotalPaise)})`
    )
    .join('\n');

  const text = `Hello ${params.customerName}! 🥗

Thank you for visiting *${params.cafeName}*.

*Your order summary (${params.orderNumber}):*
${itemsList}

*Total consumed:* ${formatPaiseSimple(params.totalPaise)}
*Previous balance:* ${formatPaiseSimple(params.previousBalancePaise)}
*Remaining balance:* ${formatPaiseSimple(params.remainingBalancePaise)}

Keep eating healthy! 💪
See you again!`;

  return `https://wa.me/${countryPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Generates WhatsApp URL for Subscription Activation confirmation.
 */
export function generateWhatsAppSubscriptionUrl(params: {
  phone: string;
  customerName: string;
  cafeName: string;
  planName: string;
  paidPaise: number;
  bonusPaise: number;
  totalCreditPaise: number;
  newBalancePaise: number;
}): string {
  const normPhone = normalizePhone(params.phone);
  const countryPhone = normPhone.length === 10 ? `91${normPhone}` : normPhone;

  const text = `Hello ${params.customerName}! 🎉

Welcome to *${params.cafeName}* Prepaid Nutrition Program!

Your *${params.planName}* has been successfully activated.

*Subscription Details:*
• Paid Amount: ${formatPaiseSimple(params.paidPaise)}
• Promotional Bonus: +${formatPaiseSimple(params.bonusPaise)}
• Total Credit Added: ${formatPaiseSimple(params.totalCreditPaise)}
• Current Available Balance: *${formatPaiseSimple(params.newBalancePaise)}*
• Validity: Unlimited (Zero expiry)

Your credit carries forward automatically. Enjoy precision fuel every day! 💪`;

  return `https://wa.me/${countryPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Generates WhatsApp URL for Refund confirmation.
 */
export function generateWhatsAppRefundUrl(params: {
  phone: string;
  customerName: string;
  cafeName: string;
  orderNumber: string;
  refundAmountPaise: number;
  newBalancePaise: number;
  reason: string;
}): string {
  const normPhone = normalizePhone(params.phone);
  const countryPhone = normPhone.length === 10 ? `91${normPhone}` : normPhone;

  const text = `Hello ${params.customerName}! ℹ️

A refund of *${formatPaiseSimple(params.refundAmountPaise)}* for Order *#${params.orderNumber}* has been credited back to your *${params.cafeName}* wallet.

*Reason:* ${params.reason}
*Updated Balance:* ${formatPaiseSimple(params.newBalancePaise)}

If you have any questions, please reach out to our team at the café counter.`;

  return `https://wa.me/${countryPhone}?text=${encodeURIComponent(text)}`;
}

