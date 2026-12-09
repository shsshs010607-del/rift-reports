import { cn } from "@/lib/utils";

/**
 * 도구·목록 화면 아래에 붙이는 안내 글.
 *
 * 검색로봇과 처음 들어온 사람이 도구 위젯만 보고 나가지 않도록, 화면의 쓰임새와
 * 규칙·계산 방식·자주 묻는 질문을 본문 텍스트로 남긴다. 접지 않고 그대로 읽히게 둔다.
 */
export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type GuideDoc = {
  /** 섹션 제목 (화면의 h2) */
  title: string;
  intro?: string;
  sections: GuideSection[];
};

export function InfoGuide({
  doc,
  id = "guide",
  className,
}: {
  doc: GuideDoc;
  id?: string;
  className?: string;
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("mt-14 max-w-3xl border-t border-line/70 pt-10", className)}
    >
      <h2 id={headingId} className="font-display text-title-lg font-bold text-ink">
        {doc.title}
      </h2>
      {doc.intro && (
        <p className="mt-3 text-body-md leading-relaxed text-ink-soft">{doc.intro}</p>
      )}

      <div className="mt-7 flex flex-col gap-7">
        {doc.sections.map((section) => (
          <div key={section.heading}>
            <h3 className="text-title-md font-bold text-ink">{section.heading}</h3>
            {section.paragraphs?.map((p, i) => (
              <p key={i} className="mt-2 text-body-md leading-relaxed text-ink-soft">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-body-md leading-relaxed text-ink-soft marker:text-ink-soft/60">
                {section.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
