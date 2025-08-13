import jsPDF from "jspdf";

// formatea moneda
const formatMoney = (n: number) => {
  return `$ ${n.toFixed(2)}`;
};

// trunca texto a largo máximo, agregando "…" si hace falta
function truncate(str: string, maxLen: number): string {
  if (!str) return "";
  return str.length > maxLen ? str.slice(0, maxLen - 1) + "…" : str;
}
export function generarPdfTicket(ticket: any) {
  const doc = new jsPDF({
    unit: "pt",
    format: [250, 500], // ancho de ticket térmico aproximado
  });

  const leftMargin = 10;
  let y = 20;

  doc.setFontSize(12);
  doc.setFont("Courier", "bold");
  const title = ticket.nombreComercio ;
  const titleFontSize = 12;
  doc.setFontSize(titleFontSize);
doc.setFont("Courier", "bold");
  // medir ancho para centrar y para el fondo
const textWidth = doc.getTextWidth(title);
const centerX = 125; // ya usabas 125 con align center
const paddingH = 6;
const paddingV = 4;

const rectHeight = titleFontSize + paddingV; // altura aproximada

// calcular la x de inicio para el rectángulo (centrado)
const rectY = y - titleFontSize * 0.75; 
const rectWidth = textWidth + paddingH * 2;
const rectX = centerX - rectWidth / 2;

// dibujar fondo gris claro
doc.setFillColor(200, 200, 200); // gris claro
doc.rect(rectX, rectY, rectWidth, rectHeight, "F");

// escribir texto encima, en negro
doc.setTextColor(0, 0, 0);
doc.text(title, centerX, y, { align: "center" });

  y += 20;

  doc.setFontSize(8);
  doc.setFont("Courier", "normal");
  doc.text(`Datos Cliente: ${ticket.nombreCliente},${ticket.observaciones}`, leftMargin, y);
 
  y += 10;
  doc.text(`Numero de Cliente: ${ticket.id_cliente}`  , leftMargin, y);
  y += 10;
  doc.text(`Cajero: ${ticket.nombreUsuario}`,  leftMargin, y);
  y += 10;

  doc.text(`Fecha: ${new Date(ticket.fecha).toLocaleString()}`, leftMargin, y);
  y += 15;
  doc.text(`Tipo: ${ticket.tipo_venta}`, leftMargin, y);
  y += 15;
  doc.text(`Estado: ${ticket.estadoVenta}`, leftMargin, y);
  y += 20;

  doc.setFont("Courier", "bold");
  doc.text("Productos:", leftMargin, y);
  y += 15;
  doc.setFont("Courier", "normal");

  // Títulos de columnas
  doc.setFont("Courier", "bold");
  doc.text("Cant", leftMargin, y);
  doc.text("Descripción", leftMargin + 40, y);
  doc.text("Total", 230, y, { align: "right" });
  y += 12;

  doc.setFont("Courier", "normal");

   // Productos
   (ticket.productos || []).forEach((p: any) => {
    const cantidad = `${p.cantidad}`.padStart(3, " ");
    const nombre = truncate(p.nombreProducto || "—", 18); // ajustar largo si hace falta
    const subtotal = formatMoney(p.Subtotal ?? p.subtotal ?? 0);

    // Cantidad
    doc.text(cantidad, leftMargin, y);
    // Descripción (con un pequeño desplazamiento)
    doc.text (nombre, leftMargin + 40, y);
    // Subtotal alineado a la derecha
    doc.text(subtotal, 230, y, { align: "right" });

    y += 12;
  });

  y += 5;
  doc.setLineWidth(0.5);
  doc.line(leftMargin, y, 240, y);
  y += 10;

  // Totales
  doc.setFont("Courier", "bold");
  doc.text("TOTAL:", leftMargin, y);
  doc.text(formatMoney(ticket.total), 230, y, { align: "right" });
  y += 15;
  doc.setFont("Courier", "normal");
  if (ticket.metodoPago) {
    doc.text(`Metodo de Pago: ${ticket.metodoPago}`, leftMargin, y);
    y += 15;
  }
  if (ticket.numeroTransaccion) {
    doc.text(`Transacción: ${ticket.numeroTransaccion}`, leftMargin, y);
    y += 15;
  }

  y += 10;
  doc.setFontSize(10);
  doc.text("Gracias por su compra.", 105, y, { align: "center" });

  // Descargar/abrir
  doc.save(`Ticket_${ticket.id_venta || ticket.id}.pdf`);
}