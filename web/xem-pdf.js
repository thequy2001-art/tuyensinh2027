// Xem PDF ngay trong trang bằng PDF.js đặt trên máy chủ của Trường. Chỉ vẽ những trang đang ở gần màn hình để nhẹ máy.
const o = document.getElementById("xemPdf"), $ = (s) => document.querySelector(s);
const hong = () => { o.classList.add("hong"); $("#pdfBao").textContent = "Trình duyệt này chưa xem được tài liệu trong trang. Bạn bấm Mở toàn màn hình hoặc Tải về."; };
(async () => {
  const goc = new URL("pdfjs/", import.meta.url), pdf = await import(new URL("pdf.js", goc));
  pdf.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.js", goc).href;
  const viec = pdf.getDocument({ url: o.dataset.link, useWasm: false, wasmUrl: new URL("anh/", goc).href, standardFontDataUrl: new URL("phong/", goc).href, disableAutoFetch: true, disableStream: true });
  viec.onProgress = ({ loaded, total }) => { if (total) $("#pdfBao").textContent = `Đang mở tài liệu, ${Math.min(100, Math.round(loaded / total * 100))}%`; };
  const tl = await viec.promise, dau = await tl.getPage(1), co = dau.getViewport({ scale: 1 }), trang = []; let tyLe = 1, cho;
  $("#pdfTong").textContent = tl.numPages; $("#pdfBao").hidden = true; $("#pdfThanh").hidden = false;
  const rong = () => Math.max(200, o.clientWidth - 16) * tyLe;
  const ve = async (t) => {
    if (t.ban || t.dang) return; t.dang = true;
    const p = await tl.getPage(t.so), v1 = p.getViewport({ scale: 1 }), w = rong(), net = Math.min(devicePixelRatio || 1, 2), v = p.getViewport({ scale: w / v1.width * net }), c = document.createElement("canvas");
    c.width = Math.floor(v.width); c.height = Math.floor(v.height); t.o.style.aspectRatio = `${v1.width} / ${v1.height}`; t.viec = p.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: v });
    try { await t.viec.promise; if (t.dang) { t.o.replaceChildren(c); t.ban = c; } } catch (e) { if (e?.name !== "RenderingCancelledException") throw e; } finally { t.dang = false; t.viec = null; }
  };
  const bo = (t) => { t.viec?.cancel(); t.dang = false; if (t.ban) { t.ban.width = t.ban.height = 0; t.ban = null; t.o.replaceChildren(); } };
  const nhin = new IntersectionObserver((ds) => ds.forEach((d) => { const t = trang[d.target.dataset.so - 1]; d.isIntersecting ? ve(t).catch(hong) : bo(t); }), { root: o, rootMargin: "150% 0px" });
  for (let i = 1; i <= tl.numPages; i++) { const d = document.createElement("div"); d.className = "tp"; d.dataset.so = i; d.setAttribute("role", "img"); d.setAttribute("aria-label", `Trang ${i} của tài liệu`); d.style.aspectRatio = `${co.width} / ${co.height}`; trang.push({ so: i, o: d }); o.append(d); }
  const dat = () => { o.style.setProperty("--rong", rong() + "px"); $("#pdfTyLe").textContent = Math.round(tyLe * 100) + "%"; };
  const hienTai = () => { if (o.scrollTop + o.clientHeight >= o.scrollHeight - 4) return trang.length; const g = o.scrollTop + o.clientHeight / 3; let s = 1; for (const t of trang) if (t.o.offsetTop <= g) s = t.so; return s; };
  const dem = () => { $("#pdfSo").textContent = hienTai(); };
  const doi = () => { const s = hienTai(), t = trang[s - 1].o, le = (o.scrollTop - t.offsetTop) / t.offsetHeight; trang.forEach(bo); dat(); o.scrollTop = t.offsetTop + le * t.offsetHeight; trang.forEach((x) => { nhin.unobserve(x.o); nhin.observe(x.o); }); };
  dat(); trang.forEach((t) => nhin.observe(t.o)); o.addEventListener("scroll", dem, { passive: true });
  const phong = (k) => { tyLe = Math.min(3, Math.max(.5, +(tyLe + k).toFixed(2))); doi(); };
  $("#pdfTo").onclick = () => phong(.25); $("#pdfNho").onclick = () => phong(-.25);
  const toi = (k) => { const t = trang[Math.min(tl.numPages, Math.max(1, hienTai() + k)) - 1]; o.scrollTo({ top: t.o.offsetTop - 8, behavior: "smooth" }); };
  $("#pdfTruoc").onclick = () => toi(-1); $("#pdfSau").onclick = () => toi(1);
  let w = o.clientWidth; new ResizeObserver(() => { if (o.clientWidth === w) return; w = o.clientWidth; clearTimeout(cho); cho = setTimeout(doi, 150); }).observe(o);
})().catch(hong);
