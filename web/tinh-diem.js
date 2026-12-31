// Thử điểm và đổi chứng chỉ. Mọi phép tính chạy trên máy người xem, không gửi điểm về máy chủ.
{
const $ = (i) => document.getElementById(i), vn = (x) => x.toFixed(2).replace(".", ",");
const so = (t) => { t = String(t || "").trim().replace(",", "."); if (!t) return null; const x = +t; return isFinite(x) ? x : NaN; };
const the = (ten, lop, chu) => { const e = document.createElement(ten); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; };

/** Ưu tiên: từ 22,50 trở lên giảm dần (Thông tư 06/2026, Điều 7). Điểm cộng thì cộng đủ, không giảm. */
const uuTien = (tong, muc) => Math.round((tong >= 22.5 ? muc * (30 - tong) / 7.5 : muc) * 100 + 1e-6) / 100;

function tinhDiem(dl, v) {
  const thi = v.pt === "100";
  return dl.nganh.flatMap((n) => {
    const [c5, c6] = n.chuan[v.pt] || [];
    if (!n.pt[v.pt] || !c6) return [];
    // Tổ hợp có tổng cao nhất trong các tổ hợp đủ điểm
    const t = n.pt[v.pt].map((c) => dl.toHop[c].every((m) => m in v.mon) ? { c, tong: dl.toHop[c].reduce((s, m) => s + v.mon[m], 0) } : null).filter(Boolean).sort((a, b) => b.tong - a.tong)[0];
    if (!t) return [];
    const mucCong = Math.min(dl.cong, v.cong + (n.congThem ? v.congThem || 0 : 0)), cong = Math.min(mucCong, 30 - t.tong), coCong = Math.min(30, t.tong + mucCong), ut = uuTien(coCong, v.uuTien);
    const diem = Math.min(30, +(coCong + ut).toFixed(2)), lech = +(diem - c6).toFixed(2), nk = dl.toHop[t.c].slice(1);
    let luu = "";
    if (thi && "MN".includes(t.c[0])) {
      const khac = Object.keys(v.mon).filter((m) => m !== "Toán" && m !== "Ngữ văn" && !v.nangKhieu.includes(m)).map((m) => v.mon[m]);
      if ("Toán" in v.mon && "Ngữ văn" in v.mon && khac.length && v.mon["Toán"] + v.mon["Ngữ văn"] + Math.max(...khac) < 15) luu = "Toán, Văn và một môn chưa đủ 15 điểm";
      else if (nk.some((m) => v.mon[m] < 5)) luu = "Điểm năng khiếu dưới 5";
    } else if (thi && n.nguongToan && (t.tong < n.nguongTong || v.mon["Toán"] < n.nguongToan)) luu = `Cần Toán ${vn(n.nguongToan)} và tổng ${vn(n.nguongTong)}`;
    else if (thi && t.tong < n.nguongTong) luu = `Chưa đạt tổng ${vn(n.nguongTong)}`;
    const muc = luu ? "do2" : diem - Math.max(c5 || 0, c6) >= .995 ? "xanh2" : diem - Math.min(c5 || c6, c6) < -.5 ? "do2" : "moi";
    return [{ n, c: t.c, tong: t.tong, cong, ut, diem, lech, luu, muc, c5, c6 }];
  }).sort((a, b) => !!a.luu - !!b.luu || b.lech - a.lech);
}

const fd = $("thuDiem");
if (fd) {
  const dl = JSON.parse($("duLieu").textContent), nangKhieu = (c) => (dl.toHop[Object.keys(dl.toHop).sort().find((k) => k[0] === c)] || []).slice(1), NK = { M: nangKhieu("M"), N: nangKhieu("N") };
  const qs = new URLSearchParams(location.search);
  if (qs.get("cc")) { if (qs.get("mon") === "p") { $("m2").value = "Tiếng Pháp"; $("d2").value = qs.get("cc").replace(".", ","); } else { $("cc").value = qs.get("cc"); $("them").open = true; } }
  const ve = () => {
    const mon = {}, doc = (id, ten, max = 10) => { const e = $(id), x = so(e.value), ok = x === null || (x >= 0 && x <= max); e.closest(".o,.mon2").classList.toggle("sai", !ok); e.setAttribute("aria-invalid", !ok); if (x !== null && ok && ten) mon[ten] = x; return ok && x !== null ? x : 0; };
    const pt = $("pt").value, thi = pt === "100", nk = thi ? $("nk").value : "";
    doc("d-toan", "Toán"); doc("d-van", "Ngữ văn"); doc("d1", $("m1").value); if ($("m2").value !== $("m1").value) doc("d2", $("m2").value);
    document.querySelectorAll(".chi-thpt").forEach((e) => { e.hidden = !thi; }); document.querySelectorAll(".chi-nk").forEach((e) => { e.hidden = !nk; });
    if (thi && $("cc").value) mon["Tiếng Anh"] = Math.max(mon["Tiếng Anh"] || 0, +$("cc").value);
    if (nk) { $("lk1").textContent = NK[nk][0]; $("lk2").textContent = NK[nk][1]; doc("k1", NK[nk][0]); doc("k2", NK[nk][1]); }
    const cu = $("tn").value === "0", muc = (cu ? 0 : +$("kv").value) + +$("dt").value; $("kv").disabled = cu;
    $("gut").textContent = cu ? "Ưu tiên khu vực chỉ dành cho năm tốt nghiệp và một năm kế tiếp." : muc ? `Mức của bạn: ${vn(muc)} điểm. Từ 22,50 điểm trở lên, mức này giảm dần.` : "Khu vực tính theo trường THPT bạn học lâu nhất.";
    const l = tinhDiem(dl, { pt, mon, cong: doc("cg", "", dl.cong), congThem: $("cn") ? doc("cn", "", dl.cong) : 0, uuTien: muc, nangKhieu: [...NK.M, ...NK.N] });
    const xanh = l.filter((x) => x.muc === "xanh2").length;
    $("dkq").textContent = l.length ? (xanh ? `${xanh} trong ${l.length} ngành: điểm của bạn hơn rõ mức chuẩn cũ` : `${l.length} ngành hợp tổ hợp của bạn`) : "Nhập điểm ít nhất 3 môn cùng tổ hợp";
    $("canh").hidden = !l.length;
    $("kd").replaceChildren(...l.map((x) => {
      const li = the("li"), a = the("a", "", x.n.ten), t = the("div"), b = the("b"); a.href = x.n.link; b.append(a);
      t.append(b, the("small", "", `${x.c}, chuẩn ${dl.nam - 1}: ${vn(x.c6)}${x.c5 ? `, ${dl.nam - 2}: ${vn(x.c5)}` : ""}`));
      const [cu6, moi] = x.n.chiTieu; if (cu6 && moi && moi < cu6 * .8) t.append(the("small", "", `Chỉ tiêu ${cu6} còn ${moi}`));
      if (x.ut || x.cong) t.append(the("small", "", vn(x.tong) + (x.cong ? ` + điểm cộng ${vn(x.cong)}` : "") + (x.ut ? ` + ưu tiên ${vn(x.ut)}` : "")));
      const p = the("div"); p.append(the("div", "d", vn(x.diem)), the("span", "nhan " + x.muc, x.luu ? "chưa đủ điều kiện" : x.lech < 0 ? "thiếu " + vn(-x.lech) : x.lech ? "hơn " + vn(x.lech) : "bằng"));
      if (x.luu) t.append(the("small", "loi", x.luu)); li.append(t, p); return li;
    }));
  };
  fd.addEventListener("input", ve); fd.addEventListener("change", ve); fd.addEventListener("submit", (e) => e.preventDefault()); addEventListener("pageshow", ve); ve();
}

const fc = $("doiCC");
if (fc) {
  const cc = JSON.parse($("duLieuCC").textContent);
  const ve = () => {
    const c = cc[$("loai").value], max = [].concat(c.toi_da), o = [...document.querySelectorAll("#onhap input")];
    const v = o.map((e, i) => { const x = so(e.value); return x === null || (x >= 0 && x <= max[i]) ? x : NaN; });
    const du = v.every((x) => x !== null && !isNaN(x)), le = !!c.buoc && du && v[0] * 2 % 1 !== 0;
    o.forEach((e, i) => e.closest(".o").classList.toggle("sai", (v[i] !== null && isNaN(v[i])) || le));
    let n = -1; if (du && !le) c.bac.forEach((r, i) => { if ([].concat(r[0]).every((m, k) => v[k] >= m)) n = i; });
    const r = c.bac[n]; $("cd").textContent = r ? vn(r[3]) : "–";
    $("cb").textContent = r ? `Mức ${r[1]}, tương đương ${r[2]}. Dùng thay điểm môn ${c.mon}.` : v.some((x) => x !== null && isNaN(x)) || le ? "Điểm chưa đúng, bạn xem lại." : du ? "Chưa đạt mức thấp nhất để quy đổi." : c.ky_nang ? "Nhập đủ điểm 4 kỹ năng." : "Nhập điểm của bạn.";
    $("dung").hidden = !r; if (r) $("dung").href = $("dung").dataset.link + `?cc=${r[3]}&mon=${c.mon === "Tiếng Pháp" ? "p" : "a"}`;
    document.querySelectorAll("[data-cc]").forEach((t) => { t.hidden = t.dataset.cc !== $("loai").value; }); document.querySelectorAll("[data-cc] tbody tr").forEach((t) => t.classList.remove("dc")); if (r) document.querySelector(`[data-cc="${$("loai").value}"] tbody`).rows[n].classList.add("dc");
  };
  const o = () => {
    const c = cc[$("loai").value]; $("onhap").replaceChildren(...(c.ky_nang || [c.nhan || "Điểm tổng"]).map((t, i) => { const d = the("div", "o"), l = the("label", "", t), e = the("input"); l.htmlFor = e.id = "c" + i; e.inputMode = "decimal"; e.autocomplete = "off"; d.append(l, e); return d; }));
    $("ghi").textContent = c.ghi_chu || ""; ve();
  };
  $("loai").addEventListener("change", o); fc.addEventListener("input", (e) => e.target !== $("loai") && ve()); fc.addEventListener("submit", (e) => e.preventDefault()); o();
}
}
