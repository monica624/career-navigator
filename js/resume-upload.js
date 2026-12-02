/* ============================================================
   RESUME FILE UPLOAD — .txt, .pdf, .docx, .png, .jpg, .jpeg
   Reads the text out of the file and puts it in the resume text box.
   Libraries (pdf.js, mammoth, tesseract.js) are loaded from a CDN in
   resume-analyzer.html. This file must be loaded AFTER resume.js.
   ============================================================ */

(function () {
  const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  const MAX_MB = 10;
  let currentJob = 0; // if a new file is picked, ignore the result of the older one

  const $ = id => document.getElementById(id);

  function setStatus(message, type) {
    let el = $('uploadStatus');
    if (!el) {
      el = document.createElement('div');
      el.id = 'uploadStatus';
      el.setAttribute('role', 'status');
      el.style.cssText = 'font-size:0.85rem; margin:0 0 12px; min-height:1.2em;';
      $('resumeText').parentNode.insertBefore(el, $('resumeText'));
    }
    const colors = { ok: 'var(--success)', error: 'var(--danger)', info: 'var(--signal)' };
    el.style.color = colors[type] || 'var(--text-muted)';
    el.textContent = message;
  }

  /* ---------- Extractors: file -> plain text ---------- */

  async function readTxt(file) {
    return file.text();
  }

  async function readDocx(file) {
    if (typeof mammoth === 'undefined') throw new Error('LIB_MISSING');
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }

  async function readPdf(file) {
    if (typeof pdfjsLib === 'undefined') throw new Error('LIB_MISSING');
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(item => item.str + (item.hasEOL ? '\n' : ' ')).join('') + '\n';
    }
    return text;
  }

  async function readImage(file) {
    if (typeof Tesseract === 'undefined') throw new Error('LIB_MISSING');
    setStatus('Reading text from the image (OCR)… the first time can take a little longer.', 'info');
    const result = await Tesseract.recognize(file, 'eng', {
      logger: m => {
        if (m.status === 'recognizing text') {
          setStatus(`Reading text from the image… ${Math.round(m.progress * 100)}%`, 'info');
        }
      }
    });
    return result.data.text;
  }

  function detectType(file) {
    const name = file.name.toLowerCase();
    if (name.endsWith('.txt') || file.type === 'text/plain') return 'txt';
    if (name.endsWith('.pdf') || file.type === 'application/pdf') return 'pdf';
    if (name.endsWith('.docx')) return 'docx';
    if (name.endsWith('.doc')) return 'doc';
    if (/\.(png|jpe?g)$/.test(name) || /^image\/(png|jpeg)$/.test(file.type)) return 'image';
    return 'unknown';
  }

  /* ---------- Main handler ---------- */

  async function handleFile(file) {
    const job = ++currentJob;
    const type = detectType(file);

    if (type === 'doc') {
      setStatus('.doc (old Word format) is not supported. In Word, use "Save As" and choose .docx or PDF, then upload that file.', 'error');
      return;
    }
    if (type === 'unknown') {
      setStatus('This file type is not supported. Upload a PDF, Word (.docx), PNG, JPG or TXT file.', 'error');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setStatus(`File is too large (${(file.size / 1048576).toFixed(1)} MB). The maximum size is ${MAX_MB} MB.`, 'error');
      return;
    }

    setStatus(`Reading ${file.name}…`, 'info');

    try {
      let text;
      if (type === 'txt') text = await readTxt(file);
      else if (type === 'docx') text = await readDocx(file);
      else if (type === 'pdf') text = await readPdf(file);
      else text = await readImage(file);

      if (job !== currentJob) return; // another file was picked in the meantime

      text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

      if (!text) {
        setStatus(type === 'pdf'
          ? 'No text found in this PDF (it looks like a scanned PDF). Upload the resume as an image (PNG/JPG) or paste the text instead.'
          : 'No text found in this file. Try another file or paste the text instead.', 'error');
        return;
      }

      $('resumeText').value = text;
      $('errResume').classList.remove('show');

      const words = text.split(/\s+/).filter(Boolean).length;
      if (words < 50) {
        setStatus(`Read ${file.name}, but only ${words} words were found (50+ are needed). Check that the text is correct.`, 'error');
      } else {
        const note = type === 'image' ? ' OCR can make small mistakes, so check the text box.' : '';
        setStatus(`✓ ${file.name} — ${words} words read. Click "Analyze My Resume".${note}`, 'ok');
      }
    } catch (err) {
      if (job !== currentJob) return;
      console.error(err);
      if (err && err.message === 'LIB_MISSING') {
        setStatus('The file reader library did not load. Check your internet connection and refresh the page (Ctrl+Shift+R).', 'error');
      } else {
        setStatus('Could not read this file. It may be corrupt or password-protected. Try another file or paste the text instead.', 'error');
      }
    }
  }

  /* ---------- Wiring ---------- */

  document.addEventListener('DOMContentLoaded', () => {
    const input = $('resumeFile');
    if (!input) return;

    input.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      $('fileName').textContent = file.name;
      handleFile(file);
    });

    // Clear button — clears the text box, file name, status and results
    const row = document.querySelector('.resume-upload-row');
    if (row) {
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.id = 'clearResumeBtn';
      clearBtn.className = 'btn btn-ghost btn-danger';
      clearBtn.textContent = '🗑 Clear';
      clearBtn.addEventListener('click', () => {
        currentJob++; // cancels any file that is still being read
        input.value = '';
        $('fileName').textContent = 'No file selected';
        $('resumeText').value = '';
        $('errResume').classList.remove('show');
        $('resumeResults').innerHTML = '';
        setStatus('', '');
      });
      row.appendChild(clearBtn);
    }
  });
})();