"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";

import {
  COMMUNITY_DECK_DESC_MAX,
  COMMUNITY_DECK_TITLE_MAX,
  type CommunityDeckItem,
} from "@/lib/community-decks";
import { cn } from "@/lib/utils";

const inputCls =
  "w-full rounded-md border border-line bg-card px-3 py-2 text-body-md text-ink placeholder:text-ink-soft/60 focus:border-primary focus:outline-none";
const labelCls = "mb-1 block text-label-md font-bold text-ink-soft";

/**
 * 덱 올리기 모달.
 * ① 시뮬레이터에서 넘어온 덱 코드(initialCode)가 자동으로 채워지거나,
 * ② 공유 링크(시뮬레이터) 또는 텍스트 덱리스트를 붙여넣는다. (기존 rr1·base64 코드도 서버가 계속 읽는다)
 * 전설·영역·장수·규칙·금지 카드 여부는 서버가 카드 DB로 다시 계산한다 — 여기서는 보내기만 한다.
 */
export function CommunityDeckFormModal({
  open,
  initialCode,
  initialTitle,
  onClose,
  onCreated,
}: {
  open: boolean;
  initialCode: string | null;
  initialTitle: string | null;
  onClose: () => void;
  onCreated: (item: CommunityDeckItem) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deckInput, setDeckInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 열 때마다 초기화 (시뮬레이터에서 넘어온 코드·제목이 있으면 채운다)
  useEffect(() => {
    if (!open) return;
    setTitle((initialTitle ?? "").slice(0, COMMUNITY_DECK_TITLE_MAX));
    setDescription("");
    setDeckInput(initialCode ?? "");
    setError(null);
    setSubmitting(false);
  }, [open, initialCode, initialTitle]);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const t = title.trim();
    if (!t) {
      setError("제목을 입력해 주세요.");
      return;
    }
    const input = deckInput.trim();
    if (!input) {
      setError("공유 링크나 덱리스트를 붙여넣어 주세요.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/community-decks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, description: description.trim() || null, deckInput: input }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        item?: CommunityDeckItem;
        error?: string;
      };
      if (res.status === 401) {
        setError("로그인이 필요합니다. 페이지를 새로고침한 뒤 다시 로그인해 주세요.");
        return;
      }
      if (!res.ok || !data.item) throw new Error(data.error ?? "덱을 올리지 못했습니다.");
      onCreated(data.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : "덱을 올리지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-scrim/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-deck-form-title"
        className="my-8 w-full max-w-lg rounded-xl border border-line bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 id="community-deck-form-title" className="text-title-md font-bold text-ink">
            덱 올리기
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="grid h-8 w-8 place-items-center rounded-md text-ink-soft transition hover:bg-subcanvas hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3 p-4">
          <div>
            <label htmlFor="community-deck-title" className={labelCls}>
              제목 <span className="text-coral">*</span>
            </label>
            <input
              id="community-deck-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, COMMUNITY_DECK_TITLE_MAX))}
              maxLength={COMMUNITY_DECK_TITLE_MAX}
              required
              autoComplete="off"
              placeholder="예: 분노 평정 카이사 미드레인지"
              className={inputCls}
            />
            <p className="mt-1 text-right text-label-sm text-ink-soft">
              {title.length}/{COMMUNITY_DECK_TITLE_MAX}
            </p>
          </div>

          <div>
            <label htmlFor="community-deck-desc" className={labelCls}>
              메모 <span className="font-normal text-ink-soft">(선택)</span>
            </label>
            <textarea
              id="community-deck-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, COMMUNITY_DECK_DESC_MAX))}
              maxLength={COMMUNITY_DECK_DESC_MAX}
              placeholder="운영법, 사이드보드 팁 등"
              className={cn(inputCls, "resize-y")}
            />
          </div>

          <div>
            <label htmlFor="community-deck-code" className={labelCls}>
              공유 링크 또는 덱리스트 <span className="text-coral">*</span>
            </label>
            <textarea
              id="community-deck-code"
              rows={5}
              value={deckInput}
              onChange={(e) => setDeckInput(e.target.value)}
              spellCheck={false}
              placeholder={"시뮬레이터 공유 링크\n또는\n전설: ...\n챔피언: ...\n주 덱:\n3 ..."}
              className={cn(inputCls, "resize-y font-mono text-label-md")}
            />
            <p className="mt-1 text-label-sm leading-relaxed text-ink-soft">
              시뮬레이터에서 짠 덱은 <b className="text-ink-soft">유저 덱에 공개 올리기</b>로 넘어오면 여기에 자동으로
              채워집니다. 주 덱 39장·룬 12장·전장 3장·사이드 최대 10장과 금지 카드는 서버가 카드 DB로 다시 확인합니다.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-error/30 bg-error-container px-3 py-2 text-body-sm font-semibold text-on-error-container"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-line px-3 py-2 text-label-md font-bold text-ink-soft transition hover:text-ink"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#f59e0b] px-4 py-2 text-label-md font-bold text-[#1a1205] transition hover:bg-[#fbbf24] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "올리는 중…" : "올리기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
