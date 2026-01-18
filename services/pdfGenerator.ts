import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice } from '../types';
import { APP_NAME } from '../constants';

export const generateInvoicePDF = (invoice: Invoice) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text(APP_NAME, 14, 22);
  doc.setFontSize(10);
  doc.text("Professional Hardware Supplies", 14, 28);
  doc.text("123 Industrial Way, Tools City", 14, 33);

  // Invoice Details
  doc.setFontSize(16);
  doc.text("INVOICE", 140, 22);
  doc.setFontSize(10);
  doc.text(`Invoice #: ${invoice.id}`, 140, 28);
  doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 140, 33);
  doc.text(`Customer: ${invoice.customerName}`, 140, 38);

  // Table
  const tableColumn = ["Item", "SKU", "Qty", "Unit Price", "Total"];
  const tableRows = invoice.items.map(item => [
    item.name,
    item.sku,
    item.quantitySold,
    `$${item.price.toFixed(2)}`,
    `$${(item.quantitySold * item.price).toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 50,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] }, // Blue-500
    foot: [['', '', '', 'Total:', `$${invoice.totalAmount.toFixed(2)}`]],
    footStyles: { fillColor: [241, 245, 249], textColor: [0, 0, 0], fontStyle: 'bold' }
  });

  // Footer
  const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.text("Thank you for your business!", 14, pageHeight - 20);

  doc.save(`invoice_${invoice.id}.pdf`);
};