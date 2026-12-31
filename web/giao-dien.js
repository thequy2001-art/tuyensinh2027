const $$ = (s, g = document) => [...g.querySelectorAll(s)];
const boDau = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
// Mã xét tuyển kiểu cũ có số 6 hoặc 7 ở đầu: 6140209S01 cũng tìm ra 140209S01
const boMaCu = (s) => s.replace(/^[67](?=\d{6}(s\d{2})?$)/, "");
// Kê khai nhập học: chọn tỉnh thì hiện đúng xã, phường của tỉnh đó
const ly = document.getElementById("lyLich");
if (ly) fetch(ly.dataset.diaChi).then((r) => r.json()).then(({ tinh }) => {
  $$(".diachi", ly).forEach((o) => { const t = o.querySelector("select[name$=_tinh]"), x = o.querySelector("select[name$=_xa]"), ve = (chon) => { const d = tinh.find((y) => y[0] === t.value); x.replaceChildren(new Option(d ? "Chọn xã, phường" : "Chọn tỉnh trước", ""), ...(d ? d[2].slice().sort((a, b) => a[1].localeCompare(b[1], "vi")).map(([k, n]) => new Option(n, k)) : [])); x.value = chon || ""; if (x.selectedIndex < 0) x.selectedIndex = 0; }; ve(x.dataset.chon); t.addEventListener("change", () => ve("")); });
  const g = document.getElementById("oGiong"), an = () => { ly.querySelector('.diachi[data-p="o"]').hidden = g.checked; }; g.addEventListener("change", an); an();
}).catch(() => {});
$$("[data-tu-gui]").forEach((o) => o.addEventListener("change", () => { if (!o.files.length) return; const l = o.closest("label"); l.classList.add("dang"); l.querySelector("span").textContent = "Đang tải lên, bạn chờ một chút"; o.form.submit(); }));
$$("[data-chep]").forEach((n) => n.addEventListener("click", async () => { try { await navigator.clipboard.writeText(n.dataset.chep); n.textContent = "Đã chép"; } catch { n.textContent = "Chưa chép được, hãy giữ để chọn"; } }));
// Chọn hoặc bỏ cả nhóm cột khi xuất danh sách
$$("[data-ca-nhom]").forEach((n) => n.addEventListener("click", () => { const o = [...n.closest("fieldset").querySelectorAll("input[type=checkbox]:not(:disabled)")], bat = o.some((x) => !x.checked); o.forEach((x) => { x.checked = bat; }); }));
// Giấy báo trúng tuyển: giảm dần cỡ chữ cho tới khi vừa một trang A4 (296 mm)
$$(".giaybao").forEach((g) => { g.classList.add("do"); for (let c = 12.5; c >= 8; c -= 0.25) { g.style.setProperty("--co", c + "pt"); if (g.scrollHeight <= 296 / 25.4 * 96) break; } g.classList.remove("do"); });
$$("[data-in]").forEach((n) => n.addEventListener("click", () => print()));
// Menu trên điện thoại
$$(".mo").forEach((n) => n.addEventListener("click", () => n.setAttribute("aria-expanded", document.getElementById("menu").classList.toggle("ra"))));
// Lọc nhóm ngành ở trang chủ
$$("[data-loc]").forEach((n) => n.addEventListener("click", () => {
  $$("[data-loc]").forEach((x) => x.setAttribute("aria-pressed", x === n));
  $$("[data-ds] > li").forEach((l) => { l.hidden = l.dataset.nhom !== n.dataset.loc; });
}));
// Tìm trong mục hỏi đáp, gõ không dấu cũng ra
const loc = document.getElementById("locHoi");
if (loc) loc.addEventListener("input", () => {
  const tu = boDau(loc.value).split(/\s+/).filter(Boolean); let co = 0;
  $$("#hoi-dap .hd").forEach((d) => { const c = boDau(d.textContent), h = tu.every((t) => c.includes(t)); d.hidden = !h; co += h; });
  document.getElementById("khongCo").hidden = co > 0;
});
// Nút gọi nhường chỗ cho logo HUEdu khi tới chân trang
const goi = document.querySelector(".noi"), chan = document.querySelector("footer img");
if (goi && chan) new IntersectionObserver(([e]) => goi.classList.toggle("an", e.isIntersecting)).observe(chan);
// Số liệu nổi trên biểu đồ
let meo;
const tat = () => { if (meo) { meo.remove(); meo = null; } };
$$("[data-meo]").forEach((o) => {
  const hien = () => { tat(); meo = document.createElement("div"); meo.className = "meo"; meo.textContent = o.dataset.meo; document.body.append(meo); const r = o.getBoundingClientRect(), m = meo.getBoundingClientRect(); meo.style.left = Math.max(8, Math.min(innerWidth - m.width - 8, r.left + r.width / 2 - m.width / 2)) + "px"; meo.style.top = Math.max(8, r.top - m.height + 14) + "px"; };
  o.addEventListener("pointerenter", hien); o.addEventListener("focus", hien); o.addEventListener("pointerleave", tat); o.addEventListener("blur", tat);
});
addEventListener("scroll", tat, { passive: true });
// Hỏi lại trước khi xoá; khoá nút gửi để không gửi hai lần
$$("form").forEach((f) => f.addEventListener("submit", (e) => {
  if (f.dataset.hoi && !confirm(f.dataset.hoi)) { e.preventDefault(); return; }
  if (f.method === "post") setTimeout(() => $$("button", f).forEach((b) => { b.disabled = true; }));
}));
addEventListener("pageshow", () => $$("form button").forEach((b) => { b.disabled = false; }));
// Bản tĩnh trên GitHub Pages: không có máy chủ nên tìm, lọc, so sánh chạy ngay trên máy người xem
if (document.body.dataset.tinh) {
  const goc = document.querySelector('script[src*="giao-dien.js"]').getAttribute("src").replace(/giao-dien\.js.*/, "");
  const qs = new URLSearchParams(location.search), dien = (t) => { const o = document.getElementById("o-" + t); if (o && qs.get(t)) o.value = qs.get(t); return (qs.get(t) || "").trim(); };
  document.addEventListener("submit", (e) => {
    const f = e.target, s = document.getElementById("o-nganh");
    if (f.method === "get") { if (s && f.contains(s)) { e.preventDefault(); location.href = goc + "so-sanh/" + (s.value ? s.value + "/" : "") + "index.html"; } return; }
    e.preventDefault(); e.stopImmediatePropagation();
    let b = f.querySelector(".xem-thu"); if (!b) { b = document.createElement("p"); b.className = "xem-thu ok"; b.setAttribute("role", "status"); f.append(b); }
    b.textContent = "Bản chạy thử chưa nhận câu hỏi trực tuyến. Bạn cần hỏi ngay thì gọi hotline 0823.476.555.";
  }, true);
  const the = $$(".ngs [data-tim]");
  if (the.length) {
    const q = boMaCu(boDau(dien("q"))), th = dien("to_hop"), pt = dien("phuong_thuc");
    if (q || th || pt) {
      let co = 0;
      the.forEach((a) => { const h = a.dataset.tim.includes(q) && (!th || a.dataset.th.split(" ").includes(th)) && (!pt || a.dataset.pt.split(" ").includes(pt)); a.parentElement.hidden = !h; co += h; });
      $$(".ngs .moi").forEach((m) => { m.parentElement.hidden = true; });
      $$(".lv").forEach((v) => { const n = $$(".ngs > li:not([hidden])", v).length; v.hidden = !n; v.querySelector("h2 small").textContent = n + " ngành"; });
      $$(".truot").forEach((t) => { t.hidden = true; });
      document.getElementById("demNganh").textContent = co ? `Có ${co} trên ${the.length} ngành. Chỉ tiêu năm nay là dự kiến.` : "Không có ngành nào khớp. Bạn thử bỏ bớt điều kiện lọc.";
    }
  }
  const kq = document.getElementById("ketQua"), tu = kq && dien("q");
  if (tu) fetch(goc + "tim-kiem.json").then((r) => r.json()).then((ds) => {
    const k = boMaCu(boDau(tu)), hop = ds.filter((d) => boDau(d[1] + " " + d[2]).includes(k)), tao = (t, c, g) => { const e = document.createElement(t); if (c) e.textContent = c; g.append(e); return e; };
    tao("p", `${hop.length} kết quả cho "${tu}".`, kq).className = "gc";
    for (const loai of ["Ngành", "Hỏi đáp", "Văn bản"]) {
      const l = hop.filter((d) => d[0] === loai); if (!l.length) continue; tao("h2", loai, kq);
      if (loai === "Hỏi đáp") l.forEach((d) => { const x = tao("details", "", kq); x.className = "hd"; tao("summary", d[1], x); tao("p", d[2], x); });
      else { const u = tao("ul", "", kq); u.className = "ds"; l.forEach((d) => { const li = tao("li", "", u), a = tao("a", "", li); a.href = goc + d[3]; tao("b", d[1], a); tao("small", d[2], li); }); }
    }
  });
}
