  /* ---------- Claude inside the page: only when the page is open in Claude ---------- */
  const capC = {};
  const cap = async (n) => {
    if (capC[n] === undefined) capC[n] = (await Promise.resolve(window.claude?.use?.(n)).catch(() => null)) || null;
    return capC[n];
  };
  const aiErr = (e) =>
    ({
      not_granted: 'Claude is not allowed on this page. You can carry on by hand.',
      rate_limited: 'Too many requests just now. Try again in a minute.',
      image_rejected: 'That picture could not be read. Try a clearer photo.',
      images_unavailable: 'Pictures cannot be read here. Paste the text instead.',
      prompt_too_large: 'That is too much to read at once. Use fewer pages.',
      invalid_json: 'The answer came back unclear. Try again.',
      refused: 'Claude could not read this file.',
    })[e?.code] || 'It did not finish. Try again.';
  const jsL = {};
  const loadJS = (u) =>
    (jsL[u] ??= new Promise((y, n) => {
      const s = document.createElement('script');
      s.src = u;
      s.onload = y;
      s.onerror = () => {
        delete jsL[u];
        n(Error('load'));
      };
      document.head.append(s);
    }));
  async function openFiles(files) {
    const img = [],
      txt = [];
    for (const f of files) {
      if (/^image\//.test(f.type)) {
        img.push(await shrink(f, 1600, 0.86));
        continue;
      }
      if (/pdf/.test(f.type) || /\.pdf$/i.test(f.name)) {
        await loadJS('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
        const L = window.pdfjsLib;
        L.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const pdf = await L.getDocument({ data: await f.arrayBuffer() }).promise;
        for (let p = 1; p <= Math.min(pdf.numPages, 4); p++) {
          const g = await pdf.getPage(p),
            tc = await g.getTextContent();
          let y = null,
            xe = null,
            s = '';
          for (const i of tc.items) {
            if (!i.str.trim()) continue;
            if (y !== null && Math.abs(i.transform[5] - y) > 3) {
              s += '\n';
              xe = null;
            } else if (xe !== null) s += i.transform[4] - xe > Math.max(5, (i.height || 9) * 0.7) ? '\t' : ' ';
            s += i.str;
            y = i.transform[5];
            xe = i.transform[4] + (i.width || 0);
          }
          if (s.trim().length > 60) txt.push(s);
          else {
            const v = g.getViewport({ scale: 1.7 }),
              c = document.createElement('canvas');
            c.width = v.width;
            c.height = v.height;
            await g.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
            img.push(await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88)));
          }
        }
        continue;
      }
      if (/\.xlsx?$/i.test(f.name)) {
        await loadJS('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
        const X = window.XLSX,
          w = X.read(await f.arrayBuffer(), { cellDates: true, dateNF: 'yyyy-mm-dd' });
        txt.push(
          w.SheetNames.map((n) => X.utils.sheet_to_csv(w.Sheets[n], { dateNF: 'yyyy-mm-dd' }))
            .join('\n')
            .slice(0, 40000),
        );
        continue;
      }
      txt.push((await f.text()).slice(0, 20000));
    }
    return { img, txt };
  }
  async function shrink(f, max, q, url) {
    const b = await createImageBitmap(f),
      k = Math.min(1, max / Math.max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = Math.round(b.width * k);
    c.height = Math.round(b.height * k);
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return url ? c.toDataURL('image/jpeg', q) : new Promise((r) => c.toBlob(r, 'image/jpeg', q));
  }
  const CATL = () => JSON.stringify(VAC.map((v) => ({ vaccine_id: v.id, name: v.n, routes: v.r })));

