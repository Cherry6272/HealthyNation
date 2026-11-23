import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatPaiseSimple, calculateGstBreakdown } from './currency';
import { AppSettings, Order, OrderItem } from '../types/database';

export interface InvoiceData {
  order: Order;
  items: OrderItem[];
  customerName: string;
  customerCode: string;
  customerPhone: string;
  previousBalancePaise: number;
  promoConsumedPaise: number;
  paidConsumedPaise: number;
  remainingBalancePaise: number;
  settings: AppSettings;
}

export function generateInvoicePdf(data: InvoiceData): jsPDF {
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
  });

  const {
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
  } = data;

  const primaryColor = [30, 51, 43]; // Deep Forest Green #1e332b
  const accentColor = [140, 156, 92]; // Muted Olive #8c9c5c
  const textColor = [26, 28, 31]; // Charcoal #1a1c1f
  const lightBg = [245, 243, 236]; // Warm Off-white #f5f3ec

  // --- HEADER SECTION ---
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(settings.cafeName, 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 220, 210);
  doc.text(settings.tagline, 14, 22);
  doc.text(settings.address, 14, 27);
  doc.text(`Phone: ${settings.phone} | Email: ${settings.email}`, 14, 32);

  // Invoice Title on Right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('TAX INVOICE', 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(200, 220, 210);
  if (settings.gstNumber) {
    doc.text(`GSTIN: ${settings.gstNumber}`, 196, 22, { align: 'right' });
  }
  if (settings.fssaiLicNo) {
    doc.text(`FSSAI Lic: ${settings.fssaiLicNo}`, 196, 27, { align: 'right' });
  }

  // --- METADATA SECTION ---
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(14, 42, 182, 28, 'F');

  // Left Column: Customer Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Billed To:', 18, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(`Customer Name: ${customerName}`, 18, 54);
  doc.text(`Customer ID: ${customerCode}`, 18, 60);
  doc.text(`Mobile: ${customerPhone}`, 18, 66);

  // Right Column: Order Details
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Details:', 120, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice No: ${order.invoiceNumber}`, 120, 54);
  doc.text(`Order No: ${order.orderNumber}`, 120, 60);
  const orderDate = new Date(order.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  doc.text(`Date & Time: ${orderDate}`, 120, 66);

  // --- ITEMS TABLE ---
  const tableData = items.map((item, index) => [
    (index + 1).toString(),
    item.productName,
    `${item.proteinGrams}g / ${item.calories} kcal`,
    item.quantity.toString(),
    formatPaiseSimple(item.unitPricePaise),
    formatPaiseSimple(item.subtotalPaise),
  ]);

  autoTable(doc, {
    startY: 76,
    head: [['#', 'Item Description', 'Nutrition per item', 'Qty', 'Unit Price', 'Subtotal']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [40, 68, 57],
      textColor: 255,
      fontSize: 9,
      fontStyle: 'bold',
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 70 },
      2: { cellWidth: 42, fontStyle: 'italic', textColor: [100, 100, 100] },
      3: { cellWidth: 15, halign: 'center' },
      4: { cellWidth: 22, halign: 'right' },
      5: { cellWidth: 23, halign: 'right' },
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [250, 249, 246],
    },
  });

  // Calculate totals and positions
  const lastTable = (doc as any).lastAutoTable;
  const finalY = lastTable ? lastTable.finalY + 6 : 140;

  // Tax Breakdown Calculation
  const gstBreakdown = calculateGstBreakdown(order.totalAmountPaise, settings.gstRatePercent);

  // Summary Table (Financials & Wallet Ledger Breakdown)
  const summaryX = 110;
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(summaryX, finalY, 86, 74, 2, 2, 'F');

  doc.setFontSize(8.5);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);

  let currY = finalY + 6;
  doc.setFont('helvetica', 'normal');
  doc.text('Gross Amount:', summaryX + 4, currY);
  doc.text(formatPaiseSimple(gstBreakdown.basePaise), 192, currY, { align: 'right' });

  if (settings.gstRatePercent > 0) {
    currY += 5;
    doc.text(`CGST (${settings.gstRatePercent / 2}%):`, summaryX + 4, currY);
    doc.text(formatPaiseSimple(gstBreakdown.cgstPaise), 192, currY, { align: 'right' });

    currY += 5;
    doc.text(`SGST (${settings.gstRatePercent / 2}%):`, summaryX + 4, currY);
    doc.text(formatPaiseSimple(gstBreakdown.sgstPaise), 192, currY, { align: 'right' });
  }

  currY += 6;
  doc.setDrawColor(200, 200, 200);
  doc.line(summaryX + 4, currY - 2, 192, currY - 2);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Invoice Value:', summaryX + 4, currY);
  doc.text(formatPaiseSimple(order.totalAmountPaise), 192, currY, { align: 'right' });

  // Wallet Consumption Breakdown
  currY += 7;
  doc.line(summaryX + 4, currY - 2, 192, currY - 2);
  doc.setFont('helvetica', 'normal');
  doc.text('Payment Mode:', summaryX + 4, currY);
  doc.text(order.paymentMethod.toUpperCase(), 192, currY, { align: 'right' });

  if (order.paymentMethod === 'wallet') {
    currY += 5;
    doc.text('Previous Balance:', summaryX + 4, currY);
    doc.text(formatPaiseSimple(previousBalancePaise), 192, currY, { align: 'right' });

    currY += 5;
    doc.setTextColor(140, 156, 92);
    doc.text('Promo Credit Consumed:', summaryX + 4, currY);
    doc.text(`- ${formatPaiseSimple(promoConsumedPaise)}`, 192, currY, { align: 'right' });

    currY += 5;
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text('Paid Credit Consumed:', summaryX + 4, currY);
    doc.text(`- ${formatPaiseSimple(paidConsumedPaise)}`, 192, currY, { align: 'right' });

    currY += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('Remaining Wallet Balance:', summaryX + 4, currY);
    doc.text(formatPaiseSimple(remainingBalancePaise), 192, currY, { align: 'right' });
  }

  // Left Column Nutrition Highlights & Footer Note
  const totalProtein = items.reduce((acc, it) => acc + (it.proteinGrams * it.quantity), 0);
  const totalCalories = items.reduce((acc, it) => acc + (it.calories * it.quantity), 0);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('MEAL NUTRITIONAL SUMMARY', 14, finalY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text(`Total Protein Content: ${totalProtein.toFixed(1)}g`, 14, finalY + 13);
  doc.text(`Total Energy: ${totalCalories} kcal`, 14, finalY + 19);
  doc.text('Zero refined sugar. 100% whole food fuel.', 14, finalY + 25);

  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  doc.text('Terms & Conditions:', 14, finalY + 40);
  doc.text('1. Prepaid credit carries unlimited validity and has zero expiry.', 14, finalY + 45);
  doc.text('2. Computer-generated invoice. No physical signature required.', 14, finalY + 50);
  doc.text('3. For nutritional inquiries or custom prep, talk to our counter chef.', 14, finalY + 55);

  // Footer bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 287, 210, 10, 'F');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Thank you for fueling your body with healthy, conscious nutrition!', 105, 293, { align: 'center' });

  return doc;
}

export function downloadInvoicePdf(data: InvoiceData) {
  const doc = generateInvoicePdf(data);
  doc.save(`${data.order.invoiceNumber}.pdf`);
}

export function printInvoicePdf(data: InvoiceData) {
  const doc = generateInvoicePdf(data);
  doc.autoPrint();
  const blobUrl = doc.output('bloburl');
  window.open(blobUrl, '_blank');
}

