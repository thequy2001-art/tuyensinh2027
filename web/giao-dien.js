const $$ = (s, g = document) => [...g.querySelectorAll(s)];
const boDau = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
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
// Bản xem tĩnh trên GitHub Pages: không có máy chủ nên biểu mẫu chỉ để xem
if (document.body.dataset.tinh) document.addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); const f = e.target, b = f.querySelector(".xem-thu") || f.appendChild(Object.assign(document.createElement("p"), { className: "xem-thu ok" })); b.setAttribute("role", "status"); b.textContent = "Đây là bản xem giao diện. Phần này hoạt động khi chạy trên máy chủ."; }, true);
