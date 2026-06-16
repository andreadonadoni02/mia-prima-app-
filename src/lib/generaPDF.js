import jsPDF from 'jspdf'

const MESI_COMPLETI = [
  'Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno',
  'Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre',
]

function riga(doc, label, valore, y, colLabel = 22, colValore = 90) {
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(107, 114, 128)
  doc.text(label, colLabel, y)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(31, 41, 55)
  doc.text(String(valore), colValore, y)
}

function sezione(doc, titolo, y) {
  doc.setFillColor(249, 250, 251)
  doc.rect(15, y - 5, 180, 9, 'F')
  doc.setDrawColor(229, 231, 235)
  doc.rect(15, y - 5, 180, 9, 'S')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(79, 70, 229)
  doc.text(titolo, 22, y)
  return y + 10
}

export function generaPDF(cantiere, risultati) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const dataOggi = new Date().toLocaleDateString('it-IT', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  // ── Header ───────────────────────────────────────────────────────────
  doc.setFillColor(79, 70, 229)
  doc.rect(0, 0, 210, 38, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('GestionalePro', 15, 16)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Report Impianto Fotovoltaico', 15, 24)
  doc.text(`Generato il ${dataOggi}`, 15, 31)

  doc.setFontSize(9)
  doc.setTextColor(199, 210, 254)
  doc.text('Dati energetici: PVGIS © JRC European Commission', 210 - 15, 31, { align: 'right' })

  // ── Dati cantiere ─────────────────────────────────────────────────────
  let y = 50
  y = sezione(doc, '📍  DATI CANTIERE', y)

  doc.setFontSize(9)
  riga(doc, 'Indirizzo:', cantiere.indirizzo || '(non specificato)', y);      y += 7
  riga(doc, 'Coordinate:', `${cantiere.lat}° N, ${cantiere.lon}° E`, y);     y += 7
  riga(doc, 'Superficie tetto:', `${cantiere.superficie} m²`, y);            y += 7
  riga(doc, 'Inclinazione:', `${cantiere.inclinazione}°`, y);                y += 7
  riga(doc, 'Orientamento:', cantiere.orientamento.replace('-', '‑'), y);    y += 7
  riga(doc, 'Potenza per pannello:', `${cantiere.potenzaPannello} Wp`, y);   y += 12

  // ── Risultati impianto ────────────────────────────────────────────────
  y = sezione(doc, '⚡  RISULTATI IMPIANTO', y)

  const tipoUtenzaLabel = { domestico: 'Domestico (30%)', commerciale: 'Commerciale (60%)', industriale: 'Industriale (80%)' }
  doc.setFontSize(9)
  riga(doc, 'Numero pannelli:',        `${risultati.numeroPannelli} pannelli`, y);                                        y += 7
  riga(doc, 'Potenza impianto:',       `${risultati.kWp} kWp`, y);                                                         y += 7
  riga(doc, 'Produzione annua (PVGIS):',`${risultati.kWhAnnui.toLocaleString('it-IT')} kWh/anno`, y);                    y += 7
  riga(doc, 'Tipo utenza:',            tipoUtenzaLabel[risultati.tipoUtenza] ?? '—', y);                                  y += 7
  riga(doc, 'Risparmio annuo (Y1):',   `€ ${risultati.risparmioAnnuo.toLocaleString('it-IT')} (0,28 €/kWh + GSE)`, y);  y += 7
  riga(doc, 'Risparmio cumulato 10a:', `€ ${risultati.risparmioY10.toLocaleString('it-IT')}`, y);                         y += 7
  riga(doc, 'Risparmio cumulato 25a:', `€ ${risultati.risparmioY25.toLocaleString('it-IT')}`, y);                         y += 7
  riga(doc, 'CO₂ risparmiata:',        `${risultati.co2Risparmiata.toLocaleString('it-IT')} kg/anno`, y);                y += 7
  riga(doc, 'Costo impianto lordo:',   `€ ${risultati.costoLordo.toLocaleString('it-IT')} (1.900 €/kWp)`, y);           y += 7
  riga(doc, 'Detrazione fiscale 50%:', `€ ${risultati.detrazione.toLocaleString('it-IT')} (in 10 anni)`, y);             y += 7
  riga(doc, 'Costo netto:',            `€ ${risultati.costoNetto.toLocaleString('it-IT')}`, y);                           y += 7
  riga(doc, 'Payback netto:',          `${risultati.payback} anni`, y);                                                    y += 12

  // ── Produzione mensile ────────────────────────────────────────────────
  y = sezione(doc, '📊  PRODUZIONE MENSILE STIMATA (kWh)', y)

  // Tabella mensile su 2 colonne affiancate
  const colSx = 22
  const colCx = 110
  const altRiga = 7.5
  const intestazioneCols = ['Mese', 'kWh/mese', 'Mese', 'kWh/mese']

  // Intestazione tabella
  doc.setFillColor(238, 242, 255)
  doc.rect(15, y - 5, 85, 8, 'F')
  doc.rect(105, y - 5, 85, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.setTextColor(79, 70, 229)
  ;[colSx, colSx + 40, colCx, colCx + 40].forEach((x, i) => doc.text(intestazioneCols[i], x, y))
  y += altRiga

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  const metaPrima = risultati.datiMensili.slice(0, 6)
  const metaSeconda = risultati.datiMensili.slice(6, 12)

  metaPrima.forEach((kWh, i) => {
    const rowColor = i % 2 === 0 ? [255, 255, 255] : [248, 250, 252]
    doc.setFillColor(...rowColor)
    doc.rect(15, y - 5, 85, altRiga, 'F')
    doc.rect(105, y - 5, 85, altRiga, 'F')

    doc.setTextColor(55, 65, 81)
    doc.text(MESI_COMPLETI[i], colSx, y)
    doc.setTextColor(31, 41, 55)
    doc.setFont('helvetica', 'bold')
    doc.text(`${Math.round(kWh).toLocaleString('it-IT')}`, colSx + 40, y)

    doc.setFont('helvetica', 'normal')
    doc.setTextColor(55, 65, 81)
    doc.text(MESI_COMPLETI[i + 6], colCx, y)
    doc.setTextColor(31, 41, 55)
    doc.setFont('helvetica', 'bold')
    doc.text(`${Math.round(metaSeconda[i]).toLocaleString('it-IT')}`, colCx + 40, y)

    doc.setFont('helvetica', 'normal')
    y += altRiga
  })

  y += 6
  // Totale annuo
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.setTextColor(79, 70, 229)
  doc.text(`Totale annuo: ${risultati.kWhAnnui.toLocaleString('it-IT')} kWh`, colSx, y)

  // ── Footer ────────────────────────────────────────────────────────────
  const altPagina = doc.internal.pageSize.getHeight()
  doc.setFillColor(249, 250, 251)
  doc.rect(0, altPagina - 14, 210, 14, 'F')
  doc.setDrawColor(229, 231, 235)
  doc.line(0, altPagina - 14, 210, altPagina - 14)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(156, 163, 175)
  doc.text('GestionalePro — Stime basate su PVGIS-ERA5 JRC Europa. Valori reali ±15%. Si raccomanda perizia tecnica per progetti definitivi.', 15, altPagina - 6)
  doc.text(dataOggi, 210 - 15, altPagina - 6, { align: 'right' })

  const nomeFile = `report-fotovoltaico-${Date.now()}.pdf`
  doc.save(nomeFile)
}
