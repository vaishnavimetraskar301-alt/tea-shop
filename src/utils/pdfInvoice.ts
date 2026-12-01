import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order, ShopSettings } from '../types';
import { AnalyticsMetrics } from './calculations';

/**
 * Generates and downloads a Costa-inspired commercial PDF invoice receipt.
 */
export function generateInvoicePDF(order: Order, settings: ShopSettings): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Brand Header Banner
  doc.setFillColor(59, 36, 28); // Deep Coffee Brown #3B241C
  doc.rect(0, 0, 210, 42, 'F');

  // Rich Burgundy Accent Line
  doc.setFillColor(107, 31, 50); // #6B1F32
  doc.rect(0, 42, 210, 3, 'F');

  // Shop Logo Emblem Circle
  doc.setFillColor(107, 31, 50);
  doc.circle(24, 21, 10, 'F');
  doc.setTextColor(248, 243, 233);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(settings.logoText || 'AR', 24, 23, { align: 'center' });

  // Shop Name & Details
  doc.setTextColor(248, 243, 233); // Warm Cream #F8F3E9
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(settings.shopName.toUpperCase(), 40, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(217, 195, 165); // Coffee Beige #D9C3A5
  doc.text(settings.tagline, 40, 23);
  doc.text(settings.address, 40, 29);
  doc.text(
    `Tel: ${settings.phone}  |  Email: ${settings.email}  |  GSTIN: ${settings.gstNumber}`,
    40,
    35
  );

  // Invoice Metadata Section
  doc.setTextColor(37, 37, 37); // Dark Charcoal #252525
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TAX INVOICE / RECEIPT', 15, 58);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const formattedDate = new Date(order.date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  doc.text(`Invoice Number: ${order.invoiceNumber}`, 15, 66);
  doc.text(`Date & Time: ${formattedDate}`, 15, 72);
  doc.text(`Payment Method: ${order.paymentMethod}`, 15, 78);
  doc.text(`Order Status: ${order.status}`, 15, 84);

  // Customer Information Box
  doc.setFillColor(248, 243, 233);
  doc.roundedRect(120, 52, 75, 34, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 31, 50);
  doc.text('CUSTOMER INFORMATION', 125, 60);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(37, 37, 37);
  doc.text(`Name: ${order.customerName || 'Walk-in Guest'}`, 125, 67);
  doc.text(`Phone: ${order.customerPhone || 'N/A'}`, 125, 73);
  doc.text(`Served By: ${order.cashierName || 'Shift Barista'}`, 125, 79);

  // Items Table
  const tableRows = order.items.map((item, idx) => [
    String(idx + 1),
    `${item.productName} (${item.productId})`,
    item.category,
    String(item.quantity),
    `INR ${item.unitPrice.toFixed(2)}`,
    `INR ${item.amount.toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 94,
    head: [['#', 'Item Description', 'Category', 'Qty', 'Unit Price', 'Amount']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [59, 36, 28],
      textColor: [248, 243, 233],
      fontStyle: 'bold',
      fontSize: 9.5,
    },
    bodyStyles: {
      textColor: [37, 37, 37],
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [248, 243, 233],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      3: { cellWidth: 16, halign: 'center' },
      4: { cellWidth: 30, halign: 'right' },
      5: { cellWidth: 32, halign: 'right' },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } })
    .lastAutoTable?.finalY || 145;

  // Totals Breakdown Box
  const summaryStartY = finalY + 10;
  const cgst = (order.gstAmount / 2).toFixed(2);
  const sgst = (order.gstAmount / 2).toFixed(2);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(37, 37, 37);

  doc.text('Subtotal:', 130, summaryStartY);
  doc.text(`INR ${order.subtotal.toFixed(2)}`, 195, summaryStartY, {
    align: 'right',
  });

  doc.text(`Discount (${order.discountPercent}%):`, 130, summaryStartY + 7);
  doc.text(`- INR ${order.discountAmount.toFixed(2)}`, 195, summaryStartY + 7, {
    align: 'right',
  });

  doc.text(
    `CGST (${(order.gstPercent / 2).toFixed(2)}%):`,
    130,
    summaryStartY + 14
  );
  doc.text(`INR ${cgst}`, 195, summaryStartY + 14, { align: 'right' });

  doc.text(
    `SGST (${(order.gstPercent / 2).toFixed(2)}%):`,
    130,
    summaryStartY + 21
  );
  doc.text(`INR ${sgst}`, 195, summaryStartY + 21, { align: 'right' });

  // Grand Total Bar
  doc.setFillColor(107, 31, 50); // Rich Burgundy #6B1F32
  doc.roundedRect(125, summaryStartY + 26, 72, 11, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('GRAND TOTAL:', 129, summaryStartY + 33);
  doc.text(`INR ${order.grandTotal.toFixed(2)}`, 193, summaryStartY + 33, {
    align: 'right',
  });

  // Thank You Message Footer
  doc.setDrawColor(217, 195, 165);
  doc.line(15, summaryStartY + 48, 195, summaryStartY + 48);

  doc.setTextColor(59, 36, 28);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9.5);
  doc.text(
    settings.receiptFooterMessage ||
      'Thank you for visiting Aroma & Roast Reserve!',
    105,
    summaryStartY + 56,
    { align: 'center' }
  );

  doc.save(`${order.invoiceNumber}_Aroma_Roast_Receipt.pdf`);
}

/**
 * Exports Sales & Financial Analytics Report as a formal PDF document.
 */
export function exportAnalyticsReportPDF(
  metrics: AnalyticsMetrics,
  rangeLabel: string,
  settings: ShopSettings
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFillColor(59, 36, 28);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(248, 243, 233);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`${settings.shopName} — Financial & Sales Report`, 15, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(217, 195, 165);
  doc.text(
    `Reporting Period: ${rangeLabel.toUpperCase()}  |  Generated: ${new Date().toLocaleString('en-IN')}`,
    15,
    25
  );

  doc.setTextColor(37, 37, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Executive Financial Summary', 15, 46);

  autoTable(doc, {
    startY: 50,
    head: [['Metric', 'Amount / Count']],
    body: [
      ['Total Gross Revenue', `INR ${metrics.totalRevenue.toLocaleString('en-IN')}`],
      ['Total Completed Transactions', String(metrics.totalOrdersCount)],
      ['Average Order Value (AOV)', `INR ${metrics.averageOrderValue.toLocaleString('en-IN')}`],
      ['Cost of Goods Sold (COGS)', `INR ${metrics.totalCOGS.toLocaleString('en-IN')}`],
      ['Gross Profit', `INR ${metrics.grossProfit.toLocaleString('en-IN')}`],
      ['Total Operating Expenses', `INR ${metrics.totalExpenses.toLocaleString('en-IN')}`],
      ['Net Profit', `INR ${metrics.netProfit.toLocaleString('en-IN')}`],
      ['Coffee Category Sales', `INR ${metrics.coffeeRevenue.toLocaleString('en-IN')}`],
      ['Tea & Matcha Category Sales', `INR ${metrics.teaRevenue.toLocaleString('en-IN')}`],
    ],
    theme: 'grid',
    headStyles: { fillColor: [107, 31, 50], textColor: [255, 255, 255] },
  });

  const afterSummaryY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY || 120;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. Best-Selling Products Performance', 15, afterSummaryY + 12);

  autoTable(doc, {
    startY: afterSummaryY + 16,
    head: [['Product Code', 'Product Name', 'Category', 'Units Sold', 'Revenue']],
    body: metrics.bestSellingProducts.map((p) => [
      p.productId,
      p.productName,
      p.category,
      String(p.unitsSold),
      `INR ${p.revenue.toLocaleString('en-IN')}`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [59, 36, 28], textColor: [248, 243, 233] },
  });

  doc.save(`Aroma_Roast_Sales_Report_${rangeLabel}.pdf`);
}

/**
 * Exports Orders & Analytics data to CSV or Excel-compatible (.xls) spreadsheet file.
 */
export function exportReportSpreadsheet(
  orders: Order[],
  metrics: AnalyticsMetrics,
  format: 'csv' | 'excel'
): void {
  const headers = [
    'Invoice Number',
    'Date',
    'Customer Name',
    'Customer Phone',
    'Items Count',
    'Subtotal (INR)',
    'Discount (INR)',
    'GST (INR)',
    'Grand Total (INR)',
    'Payment Method',
    'Status',
    'Cashier',
  ];

  const rows = orders.map((o) => [
    o.invoiceNumber,
    new Date(o.date).toISOString().slice(0, 16).replace('T', ' '),
    `"${(o.customerName || 'Walk-in Guest').replace(/"/g, '""')}"`,
    o.customerPhone || 'N/A',
    String(o.items.reduce((s, i) => s + i.quantity, 0)),
    o.subtotal.toFixed(2),
    o.discountAmount.toFixed(2),
    o.gstAmount.toFixed(2),
    o.grandTotal.toFixed(2),
    o.paymentMethod,
    o.status,
    `"${o.cashierName}"`,
  ]);

  // Append financial summary rows at bottom
  rows.push([]);
  rows.push(['SUMMARY METRIC', 'VALUE (INR)']);
  rows.push(['Total Revenue', String(metrics.totalRevenue)]);
  rows.push(['Gross Profit', String(metrics.grossProfit)]);
  rows.push(['Total Expenses', String(metrics.totalExpenses)]);
  rows.push(['Net Profit', String(metrics.netProfit)]);

  const separator = format === 'excel' ? '\t' : ',';
  const content = [
    headers.join(separator),
    ...rows.map((r) => r.join(separator)),
  ].join('\n');

  const mimeType =
    format === 'excel'
      ? 'application/vnd.ms-excel;charset=utf-8;'
      : 'text/csv;charset=utf-8;';
  const extension = format === 'excel' ? 'xls' : 'csv';

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `Aroma_Roast_Sales_Report_${new Date().toISOString().slice(0, 10)}.${extension}`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
