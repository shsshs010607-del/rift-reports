/**
 * 리프트바운드 카드깡 시뮬레이터 — 개봉 결과 이미지 저장 / 링크 복사 (공용)
 *
 * public/ 밑 정적 HTML 이라 번들러를 안 거치므로, 두 시뮬레이터(오리진·스피릿포지드)가
 * 이 파일 하나를 불러다 쓴다. 페이지는 결과가 그려질 때 RIBAShare 의 컨트롤러에
 * 정리된 데이터를 넘기고, 컨트롤러가 버튼·토스트·캔버스 렌더를 맡는다.
 *
 *   var share = RIBAShare.create({ anchor: againRow });   // 앵커 앞에 공유 바를 끼운다
 *   share.show({ kicker, title, sub, purchase, total, hits: [...], url, fileBase });
 *   share.hide();
 *
 * canvas 는 카드 이미지를 쓰지 않고 배지·글자만 그린다 — 외부 이미지 CORS 로 taint 되면
 * toBlob 이 막혀 다운로드가 실패할 수 있어서, 100% 저장되는 쪽을 택했다.
 */
(function () {
  "use strict";
  if (window.RIBAShare) return;

  var W = 1200, H = 675, SCALE = 2;
  var FONT = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  var MONO = '"Chakra Petch","Noto Sans KR",system-ui,sans-serif';

  /* 등급 색 — 페이지 CSS 변수와 같은 값(캔버스에서는 hex 로 직접 칠한다). */
  var RARITY_HEX = {
    Common: "#98a2b8",
    Uncommon: "#56d99a",
    Rare: "#5fa8ff",
    Epic: "#b477ff",
    AltArt: "#f5bd4a",
    Overnumbered: "#ff8a3d",
    Signature: "#ff3757",
    Token: "#cdbbea",
    Hanbok: "#ff5f8f"
  };

  var INK = {
    bg: "#0a1120",
    line: "rgba(255,255,255,.09)",
    text: "#f2f5fa",
    dim: "#93a3bd",
    faint: "#6d7c96",
    gold: "#f2c96b",
    up: "#4ade80",
    down: "#f87171"
  };

  function tr(s) {
    if (window.__simTr) {
      var out = window.__simTr(s);
      if (out) return out;
    }
    return s;
  }
  function isEn() {
    return document.documentElement.lang === "en" || window.__SIM_EN__ === true;
  }
  function fmt(n) {
    n = Math.round(Number(n) || 0);
    return n.toLocaleString(isEn() ? "en-US" : "ko-KR");
  }
  function won(n) {
    return "₩" + fmt(n);
  }
  function rgba(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  function fit(ctx, text, maxW) {
    text = String(text == null ? "" : text);
    if (ctx.measureText(text).width <= maxW) return text;
    var chars = text.split("");
    while (chars.length > 1 && ctx.measureText(chars.join("") + "…").width > maxW) chars.pop();
    return chars.join("") + "…";
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function today() {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : "" + n; }
    return d.getFullYear() + "." + p(d.getMonth() + 1) + "." + p(d.getDate());
  }
  function letterspace(ctx, px) {
    try { ctx.letterSpacing = px; } catch (e) { /* 구형 브라우저는 무시 */ }
  }

  /* ── 폰트 ─────────────────────────────────────────── */
  var fontPromise = null;
  function loadFonts() {
    if (fontPromise) return fontPromise;
    if (!document.fonts || !document.fonts.load) {
      fontPromise = Promise.resolve();
      return fontPromise;
    }
    var reqs = [
      '800 56px "Noto Sans KR"',
      '700 42px "Noto Sans KR"',
      '700 21px "Noto Sans KR"',
      '500 18px "Noto Sans KR"',
      '700 20px "Chakra Petch"'
    ];
    fontPromise = Promise.all(reqs.map(function (f) {
      return document.fonts.load(f).catch(function () {});
    })).then(function () {
      return document.fonts.ready;
    }).catch(function () {});
    return fontPromise;
  }

  /* ── 캔버스 ───────────────────────────────────────── */
  function drawCard(data) {
    var canvas = document.createElement("canvas");
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    var ctx = canvas.getContext("2d");
    ctx.scale(SCALE, SCALE);
    ctx.textBaseline = "alphabetic";

    var total = Number(data.total) || 0;
    var purchase = Number(data.purchase) || 0;
    var pl = total - purchase;
    var hits = data.hits || [];

    /* 배경 */
    ctx.fillStyle = INK.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = INK.gold;
    ctx.fillRect(0, 0, W, 3);
    ctx.strokeStyle = INK.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 3.5, W - 1, H - 4.5);

    /* 헤더 */
    ctx.fillStyle = INK.gold;
    ctx.font = '800 21px ' + MONO;
    letterspace(ctx, "3px");
    ctx.fillText("RIBA.GG", 56, 58);
    letterspace(ctx, "0px");
    ctx.fillStyle = INK.faint;
    ctx.font = '500 14px ' + FONT;
    ctx.textAlign = "right";
    ctx.fillText(today(), W - 56, 58);
    ctx.textAlign = "left";

    ctx.strokeStyle = INK.line;
    ctx.beginPath();
    ctx.moveTo(56, 84.5);
    ctx.lineTo(W - 56, 84.5);
    ctx.stroke();

    /* 제목 */
    ctx.fillStyle = INK.dim;
    ctx.font = '700 14px ' + FONT;
    letterspace(ctx, "1.6px");
    ctx.fillText(fit(ctx, data.kicker || "", 900).toUpperCase(), 56, 124);
    letterspace(ctx, "0px");

    ctx.fillStyle = INK.text;
    ctx.font = '700 42px ' + FONT;
    ctx.fillText(fit(ctx, data.title || "", W - 112), 56, 176);

    ctx.fillStyle = INK.dim;
    ctx.font = '500 18px ' + FONT;
    ctx.fillText(fit(ctx, data.sub || "", W - 112), 56, 208);

    /* 왼쪽: 총 예상 가치 */
    ctx.fillStyle = INK.faint;
    ctx.font = '700 14px ' + FONT;
    letterspace(ctx, "0.8px");
    ctx.fillText(tr("총 예상 가치"), 56, 268);
    letterspace(ctx, "0px");

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 54px ' + FONT;
    ctx.fillText(fit(ctx, won(total), 476), 56, 328);

    ctx.font = '500 18px ' + FONT;
    ctx.fillStyle = INK.dim;
    var paid = tr("구매가") + " " + won(purchase);
    ctx.fillText(paid, 56, 366);
    var paidW = ctx.measureText(paid).width;

    ctx.fillStyle = pl > 0 ? INK.up : pl < 0 ? INK.down : INK.dim;
    ctx.font = '700 18px ' + FONT;
    var sign = pl > 0 ? "+" : pl < 0 ? "-" : "";
    var roi = purchase ? (pl / purchase) * 100 : 0;
    var plText = "  " + tr("손익") + " " + sign + won(Math.abs(pl)) +
      (purchase ? " (" + (roi > 0 ? "+" : "") + roi.toFixed(1) + "%)" : "");
    ctx.fillText(fit(ctx, plText, 476 - paidW), 56 + paidW, 366);

    ctx.fillStyle = INK.faint;
    ctx.font = '500 13px ' + FONT;
    ctx.fillText(fit(ctx, data.note || tr("해외 시세 기준 예상가"), 476), 56, 398);

    /* 오른쪽: 베스트 풀 */
    var px = 560, pw = W - 56 - px;
    ctx.strokeStyle = INK.line;
    ctx.beginPath();
    ctx.moveTo(px - 32.5, 240.5);
    ctx.lineTo(px - 32.5, 560.5);
    ctx.stroke();

    ctx.fillStyle = INK.dim;
    ctx.font = '700 14px ' + FONT;
    letterspace(ctx, "0.8px");
    ctx.fillText(tr("베스트 풀"), px, 246);
    letterspace(ctx, "0px");
    var bestW = ctx.measureText(tr("베스트 풀")).width;
    ctx.fillStyle = INK.faint;
    ctx.font = '700 13px ' + MONO;
    ctx.fillText(hits.length ? "TOP " + hits.length : "", px + bestW + 10, 246);

    if (!hits.length) {
      ctx.fillStyle = INK.faint;
      ctx.font = '600 20px ' + FONT;
      ctx.fillText(tr("히트 카드 없음"), px, 330);
      ctx.font = '500 15px ' + FONT;
      ctx.fillText(tr("일반·특별 카드만 나왔어요"), px, 358);
    } else {
      var rowH = 58, top = 268;
      hits.slice(0, 5).forEach(function (h, i) {
        var y = top + i * rowH;
        if (i % 2 === 0) {
          ctx.fillStyle = "rgba(255,255,255,.025)";
          roundRect(ctx, px - 14, y, pw + 14, rowH - 6, 6);
          ctx.fill();
        }
        var cy = y + (rowH - 6) / 2;

        ctx.fillStyle = INK.faint;
        ctx.font = '700 17px ' + MONO;
        ctx.fillText(i + 1 < 10 ? "0" + (i + 1) : "" + (i + 1), px, cy + 6);

        var color = RARITY_HEX[h.rarityKey] || INK.dim;
        var label = tr(h.rarityLabel || h.rarityKey || "");
        ctx.font = '700 12px ' + FONT;
        var bw = ctx.measureText(label).width + 18;
        ctx.fillStyle = rgba(color, 0.16);
        roundRect(ctx, px + 36, cy - 11, bw, 22, 4);
        ctx.fill();
        ctx.strokeStyle = rgba(color, 0.5);
        ctx.lineWidth = 1;
        roundRect(ctx, px + 36.5, cy - 10.5, bw - 1, 21, 4);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillText(label, px + 45, cy + 4);

        var nameX = px + 36 + bw + 14;
        var priceText = h.price == null ? "—" : won(h.price);
        ctx.font = '700 19px ' + FONT;
        var priceW = ctx.measureText(priceText).width;
        ctx.fillStyle = INK.text;
        ctx.font = '600 19px ' + FONT;
        ctx.fillText(fit(ctx, tr(h.name || ""), pw - (nameX - px) - priceW - 16), nameX, cy + 7);
        ctx.textAlign = "right";
        ctx.fillStyle = h.price == null ? INK.faint : INK.text;
        ctx.font = '700 19px ' + FONT;
        ctx.fillText(priceText, W - 56, cy + 7);
        ctx.textAlign = "left";
      });
    }

    /* 푸터 워터마크 */
    ctx.strokeStyle = INK.line;
    ctx.beginPath();
    ctx.moveTo(56, 610.5);
    ctx.lineTo(W - 56, 610.5);
    ctx.stroke();
    ctx.fillStyle = INK.dim;
    ctx.font = '600 16px ' + FONT;
    ctx.fillText(tr("riba.gg · 리프트바운드 카드깡 시뮬레이터"), 56, 644);
    ctx.textAlign = "right";
    ctx.fillStyle = INK.faint;
    ctx.font = '500 13px ' + MONO;
    ctx.fillText((data.url || "https://riba.gg").replace(/^https?:\/\//, ""), W - 56, 644);
    ctx.textAlign = "left";

    return canvas;
  }

  function saveCanvas(canvas, fileBase) {
    var name = (fileBase || "riba-gg-pull") + ".png";
    function done(blob) {
      if (!blob) { toast(tr("이미지를 만들지 못했어요")); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
      toast(tr("결과 이미지를 저장했어요"));
    }
    if (canvas.toBlob) {
      canvas.toBlob(done, "image/png");
    } else {
      var dataUrl = canvas.toDataURL("image/png");
      var bin = atob(dataUrl.split(",")[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      done(new Blob([arr], { type: "image/png" }));
    }
  }

  function canvasBlob(canvas) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) { resolve(b || null); }, "image/png");
      } else {
        try {
            var dataUrl = canvas.toDataURL("image/png");
            var bin = atob(dataUrl.split(",")[1]);
            var arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            resolve(new Blob([arr], { type: "image/png" }));
        } catch (e) { resolve(null); }
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        ta.remove();
        ok ? resolve() : reject(new Error("execCommand"));
      } catch (e) {
        ta.remove();
        reject(e);
      }
    });
  }

  /* ── 토스트 ───────────────────────────────────────── */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "riba-share-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("on");
    }, 2600);
  }

  /* ── 스타일 (한 곳에서만 정의) ────────────────────── */
  var CSS = [
    ".riba-share{width:100%;max-width:640px;margin:26px auto 0;padding:16px;",
    "border:1px solid rgba(255,255,255,.12);border-radius:8px;background:#101827;",
    "font-family:" + FONT + ";text-align:left;}",
    ".riba-share.inline{margin:10px auto 0;padding:13px;}",
    ".riba-share.inline .riba-share-head{margin-bottom:9px;}",
    ".riba-share[hidden]{display:none;}",
    ".riba-share-head{display:flex;align-items:baseline;gap:10px;margin:0 0 12px;}",
    ".riba-share-head b{font-size:13.5px;font-weight:700;color:#dfe6f2;letter-spacing:.2px;}",
    ".riba-share-head span{font-size:11.5px;color:#7d8ba2;}",
    ".riba-share-btns{display:flex;gap:8px;flex-wrap:wrap;}",
    ".riba-share-btn{flex:1 1 180px;display:inline-flex;align-items:center;justify-content:center;gap:7px;",
    "padding:12px 16px;border-radius:6px;border:1px solid rgba(255,255,255,.16);background:#172033;",
    "color:#e8eef8;font:700 13.5px/1 " + FONT + ";cursor:pointer;transition:background .15s,border-color .15s;}",
    ".riba-share-btn:hover{background:#1d2942;border-color:rgba(255,255,255,.28);}",
    ".riba-share-btn.primary{background:#c9d6ef;color:#0e1526;border-color:transparent;}",
    ".riba-share-btn.primary:hover{background:#dbe5f7;}",
    ".riba-share-btn:active{transform:translateY(1px);}",
    ".riba-share-btn svg{flex:none;opacity:.9;}",
    ".riba-share-toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,10px);",
    "padding:11px 18px;border-radius:6px;border:1px solid rgba(255,255,255,.16);background:#16202f;",
    "color:#eef3fb;font:600 13px/1.2 " + FONT + ";box-shadow:0 12px 28px rgba(0,0,0,.45);",
    "opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;z-index:9999;}",
    ".riba-share-toast.on{opacity:1;transform:translate(-50%,0);}",
    "@media (max-width:620px){.riba-share{padding:14px 12px;}.riba-share-btn{flex:1 1 100%;}}"
  ].join("");

  function ensureCss() {
    if (document.getElementById("ribaShareCss")) return;
    var style = document.createElement("style");
    style.id = "ribaShareCss";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  var ICON_IMG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/></svg>';
  var ICON_LINK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H6a2 2 0 0 0-2 2v9"/></svg>';
  var ICON_SHARE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13"/><path d="m7 8 5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>';

  /* ── 컨트롤러 ─────────────────────────────────────── */
  function create(opts) {
    ensureCss();
    opts = opts || {};
    var anchor = opts.anchor;
    var data = null;
    var busy = false;

    var bar = document.createElement("div");
    bar.className = "riba-share";
    bar.hidden = true;
    var canNativeShare = typeof navigator.share === 'function';
    bar.innerHTML =
      '<div class="riba-share-head"><b>' + tr("결과 공유") + '</b>' +
      '<span>' + tr("카톡·인스타로 바로 보내거나, 이미지로 저장하세요") + '</span></div>' +
      '<div class="riba-share-btns">' +
        (canNativeShare
          ? '<button type="button" class="riba-share-btn primary" data-act="share">' + ICON_SHARE + '<span>' + tr("결과 공유하기") + '</span></button>'
          : '') +
        '<button type="button" class="riba-share-btn" data-act="img">' + ICON_IMG + '<span>' + tr("이미지 저장") + '</span></button>' +
        '<button type="button" class="riba-share-btn" data-act="link">' + ICON_LINK + '<span>' + tr("링크 복사") + '</span></button>' +
      '</div>';

    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
    else document.body.appendChild(bar);

    function shareText(d) {
      var best = (d.hits || [])[0];
      var line = best ? tr(best.name) + (best.price != null ? " " + won(best.price) : "") : "";
      return [d.title, d.sub, line].filter(Boolean).join(" · ") + "\n" + d.url;
    }

    /** 결과를 이미지로 만들어 OS 공유 시트(카톡·인스타 등)로 넘긴다. 안 되는 브라우저는 링크/텍스트만. */
    function nativeShare(btn) {
      if (busy) return;
      var label = btn ? btn.querySelector("span") : null;
      var before = label ? label.textContent : "";
      if (label) label.textContent = tr("공유 창 여는 중…");
      busy = true;
      loadFonts().then(function () {
        return canvasBlob(drawCard(data));
      }).then(function (blob) {
        var name = (data.fileBase || "riba-gg-pull") + ".png";
        var payload = { title: data.title, text: shareText(data), url: data.url };
        if (blob) {
          try {
            var file = new File([blob], name, { type: "image/png" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) payload.files = [file];
          } catch (e) { /* File 생성 불가 → 텍스트만 */ }
        }
        return navigator.share(payload);
      }).then(function () {
        toast(tr("공유 창을 열었어요"));
      }).catch(function (err) {
        if (err && (err.name === "AbortError" || err.name === "NotAllowedError")) return;
        toast(tr("공유가 안 되면 이미지 저장이나 링크 복사를 써 주세요"));
      }).then(function () {
        busy = false;
        if (label) label.textContent = before;
      });
    }

    bar.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-act]") : null;
      if (!btn || !data) return;
      var act = btn.getAttribute("data-act");

      if (act === "share") {
        nativeShare(btn);
        return;
      }

      if (act === "img") {
        if (busy) return;
        busy = true;
        var label = btn.querySelector("span");
        var before = label ? label.textContent : "";
        if (label) label.textContent = tr("이미지 만드는 중…");
        loadFonts().then(function () {
          var canvas = drawCard(data);
          saveCanvas(canvas, data.fileBase);
        }).catch(function () {
          toast(tr("이미지를 만들지 못했어요"));
        }).then(function () {
          busy = false;
          if (label) label.textContent = before;
        });
        return;
      }

      if (act === "link") {
        copyText(data.url).then(function () {
          toast(tr("링크를 복사했어요"));
        }).catch(function () {
          toast(tr("복사하지 못했어요 — 주소를 직접 복사해 주세요"));
        });
      }
    });

    return {
      show: function (next) {
        if (!next) return;
        data = next;
        bar.hidden = false;
      },
      hide: function () {
        bar.hidden = true;
        data = null;
      },
      /** 결과 화면의 특정 칸(버튼 바로 옆/아래)으로 공유 바를 옮겨 붙인다. */
      mount: function (target) {
        if (!target || !bar.parentNode) return;
        bar.classList.add("inline");
        if (bar.parentNode !== target) target.appendChild(bar);
      }
    };
  }

  window.RIBAShare = { create: create, draw: drawCard, loadFonts: loadFonts };
})();
