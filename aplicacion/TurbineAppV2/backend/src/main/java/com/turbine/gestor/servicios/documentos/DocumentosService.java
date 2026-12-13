package com.turbine.gestor.servicios.documentos;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.turbine.gestor.comun.NegocioException;
import com.turbine.gestor.comun.Reloj;
import com.turbine.gestor.dominio.*;
import com.turbine.gestor.repositorio.DocumentoRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;

/**
 * Componente Documentos y firma: genera el PDF, calcula su huella (SHA-256), aplica la firma
 * (simulada en la demo) y lo conserva exactamente como se emitió (copia local + "nube" simulada).
 */
@Service
@RequiredArgsConstructor
public class DocumentosService implements IDocumentos {

    private final DocumentoRepo repo;
    private final Reloj reloj;

    @Value("${turbine.documentos.carpeta}")
    private String carpeta;

    private static final Color AZUL = new Color(20, 33, 61);
    private static final Color NARANJA = new Color(194, 72, 27);
    private static final DateTimeFormatter F = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    @Override
    public DocumentoFactura generarYConservar(Factura factura) {
        byte[] pdf = generarPdf(factura);
        String nombre = factura.getNumero() + ".pdf";
        Path ruta = Path.of(carpeta).resolve(nombre);
        try {
            Files.createDirectories(ruta.getParent());
            Files.write(ruta, pdf);
        } catch (IOException e) {
            throw new IllegalStateException("No se pudo guardar el PDF de la factura", e);
        }
        DocumentoFactura d = repo.findByFacturaId(factura.getId()).orElseGet(DocumentoFactura::new);
        d.setFactura(factura);
        d.setRutaLocal(ruta.toString());
        d.setRutaNube("nube-simulada://turbine/facturas/" + nombre);
        d.setHuella(sha256(pdf));
        d.setFirmado(true);
        d.setCreadoEn(reloj.ahora());
        return repo.save(d);
    }

    @Override
    public byte[] obtenerPdf(Long facturaId) {
        DocumentoFactura d = repo.findByFacturaId(facturaId)
                .orElseThrow(() -> NegocioException.noEncontrado("Documento de la factura"));
        try {
            byte[] pdf = Files.readAllBytes(Path.of(d.getRutaLocal()));
            if (!sha256(pdf).equals(d.getHuella())) {
                throw NegocioException.conflicto("El PDF conservado no coincide con su huella: posible alteración");
            }
            return pdf;
        } catch (IOException e) {
            throw NegocioException.noEncontrado("Archivo PDF");
        }
    }

    // ------------------------------------------------------------------

    private byte[] generarPdf(Factura f) {
        NumberFormat eur = NumberFormat.getCurrencyInstance(new Locale("es", "ES"));
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document doc = new Document(PageSize.A4, 48, 48, 48, 48);
        PdfWriter.getInstance(doc, out);
        doc.open();

        Font titulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, AZUL);
        Font negrita = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, AZUL);
        Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
        Font pequena = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
        Font naranja = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, NARANJA);

        boolean rectificativa = f instanceof FacturaRectificativa;
        doc.add(new Paragraph(rectificativa ? "FACTURA RECTIFICATIVA" : "FACTURA", titulo));
        doc.add(new Paragraph("Nº " + f.getNumero(), naranja));
        doc.add(new Paragraph(" "));

        @SuppressWarnings("unchecked")
        Map<String, Object> df = f.getDatosFiscalesEmitidos();
        PdfPTable cab = new PdfPTable(2);
        cab.setWidthPercentage(100);
        cab.addCell(celda("Emisor\nTurbine H\nMálaga (España)", normal, false));
        cab.addCell(celda("Cliente\n" + df.get("razonSocial") + "\nNIF: " + df.get("identificadorFiscal")
                + "\n" + df.get("domicilio") + " (" + df.get("pais") + ")", normal, false));
        doc.add(cab);
        doc.add(new Paragraph(" "));
        doc.add(new Paragraph("Fecha de emisión: " + f.getFechaEmision().format(F)
                + "     Vencimiento: " + f.getFechaVencimiento().format(F), normal));
        if (f.getPeriodoServicio() != null) doc.add(new Paragraph("Periodo de servicio: " + f.getPeriodoServicio(), normal));
        if (rectificativa) {
            FacturaRectificativa r = (FacturaRectificativa) f;
            doc.add(new Paragraph("Rectifica a la factura " + r.getFacturaOriginal().getNumero()
                    + (r.isAnulaTotalmente() ? " (anulación total)" : "") + ". Motivo: " + r.getMotivo(), normal));
        }
        doc.add(new Paragraph(" "));

        PdfPTable t = new PdfPTable(new float[]{5, 1.2f, 1.6f, 1.2f, 1.2f, 1.8f});
        t.setWidthPercentage(100);
        for (String h : new String[]{"Concepto", "Cant.", "Precio", "Dto. %", "IVA %", "Base"}) {
            PdfPCell c = celda(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE), true);
            c.setBackgroundColor(AZUL);
            t.addCell(c);
        }
        for (LineaFactura l : f.getLineas()) {
            t.addCell(celda(l.getDescripcion(), normal, true));
            t.addCell(celda(num(l.getCantidad()), normal, true));
            t.addCell(celda(eur.format(l.getPrecioUnitario()), normal, true));
            t.addCell(celda(num(l.getDescuento()), normal, true));
            t.addCell(celda(num(l.getImpuesto()), normal, true));
            t.addCell(celda(eur.format(l.base()), normal, true));
        }
        doc.add(t);
        doc.add(new Paragraph(" "));

        PdfPTable tot = new PdfPTable(new float[]{4, 2});
        tot.setWidthPercentage(45);
        tot.setHorizontalAlignment(Element.ALIGN_RIGHT);
        tot.addCell(celda("Base imponible", normal, true));
        tot.addCell(celda(eur.format(f.getSubtotal()), normal, true));
        tot.addCell(celda("Impuestos", normal, true));
        tot.addCell(celda(eur.format(f.getImpuestos()), normal, true));
        tot.addCell(celda("TOTAL", negrita, true));
        tot.addCell(celda(eur.format(f.getTotal()), negrita, true));
        doc.add(tot);
        doc.add(new Paragraph(" "));
        doc.add(new Paragraph("Documento firmado digitalmente (firma simulada en la demo). "
                + "Generado el " + reloj.ahora().atZoneSameInstant(Reloj.ZONA).format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) + ".", pequena));
        doc.add(new Paragraph("Gestor de facturas Turbine · demo del Grupo Ramón Llull (UMA)", pequena));
        doc.close();
        return out.toByteArray();
    }

    private static PdfPCell celda(String texto, Font font, boolean borde) {
        PdfPCell c = new PdfPCell(new Phrase(texto, font));
        c.setPadding(5);
        if (!borde) c.setBorder(Rectangle.NO_BORDER);
        else c.setBorderColor(new Color(220, 224, 232));
        return c;
    }

    private static String num(BigDecimal v) {
        return v.stripTrailingZeros().toPlainString();
    }

    public static String sha256(byte[] datos) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(datos));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
