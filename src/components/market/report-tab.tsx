"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Send } from "lucide-react";

import { MARKET_REPORT_CATEGORIES, MARKET_REPORT_NOTICE } from "@/lib/market";
import { cn } from "@/lib/utils";

type Category = (typeof MARKET_REPORT_CATEGORIES)[number]["value"];

const DETAIL_MIN = 10;
const DETAIL_MAX = 1000;
const TARGET_MAX = 200;

const inputCls =
  "w-full rounded-md border border-line bg-card px-3 py-2 text-body-md text-ink placeholder:text-ink-soft/60 focus:border-primary focus:outline-none";
const labelCls = "mb-1 block text-label-md font-bold text-ink-soft";

/**
 * 신고 탭 — 매물 ID 없이도 접수하는 관리자 확인용 신고 양식.
 *
 * · 접수 내용은 비공개(관리자 DB)이며 화면·API 응답 어디에도 원문을 다시 보여 주지 않는다.
 * · 저장·중복 방지·속도 제한은 POST /api/market/general-reports(zod + service_role RPC)가 맡는다.
 * · 공개 게시판에 신고 원문·상대방 개인정보를 올리면 명예훼손·개인정보 위험이 있으므로
 *   이 탭에는 짧은 주의 문구만 둔다.
 */
export function ReportTab() {
  const [category, setCategory] = useState<Category>("fraud");
  const [targetRef, setTargetRef] = useState("");
  const [detail, setDetail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ duplicate: boolean } | null>(null);

  const detailLength = detail.trim().length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const text = detail.trim();
    if (text.length < DETAIL_MIN) {
      setError(`신고 내용은 ${DETAIL_MIN}자 이상 적어 주세요.`);
      return;
    }
    if (text.length > DETAIL_MAX) {
      setError(`신고 내용은 ${DETAIL_MAX}자까지 쓸 수 있습니다.`);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/market/general-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          targetRef: targetRef.trim() || null,
          detail: text,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        duplicate?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "신고를 접수하지 못했습니다.");
      setDone({ duplicate: Boolean(data.duplicate) });
      setDetail("");
      setTargetRef("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "신고를 접수하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-lg border border-line bg-card" aria-labelledby="market-report-heading">
      <div className="border-b border-line px-4 py-3">
        <h2 id="market-report-heading" className="text-title-md font-bold text-ink">
          신고 접수
        </h2>
        <p className="mt-1 text-body-sm text-ink-soft">
          사기·허위 매물·사칭 피싱을 관리자에게 알려 주세요. {MARKET_REPORT_NOTICE}
        </p>
      </div>

      <div className="p-4">
        {done ? (
          <div className="flex max-w-2xl flex-col items-start gap-1.5 rounded-md border border-emerald/30 bg-emerald/[0.06] px-4 py-4">
            <p className="flex items-center gap-1.5 text-body-md font-bold text-ink">
              <CheckCircle2 className="h-4 w-4 text-emerald" />
              {done.duplicate ? "이미 접수된 신고입니다." : "신고가 접수되었습니다."}
            </p>
            <p className="text-body-sm text-ink-soft">
              내용을 확인한 뒤 필요한 조치를 하겠습니다. {MARKET_REPORT_NOTICE}
            </p>
            <button
              type="button"
              onClick={() => setDone(null)}
              className="mt-2 rounded-md border border-line px-3 py-1.5 text-label-md font-bold text-ink-soft transition hover:border-primary/40 hover:text-ink"
            >
              다른 신고 접수
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex max-w-2xl flex-col gap-4">
            <fieldset>
              <legend className={labelCls}>신고 유형</legend>
              <div className="flex flex-wrap gap-1.5">
                {MARKET_REPORT_CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={category === c.value}
                    onClick={() => setCategory(c.value)}
                    className={cn(
                      "rounded-md border px-3 py-1.5 text-label-lg font-bold transition",
                      category === c.value
                        ? "border-coral bg-coral/10 text-coral"
                        : "border-line bg-card text-ink-soft hover:border-coral/40 hover:text-ink",
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="market-report-target" className={labelCls}>
                대상 <span className="font-medium text-ink-soft">(선택)</span>
              </label>
              <input
                id="market-report-target"
                type="text"
                maxLength={TARGET_MAX}
                value={targetRef}
                onChange={(e) => setTargetRef(e.target.value)}
                placeholder="매물 ID·오픈카톡 링크·닉네임"
                className={inputCls}
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="market-report-detail" className={labelCls}>
                  신고 내용
                </label>
                <span className="text-label-sm text-ink-soft">
                  {detailLength} / {DETAIL_MAX}
                </span>
              </div>
              <textarea
                id="market-report-detail"
                rows={5}
                maxLength={DETAIL_MAX}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="어떤 점이 의심되는지 적어 주세요. (10자 이상)"
                className={cn(inputCls, "min-h-[120px] resize-y py-2 leading-relaxed")}
              />
              <p className="mt-1 text-label-sm text-ink-soft">
                상대방의 연락처·실명·계좌번호 등 개인정보는 적지 마세요.
              </p>
            </div>

            {/* 봇 차단용 허니팟 — 사람에게는 보이지 않는다. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="market-report-website">웹사이트</label>
              <input
                id="market-report-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-error-container px-3 py-2 text-body-sm font-semibold text-on-error-container"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-label-sm text-ink-soft">
                서로 다른 3명이 신고한 매물은 자동으로 숨김 처리됩니다.
              </p>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-md bg-coral px-4 py-2 text-label-lg font-bold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {busy ? "접수 중…" : "신고 접수"}
              </button>
            </div>
          </form>
        )}

        <p className="mt-4 flex max-w-2xl items-start gap-1.5 rounded-md border border-amber/25 bg-amber/[0.05] px-3 py-2 text-label-md leading-relaxed text-ink-soft">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
          <span>
            신고 원문이나 상대방 개인정보를 공개 게시판에 그대로 올리면 명예훼손·개인정보 법적 분쟁 위험이
            있습니다. 신고는 이 양식으로만 접수해 주세요.
          </span>
        </p>
      </div>
    </section>
  );
}
