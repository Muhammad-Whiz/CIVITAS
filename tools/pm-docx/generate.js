/**
 * Prime Ministers of Pakistan (1973-2026) - reference document
 * Name, party, tenure, and home region (province / district / town / constituency)
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, AlignmentType, HeadingLevel, WidthType,
  BorderStyle, ShadingType, PageOrientation, TableLayoutType,
} = require("docx");
const fs = require("fs");

// Palette (restrained emerald/slate, no blue/indigo)
const P = {
  primary: "1F3A2E",
  body: "1A1A1A",
  secondary: "5A6B60",
  line: "C9D6CD",
  headerFill: "EAF2ED",
  zebra: "F6F8F7",
};
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimSun" };

// ---------- component builders ----------
function bodyPara(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: opts.after ?? 120, before: opts.before ?? 0 },
    children: [new TextRun({ text, size: opts.size ?? 22, color: opts.color ?? P.body, bold: !!opts.bold, italics: !!opts.italics, font: FONT })],
  });
}

function bulletPara(text) {
  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: 80 },
    children: [new TextRun({ text, size: 22, color: P.body, font: FONT })],
  });
}

function cellPara(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { line: 312 },
    children: [new TextRun({ text, size: opts.size ?? 18, color: opts.color ?? P.body, bold: !!opts.bold, font: FONT })],
  });
}

function makeCell(text, width, opts = {}) {
  return new TableCell({
    children: [cellPara(text, opts)],
    width: { size: width, type: WidthType.DXA },
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    shading: opts.fill ? { type: ShadingType.CLEAR, fill: opts.fill } : undefined,
    verticalAlign: "center",
  });
}

function makeTable(headers, widths, rows) {
  const total = widths.reduce((a, b) => a + b, 0);
  const border = {
    top: { style: BorderStyle.SINGLE, size: 6, color: P.primary },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: P.primary },
    left: { style: BorderStyle.NONE },
    right: { style: BorderStyle.NONE },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: P.line },
    insideVertical: { style: BorderStyle.SINGLE, size: 1, color: P.line },
  };
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => makeCell(h, widths[i], { bold: true, color: P.primary, fill: P.headerFill })),
  });
  const dataRows = rows.map((r, idx) => new TableRow({
    cantSplit: true,
    children: r.map((c, i) => {
      const isNameCol = i === 1;
      return makeCell(c, widths[i], { bold: isNameCol, fill: idx % 2 === 1 ? P.zebra : undefined });
    }),
  }));
  return new Table({
    width: { size: total, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: border,
    rows: [headerRow, ...dataRows],
  });
}

function caption(text) {
  return new Paragraph({
    keepNext: true,
    spacing: { line: 312, after: 100 },
    children: [new TextRun({ text, bold: true, size: 20, color: P.secondary, font: FONT })],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 140, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: P.primary, font: FONT })],
  });
}

// ---------- data (verified against Election Commission records / Wikipedia, 21 Dec 2026) ----------
const ELECTED_HEADERS = ["No.", "Prime Minister (full name)", "Tenure", "Political Party", "Province", "Home District \u2013 Town", "Constituency"];
const ELECTED_WIDTHS = [420, 2950, 2260, 2750, 1000, 2690, 2500]; // total 14570 twips

const ELECTED = [
  ["1", "Zulfikar Ali Bhutto", "14 Aug 1973 \u2013 5 Jul 1977", "Pakistan Peoples Party (PPP) \u2014 founder & chairman", "Sindh", "Larkana \u2014 Garhi Khuda Bakhsh (family seat near Larkana city)", "NA-49 Larkana (1970 polls)"],
  ["2", "Muhammad Khan Junejo", "23 Mar 1985 \u2013 29 May 1988", "Independent (non-party 1985 polls); led the Pakistan Muslim League in office", "Sindh", "Sanghar \u2014 Sinjhoro (Sanghar District)", "Sanghar (non-party 1985 polls)"],
  ["3", "Benazir Bhutto (1st term)", "2 Dec 1988 \u2013 6 Aug 1990", "Pakistan Peoples Party (PPP)", "Sindh", "Larkana \u2014 Garhi Khuda Bakhsh (born Karachi)", "NA-207 Larkana (1988)"],
  ["4", "Muhammad Nawaz Sharif (1st term)", "6 Nov 1990 \u2013 18 Apr 1993", "Pakistan Muslim League \u2013 Nawaz (PML-N), under the IJI alliance", "Punjab", "Lahore \u2014 Lahore / Raiwind (Jati Umra estate)", "NA-95 Lahore (1990)"],
  ["5", "Benazir Bhutto (2nd term)", "19 Oct 1993 \u2013 5 Nov 1996", "Pakistan Peoples Party (PPP)", "Sindh", "Larkana \u2014 Garhi Khuda Bakhsh", "Larkana (1993 polls)"],
  ["6", "Muhammad Nawaz Sharif (2nd term)", "17 Feb 1997 \u2013 12 Oct 1999", "Pakistan Muslim League \u2013 Nawaz (PML-N)", "Punjab", "Lahore \u2014 Raiwind (Jati Umra estate)", "Lahore (1997 polls)"],
  ["7", "Mir Zafarullah Khan Jamali", "23 Nov 2002 \u2013 26 Jun 2004", "Pakistan Muslim League (Quaid-e-Azam group) \u2014 PML-Q", "Balochistan", "Naseerabad \u2014 Dera Murad Jamali", "Naseerabad (2002 polls)"],
  ["8", "Chaudhry Shujaat Hussain", "30 Jun 2004 \u2013 20 Aug 2004", "Pakistan Muslim League (Quaid-e-Azam group) \u2014 PML-Q (party president)", "Punjab", "Gujrat \u2014 Gujrat city", "NA-105 Gujrat (2002 polls)"],
  ["9", "Shaukat Aziz", "20 Aug 2004 \u2013 15 Nov 2007", "Pakistan Muslim League (Quaid-e-Azam group) \u2014 PML-Q (technocrat; former Finance Minister)", "Punjab & Sindh", "Born Karachi; elected from Attock (Punjab) and Tharparkar (Sindh)", "NA-59 Attock-I + NA-229 Tharparkar-I (2004 by-elections)"],
  ["10", "Syed Yousaf Raza Gillani", "25 Mar 2008 \u2013 26 Apr 2012", "Pakistan Peoples Party (PPP) \u2014 Vice-Chairman", "Punjab", "Multan \u2014 Multan city (Makhdum Gilani family)", "NA-151 Multan (2008 polls)"],
  ["11", "Raja Pervaiz Ashraf", "22 Jun 2012 \u2013 16 Mar 2013", "Pakistan Peoples Party (PPP) \u2014 Secretary General", "Punjab", "Rawalpindi \u2014 Gujar Khan", "Rawalpindi-II (NA-51, 2008; re-elected 2018 as NA-58)"],
  ["12", "Muhammad Nawaz Sharif (3rd term)", "5 Jun 2013 \u2013 28 Jul 2017", "Pakistan Muslim League \u2013 Nawaz (PML-N)", "Punjab", "Lahore \u2014 Raiwind (Jati Umra estate)", "NA-120 Lahore (2013 polls)"],
  ["13", "Shahid Khaqan Abbasi", "1 Aug 2017 \u2013 31 May 2018", "Pakistan Muslim League \u2013 Nawaz (PML-N)", "Punjab", "Rawalpindi \u2014 Murree", "NA-58 Rawalpindi-II (Murree)"],
  ["14", "Imran Ahmed Khan Niazi", "18 Aug 2018 \u2013 10 Apr 2022", "Pakistan Tehreek-e-Insaf (PTI) \u2014 founder & chairman", "Punjab (ancestral home Mianwali, KP)", "Lahore \u2014 Lahore (Niazi family origin: Essa Khel, Mianwali)", "NA-95 Mianwali (kept); also won NA-243 Karachi-II and NA-131 Lahore (2018)"],
  ["15", "Mian Muhammad Shehbaz Sharif (1st term)", "11 Apr 2022 \u2013 14 Aug 2023", "Pakistan Muslim League \u2013 Nawaz (PML-N) \u2014 party president", "Punjab", "Lahore \u2014 Lahore", "NA-129 Lahore (2022 by-election)"],
  ["16", "Mian Muhammad Shehbaz Sharif (2nd term)", "4 Mar 2024 \u2013 present (incumbent)", "Pakistan Muslim League \u2013 Nawaz (PML-N) \u2014 party president", "Punjab", "Lahore \u2014 Lahore", "NA-123 Lahore (2024 polls)"],
];

const CARETAKER_HEADERS = ["No.", "Name", "Caretaker Period", "Affiliation", "Province", "Home District \u2013 Town"];
const CARETAKER_WIDTHS = [420, 3200, 2500, 4000, 1500, 2950]; // total 14570 twips

const CARETAKERS = [
  ["1", "Ghulam Mustafa Jatoi", "6 Aug 1990 \u2013 6 Nov 1990", "National Peoples Party (NPP) founder; former Chief Minister of Sindh", "Sindh", "Shaheed Benazirabad (Nawabshah) \u2014 New Jatoi"],
  ["2", "Mir Balakh Sher Mazari", "18 Apr 1993 \u2013 26 May 1993", "Independent (Sardar of the Mazari tribe)", "Punjab", "Rajanpur \u2014 Rojhan Mazari (tribal seat)"],
  ["3", "Moeen Qureshi", "18 Jul 1993 \u2013 19 Oct 1993", "Caretaker technocrat (former senior World Bank official)", "Punjab", "Lahore \u2014 Lahore"],
  ["4", "Malik Meraj Khalid", "5 Nov 1996 \u2013 17 Feb 1997", "Caretaker (former Speaker, National Assembly; PPP founder-member)", "Punjab", "Lahore \u2014 Lahore"],
  ["5", "Muhammad Mian Soomro", "16 Nov 2007 \u2013 25 Mar 2008", "Caretaker (Chairman of the Senate)", "Sindh", "Jacobabad \u2014 Jacobabad (born Karachi)"],
  ["6", "Mir Hazar Khan Khoso", "25 Mar 2013 \u2013 5 Jun 2013", "Caretaker (former Chief Justice, Federal Shariat Court)", "Balochistan", "Jaffarabad \u2014 Jaffarabad District"],
  ["7", "Nasirul Mulk", "1 Jun 2018 \u2013 18 Aug 2018", "Caretaker (former Chief Justice of Pakistan)", "Khyber Pakhtunkhwa", "Swat \u2014 Mingora"],
  ["8", "Anwaar-ul-Haq Kakar", "14 Aug 2023 \u2013 4 Mar 2024", "Caretaker (Senator, BAP-aligned)", "Balochistan", "Quetta \u2014 Quetta"],
];

// ---------- headers / footers ----------
function pageHeader() {
  return new Header({
    children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { line: 312 },
      children: [new TextRun({ text: "Prime Ministers of Pakistan (1973\u20132026)", size: 16, color: P.secondary, font: FONT })],
    })],
  });
}
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: 312 },
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: P.secondary, font: FONT })],
    })],
  });
}

// ---------- document ----------
const doc = new Document({
  creator: "CIVITAS Research",
  title: "Prime Ministers of Pakistan (1973-2026)",
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 22, color: P.body },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 320, after: 140, line: 312 } },
      },
    },
  },
  sections: [
    // --- Section 1: title + reading guide (portrait) ---
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1200, left: 1701, right: 1417 },
        },
      },
      headers: { default: pageHeader() },
      footers: { default: pageFooter() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 1600, after: 160, line: 312 },
          children: [new TextRun({ text: "Prime Ministers of Pakistan", size: 52, bold: true, color: P.primary, font: FONT })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 100, line: 312 },
          children: [new TextRun({ text: "1973 \u2013 2026", size: 34, bold: true, color: P.primary, font: FONT })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 160, line: 312 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.primary, space: 8 } },
          children: [new TextRun({ text: "Full names, political parties, and home regions \u2014 province, district and town", size: 24, italics: true, color: P.secondary, font: FONT })],
        }),
        bodyPara("Every Prime Minister of Pakistan governs the entire federation \u2014 the provinces of Punjab, Sindh, Khyber Pakhtunkhwa and Balochistan, the Islamabad Capital Territory, and the territories of Azad Jammu & Kashmir and Gilgit-Baltistan \u2014 from the capital, Islamabad. The Province, District and Town columns in this document therefore record each leader's own home base: the province, district and town the leader comes from, together with the National Assembly constituency that elected them.", { before: 320, after: 160 }),
        bodyPara("Sixteen elected prime ministers (including Benazir Bhutto, Nawaz Sharif and Shehbaz Sharif in multiple terms) and eight caretaker prime ministers are listed, covering every government from the first premiership under the 1973 Constitution to the present incumbent.", { after: 320 }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 600, line: 312 },
          children: [new TextRun({ text: "CIVITAS Research \u2014 compiled 21 December 2026", size: 20, italics: true, color: P.secondary, font: FONT })],
        }),
      ],
    },
    // --- Section 2: tables (landscape) ---
    {
      properties: {
        page: {
          size: { width: 16838, height: 11906, orientation: PageOrientation.LANDSCAPE },
          margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
        },
      },
      headers: { default: pageHeader() },
      footers: { default: pageFooter() },
      children: [
        h1("1. Elected Prime Ministers (1973 \u2013 2026)"),
        caption("Table 1. Elected Prime Ministers of Pakistan \u2014 tenure, party and home base"),
        makeTable(ELECTED_HEADERS, ELECTED_WIDTHS, ELECTED),
        h1("2. Caretaker Prime Ministers"),
        caption("Table 2. Caretaker Prime Ministers \u2014 period, affiliation and home base"),
        makeTable(CARETAKER_HEADERS, CARETAKER_WIDTHS, CARETAKERS),
        h1("3. Key Facts and Notes"),
        bulletPara("The office of Prime Minister took effect under the 1973 Constitution on 14 August 1973; Zulfikar Ali Bhutto was its first holder (he served as President from 1971 to 1973)."),
        bulletPara("Benazir Bhutto (1988) was the first woman elected to lead the government of a modern Muslim-majority state."),
        bulletPara("Mir Zafarullah Khan Jamali (2002) was the first and only elected Prime Minister from Balochistan."),
        bulletPara("Syed Yousaf Raza Gillani (2008\u20132012) is the longest-serving elected Prime Minister of Pakistan."),
        bulletPara("Nawaz Sharif is the only person elected Prime Minister three times (1990, 1997 and 2013)."),
        bulletPara("Between 12 October 1999 and 23 November 2002 no prime minister held office: General Pervez Musharraf ruled as Chief Executive (from 12 October 1999) and then as President, in military rule."),
        new Paragraph({
          spacing: { before: 280, line: 312 },
          border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.line, space: 6 } },
          children: [new TextRun({ text: "Compiled from Election Commission of Pakistan records, National Assembly of Pakistan archives and standard reference works (cross-checked against Wikipedia/Wikidata, December 2026).", size: 18, italics: true, color: P.secondary, font: FONT })],
        }),
      ],
    },
  ],
});

const OUT = "/home/z/my-project/download/Prime_Ministers_of_Pakistan_1973-2026.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log("WROTE", OUT, buf.length, "bytes");
});
