/* Notesy Smart Flashcard Importer v2
   - Layout-aware PDF extractor (preserves lines, detects headings by font size, strips page headers/footers)
   - Cleaned OCR for PNG/JPG + Visual Slide mode
   - Optional Gemini AI Smart Mode (direct Vision on PNG/JPG + LLM Q&A on PDF/TXT) */
window.Notesy = window.Notesy || {};

window.Notesy.FlashcardImporter = (() => {
  const API_KEY_STORAGE = "notesy_gemini_api_key";
  let pdfJsPromise = null;
  let tesseractPromise = null;

  function getApiKey() {
    try { return localStorage.getItem(API_KEY_STORAGE) || ""; } catch (_) { return ""; }
  }
  function setApiKey(key) {
    try {
      if (key && key.trim()) localStorage.setItem(API_KEY_STORAGE, key.trim());
      else localStorage.removeItem(API_KEY_STORAGE);
    } catch (_) {}
  }

  function loadPdfJs() {
    if (!pdfJsPromise) {
      pdfJsPromise = import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs").then((lib) => {
        lib.GlobalWorkerOptions.workerSrc =
          "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.mjs";
        return lib;
      });
    }
    return pdfJsPromise;
  }

  function loadTesseract() {
    if (!tesseractPromise) {
      tesseractPromise = new Promise((resolve, reject) => {
        if (window.Tesseract) return resolve(window.Tesseract);
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        s.onload = () => (window.Tesseract ? resolve(window.Tesseract) : reject(new Error("OCR failed to initialize")));
        s.onerror = () => reject(new Error("Gagal memuat mesin OCR"));
        document.head.appendChild(s);
      });
    }
    return tesseractPromise;
  }

  function compressImageToDataUrl(file, maxW = 900, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          const scale = Math.min(1, maxW / (img.width || maxW));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          try { resolve(canvas.toDataURL("image/jpeg", quality)); }
          catch (_) { resolve(reader.result); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* Filter junk lines: page numbers, URLs, NIM/dates, boilerplate, OCR noise */
  function isJunkLine(line) {
    const t = line.trim();
    if (t.length < 4) return true;
    if (/^(page|hal|halaman|slide)\s*\d+(\s*[/ofdari]+\s*\d+)?$/i.test(t)) return true;
    if (/^\d+\s*([\/\-]\s*\d+)?$/.test(t)) return true;
    if (/^(https?:\/\/|www\.|mailto:)/i.test(t)) return true;
    if (/^(©|copyright|all rights reserved|daftar isi|table of contents|terima kasih|thank you|references|referensi|daftar pustaka)/i.test(t)) return true;
    if (/^(nama|nim|npm|kelas|dosen|fakultas|universitas|program studi|jurusan)\s*[:]/i.test(t)) return true;
    // Reject lines that are mostly punctuation/OCR garbage
    const letters = (t.match(/[a-zA-Z0-9]/g) || []).length;
    if (letters / t.length < 0.45) return true;
    return false;
  }

  function cleanLine(str) {
    return (str || "")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/[|~`^\\]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* Layout-Aware PDF Extractor: preserves real lines + detects headings by font size */
  async function extractPdfStructured(file, onProgress) {
    onProgress?.(12, "Memuat pembaca PDF...");
    const buf = await file.arrayBuffer();
    const pdfjs = await loadPdfJs();
    onProgress?.(28, "Menganalisis struktur halaman PDF...");
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
    const totalPages = Math.min(doc.numPages, 25);

    const allPageLines = [];
    const lineFreq = new Map();
    const allFontSizes = [];

    for (let p = 1; p <= totalPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();

      // Group text items into visual lines by Y-coordinate
      const rows = [];
      for (const item of content.items) {
        const txt = (item.str || "").trim();
        if (!txt) continue;
        const y = Math.round((item.transform?.[5] || 0) / 4) * 4;
        const x = item.transform?.[4] || 0;
        const h = Math.abs(item.height || item.transform?.[0] || 11);
        allFontSizes.push(h);

        let row = rows.find(r => Math.abs(r.y - y) <= 5);
        if (!row) {
          row = { y, maxH: h, parts: [] };
          rows.push(row);
        }
        row.maxH = Math.max(row.maxH, h);
        row.parts.push({ x, txt });
      }

      // Sort top-to-bottom (higher Y is higher on PDF page)
      rows.sort((a, b) => b.y - a.y);

      const pageLines = [];
      for (const row of rows) {
        row.parts.sort((a, b) => a.x - b.x);
        const text = cleanLine(row.parts.map(pt => pt.txt).join(" "));
        if (!text || isJunkLine(text)) continue;
        pageLines.push({ text, fontSize: row.maxH, page: p });
        const norm = text.toLowerCase();
        lineFreq.set(norm, (lineFreq.get(norm) || 0) + 1);
      }

      allPageLines.push(pageLines);
      onProgress?.(28 + Math.round((p / totalPages) * 58), `Membaca halaman ${p} dari ${totalPages}...`);
    }

    // Compute median body font size to accurately detect headings
    allFontSizes.sort((a, b) => a - b);
    const medianFont = allFontSizes[Math.floor(allFontSizes.length * 0.5)] || 11;

    // Build clean structured markdown-like text (stripping repeated headers/footers)
    const structuredLines = [];
    const sections = [];
    let currentSection = null;

    for (const pageLines of allPageLines) {
      let pageHasHeading = false;
      for (let i = 0; i < pageLines.length; i++) {
        const { text, fontSize } = pageLines[i];
        // Drop lines repeated on 3+ pages (running headers/footers)
        if (totalPages >= 3 && (lineFreq.get(text.toLowerCase()) || 0) >= 3) continue;

        const isLarge = fontSize >= medianFont * 1.18;
        const isNumberedHeading = /^(\d+(\.\d+)?\.?|[A-Z]\.|Bab\s+\d+|Materi\s+\d+)\s+[A-Z]/.test(text) && text.length <= 80;
        const isSlideTitle = i === 0 && !pageHasHeading && text.length >= 4 && text.length <= 75 && !/[.,;]$/.test(text);

        if ((isLarge || isNumberedHeading || isSlideTitle) && text.length <= 95 && !text.includes("?")) {
          pageHasHeading = true;
          const cleanTitle = text.replace(/^(\d+(\.\d+)?\.?|[A-Z]\.)\s+/, "").trim();
          currentSection = { title: cleanTitle, lines: [] };
          sections.push(currentSection);
          structuredLines.push(`## ${cleanTitle}`);
        } else {
          if (!currentSection) {
            currentSection = { title: "", lines: [] };
            sections.push(currentSection);
          }
          currentSection.lines.push(text);
          structuredLines.push(text);
        }
      }
    }

    return {
      rawText: structuredLines.join("\n"),
      sections
    };
  }

  /* Clean OCR text from PNG/JPG */
  async function extractImageText(file, onProgress) {
    onProgress?.(12, "Memuat mesin OCR...");
    const Tesseract = await loadTesseract();
    onProgress?.(26, "Membaca teks dari gambar...");
    const result = await Tesseract.recognize(file, "eng+ind", {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          onProgress?.(28 + Math.round(m.progress * 62), `Membaca teks gambar (${Math.round(m.progress * 100)}%)...`);
        }
      }
    });
    const raw = (result?.data?.text || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map(cleanLine)
      .filter(l => l && !isJunkLine(l))
      .join("\n");
    return raw;
  }

  /* Trim clean answer without cutting mid-word */
  function neatTruncate(str, maxLen) {
    const s = cleanLine(str);
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-]+$/, "") + "...";
  }

  /* Smart Q&A Parser — prioritizes structured Q/A, definitions, and slide headings */
  function parseTextToCards(rawText, fileName = "Materi", pdfSections = null) {
    const clean = (rawText || "").replace(/\r\n/g, "\n").replace(/-\n(?=[a-z])/g, "").trim();
    if (!clean) return [];

    const cards = [];
    const seen = new Set();
    const pushCard = (q, a) => {
      const qq = neatTruncate(q, 150);
      const aa = neatTruncate(a, 240);
      if (qq.length < 6 || aa.length < 8) return;
      if (qq.toLowerCase() === aa.toLowerCase()) return;
      const key = qq.toLowerCase().slice(0, 48);
      if (seen.has(key)) return;
      seen.add(key);
      cards.push({ q: qq, a: aa });
    };

    const ext = fileName.split(".").pop().toLowerCase();

    // 1. CSV / TSV
    if (ext === "csv" || ext === "tsv") {
      const sep = ext === "tsv" ? "\t" : ",";
      clean.split("\n").map(l => l.trim()).filter(Boolean).forEach((line, idx) => {
        const parts = line.split(sep).map(p => p.replace(/^"|"$/g, "").trim());
        if (parts.length >= 2) {
          const isHeader = idx === 0 && /question|pertanyaan|soal|term|front/i.test(parts[0]);
          if (!isHeader) pushCard(parts[0], parts.slice(1).join(", "));
        }
      });
      if (cards.length) return cards.slice(0, 15);
    }

    // 2. Explicit Q:/A: or Tanya:/Jawab: pairs
    const qaRegex = /(?:^|\n)\s*(?:Q|Question|Tanya|Soal)\s*[:.-]\s*(.+?)\n+\s*(?:A|Answer|Jawab|Jawaban)\s*[:.-]\s*(.+?)(?=\n\s*\n|\n\s*(?:Q|Question|Tanya|Soal)\s*[:.-]|$)/gis;
    for (const m of clean.matchAll(qaRegex)) {
      pushCard(m[1], m[2]);
    }

    // 3. Clean Term : Definition lines (only split on : / — / –, never math '=' equations!)
    const lines = clean.split("\n").map(l => cleanLine(l.replace(/^[-*•▪▸➢\d.)]+\s*/, ""))).filter(l => l && !isJunkLine(l));
    for (const line of lines) {
      if (line.startsWith("## ")) continue;
      const m = line.match(/^([A-Za-zÀ-ÿ0-9\s()\/\-]{3,50}?)\s*(?::|—|–)\s*(.{14,240})$/);
      if (m) {
        const term = m[1].trim();
        const def = m[2].trim();
        const badStart = /^(jika|apabila|misalkan|dimana|maka|untuk|contoh|catatan|note|example|if|when|where|let)\b/i.test(term);
        if (!badStart && term.split(" ").length <= 6 && !/^\d+$/.test(term)) {
          const qText = term.endsWith("?") ? term : `Apa yang dimaksud dengan ${term}?`;
          pushCard(qText, def);
        }
      }
    }

    // 4. Indonesian & English definition sentences ("X adalah ...", "X merupakan ...", "X is ...")
    const fullProse = lines.filter(l => !l.startsWith("## ")).join(" ");
    const sentences = fullProse
      .split(/(?<=[.!?])\s+/)
      .map(cleanLine)
      .filter(s => s.length >= 26 && s.length <= 240);

    for (const sent of sentences) {
      const defMatch = sent.match(/^([A-Za-zÀ-ÿ0-9\s()\/\-]{3,55}?)\s+(adalah|merupakan|yaitu|ialah|didefinisikan sebagai|means|refers to|is defined as|is a|is an|is the)\s+(.+)$/i);
      if (defMatch) {
        const term = defMatch[1].trim();
        const verb = defMatch[2].toLowerCase();
        const rest = defMatch[3].trim();
        if (term.split(" ").length <= 7 && !/^(ini|itu|hal|yang|dan|atau|this|that|it|they|there)$/i.test(term)) {
          const isIndo = /adalah|merupakan|yaitu|ialah|didefinisikan/.test(verb);
          pushCard(isIndo ? `Apa yang dimaksud dengan ${term}?` : `What is ${term}?`, `${term} ${verb} ${rest}`);
        }
      }
    }

    // 5. Slide / PDF Heading Sections (super clean for lecture slides!)
    const mdSections = [];
    if (pdfSections && pdfSections.length) {
      pdfSections.forEach(s => { if (s.title && s.lines.length) mdSections.push(s); });
    } else {
      const blocks = clean.split(/\n(?=##?\s+)/);
      blocks.forEach(blk => {
        // Take only the immediate paragraph right under the heading (stop at double newline)
        const firstSection = blk.split(/\n\s*\n/)[0] || blk;
        const bl = firstSection.split("\n").map(l => l.trim()).filter(Boolean);
        if (bl.length >= 2 && /^#{1,3}\s+/.test(bl[0])) {
          mdSections.push({ title: bl[0].replace(/^#{1,3}\s+/, "").trim(), lines: bl.slice(1) });
        }
      });
    }

    for (const sec of mdSections) {
      if (cards.length >= 12) break;
      const bodyLines = sec.lines.filter(l => l.length >= 8 && !isJunkLine(l)).slice(0, 3);
      if (!bodyLines.length) continue;
      const summary = bodyLines.join(" • ");
      if (summary.length < 18) continue;
      const q = sec.title.endsWith("?") ? sec.title : `Jelaskan poin utama tentang: ${sec.title}`;
      pushCard(q, summary);
    }

    if (cards.length >= 2) return cards.slice(0, 12);

    // 6. Clean fallback only if zero structured patterns matched
    const baseTitle = fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    const goodSentences = sentences.filter(s => s.length >= 35 && s.split(" ").length >= 6);
    const pool = goodSentences.length ? goodSentences : lines.filter(l => l.length >= 25);
    const step = Math.max(1, Math.floor(pool.length / 6));
    for (let i = 0; i < pool.length && cards.length < 6; i += step) {
      const s = pool[i];
      pushCard(`Ringkas konsep dari ${baseTitle} (Poin ${cards.length + 1})`, s);
    }

    return cards.slice(0, 12);
  }

  /* ✨ Gemini AI Smart Mode — Direct Vision for PNG/JPG & High-Quality Q&A for PDF/TXT */
  async function generateWithGemini({ apiKey, subject, text, imageDataUrl, fileName }, onProgress) {
    onProgress?.(55, "Gemini AI sedang menyusun soal rapi...");
    const prompt = `Kamu adalah asisten belajar mahasiswa yang sangat rapi dan akurat.
Buatkan 4 sampai 8 flashcard belajar yang SINGKAT, JELAS, dan SIAP UJIAN untuk mata kuliah "${subject}" berdasarkan materi berikut (dari file "${fileName}").

Aturan wajib:
- Gunakan bahasa yang sama dengan materi (Bahasa Indonesia jika materi Indonesia, English jika materi Inggris).
- Pertanyaan ("q") harus jelas, spesifik, dan langsung pada inti konsep/rumus (maksimal 120 karakter).
- Jawaban ("a") harus ringkas, akurat, dan mudah dihafal (maksimal 220 karakter).
- Abaikan nomor halaman, nama kampus, tanggal, header/footer, atau teks tidak penting.
- Kembalikan HANYA JSON array valid dengan format: [{"q": "...", "a": "..."}] tanpa teks tambahan.`;

    const parts = [{ text: prompt }];
    if (text && text.trim()) {
      parts.push({ text: "\n\nISI MATERI:\n" + text.slice(0, 18000) });
    }
    if (imageDataUrl) {
      const [meta, b64] = imageDataUrl.split(",");
      const mime = (meta.match(/data:([^;]+)/) || [])[1] || "image/jpeg";
      parts.push({ inline_data: { mime_type: mime, data: b64 } });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      })
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const msg = errJson?.error?.message || `HTTP ${res.status}`;
      throw new Error(`Gemini API gagal: ${msg}`);
    }

    const data = await res.json();
    const rawOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const jsonMatch = rawOut.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Format respons AI tidak valid. Coba lagi.");

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed) || !parsed.length) throw new Error("AI tidak menemukan materi soal di file ini.");

    return parsed
      .filter(it => it && it.q && it.a)
      .map(it => ({ q: String(it.q).trim(), a: String(it.a).trim() }))
      .slice(0, 12);
  }

  /* Main entry point */
  async function importFile(file, options = {}, onProgress) {
    const name = file.name || "Materi";
    const ext = name.split(".").pop().toLowerCase();
    const isImage = file.type.startsWith("image/") || ["png", "jpg", "jpeg", "webp"].includes(ext);
    const isPdf = file.type === "application/pdf" || ext === "pdf";
    const useAI = Boolean(options.useAI);
    const apiKey = (options.apiKey || getApiKey()).trim();
    const subject = options.subject || "Study";

    if (useAI && !apiKey) {
      throw new Error("Masukkan Gemini API Key dulu untuk memakai Mode AI Smart (atau pilih Mode Offline Smart).");
    }

    if (isImage) {
      const mode = options.imageMode || "both";
      onProgress?.(12, "Memproses gambar...");
      const dataUrl = await compressImageToDataUrl(file);
      const baseTitle = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");

      if (mode === "visual" && !useAI) {
        onProgress?.(100, "Selesai!");
        return {
          rawText: "",
          cards: [{
            q: `Review slide visual: ${baseTitle}`,
            a: `Pelajari konsep & rumus penting pada slide "${baseTitle}".`,
            image: dataUrl
          }]
        };
      }

      if (useAI) {
        // Direct Multimodal Vision — skips messy OCR completely!
        const aiCards = await generateWithGemini({ apiKey, subject, imageDataUrl: dataUrl, fileName: name }, onProgress);
        if (mode === "both" && aiCards[0]) aiCards[0].image = dataUrl;
        onProgress?.(100, "Selesai!");
        return { rawText: "", cards: aiCards };
      }

      let extracted = "";
      try { extracted = await extractImageText(file, onProgress); } catch (_) { extracted = ""; }
      const cards = parseTextToCards(extracted, name);
      onProgress?.(100, "Selesai!");

      if (cards.length) {
        if (mode === "both") cards[0].image = dataUrl;
        return { rawText: extracted, cards };
      }
      return {
        rawText: extracted,
        cards: [{
          q: `Pelajari gambar: ${baseTitle}`,
          a: extracted || `Kartu visual dari ${name}. Edit jawaban di bawah sesuai catatanmu.`,
          image: dataUrl
        }]
      };
    }

    if (isPdf) {
      const { rawText, sections } = await extractPdfStructured(file, onProgress);
      if (!rawText.trim()) {
        throw new Error("PDF ini berupa hasil scan gambar tanpa teks. Coba screenshot halamannya ke PNG/JPG lalu import!");
      }
      if (useAI) {
        const aiCards = await generateWithGemini({ apiKey, subject, text: rawText, fileName: name }, onProgress);
        onProgress?.(100, "Selesai!");
        return { rawText, cards: aiCards };
      }
      onProgress?.(92, "Menyusun flashcards rapi...");
      const cards = parseTextToCards(rawText, name, sections);
      onProgress?.(100, "Selesai!");
      if (!cards.length) throw new Error("Tidak ditemukan poin materi yang cukup jelas di PDF ini.");
      return { rawText, cards };
    }

    // Text / Markdown / CSV
    onProgress?.(35, "Membaca dokumen...");
    const text = await file.text();
    if (useAI) {
      const aiCards = await generateWithGemini({ apiKey, subject, text, fileName: name }, onProgress);
      onProgress?.(100, "Selesai!");
      return { rawText: text, cards: aiCards };
    }
    onProgress?.(88, "Menyusun flashcards...");
    const cards = parseTextToCards(text, name);
    onProgress?.(100, "Selesai!");
    if (!cards.length) throw new Error("Belum ditemukan pasangan tanya-jawab atau definisi di file ini.");
    return { rawText: text, cards };
  }

  return { importFile, parseTextToCards, getApiKey, setApiKey };
})();
