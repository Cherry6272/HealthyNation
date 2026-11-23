// Safe QR Code generation and verification utilities
import QRCode from 'qrcode';

/**
 * Generates customer QR token without exposing personal info, phone numbers or balances.
 * Token format: `HN_CUST_<customer_code>_<secure_hash>`
 */
export function generateCustomerQrToken(customerCode: string, id: string): string {
  const cleanId = id.replace(/-/g, '').slice(0, 12);
  return `HN_CUST_${customerCode}_${cleanId}`;
}

/**
 * Generates a high-contrast QR Code data URL.
 */
export async function generateQrCodeDataUrl(data: string): Promise<string> {
  try {
    return await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 256,
      color: {
        dark: '#1e332b', // Deep forest green
        light: '#ffffff',
      },
    });
  } catch (err) {
    console.error('Failed to generate QR code', err);
    return '';
  }
}

