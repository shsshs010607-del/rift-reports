/**
 * 인쇄판(printing) 키 — "OGN-001", "OGN-007a", "SFD-227*", "SFD-T03".
 *
 * 카드 번호(cardNumber: "OGN-039")는 수집 번호의 숫자만 남기므로 얼터아트(a)·시그니처(*)·
 * 오버넘버드 인쇄판이 기본 인쇄판과 같은 번호로 뭉친다. 시세는 인쇄판마다 다르니
 * (같은 카드라도 기본판·얼터아트·시그니처 가격이 다름) 시세표는 이 키로 인쇄판을 찾는다.
 *
 * 서버(JustTCG 시세 인덱스 · DB card_prints.number)와 브라우저(국내 샵 시세 JSON ·
 * 카드 인쇄판 id)가 같은 규칙을 써야 해서 순수 함수로 둔다.
 */

/** "227*" → "227*", "57a" → "057a", "r02a" → "R02a", "t03" → "T03" */
export function normalizeNumberToken(token: string): string {
  const t = token.trim();
  const numeric = /^(\d+)([a-z*]*)$/i.exec(t);
  if (numeric) return numeric[1].padStart(3, "0") + numeric[2].toLowerCase();
  const alpha = /^([a-z]+)(\d+)([a-z]?)$/i.exec(t);
  if (alpha) return alpha[1].toUpperCase() + alpha[2].padStart(2, "0") + (alpha[3] ?? "").toLowerCase();
  return t.toUpperCase();
}

/**
 * DB `card_prints.number` → 인쇄판 키.
 * 값은 "039/298", "299*(/298)", "007b/298", "R01a", "T03", "T99 // T99" 처럼 온다.
 * (시그니처는 수집 번호 뒤에 * 가 붙고 그 다음에 /총장수가 온다)
 */
export function printNumberKey(setCode: string, number: string | null | undefined): string | null {
  if (!setCode || !number) return null;
  const head = number.split("/")[0]?.trim() ?? "";
  if (!head) return null;
  return `${setCode.toUpperCase()}-${normalizeNumberToken(head)}`;
}

/**
 * 카드 인쇄판 id(예: "sfd-020a-221", "ogn-299-star-298", "sfd-t03", "rad-r01a") → 인쇄판 키.
 */
export function printingKey(setCode: string, printingId: string): string {
  const parts = printingId.split("-");
  let token = parts[1] ?? "";
  if (parts[2] === "star") token += "*";
  return `${setCode.toUpperCase()}-${normalizeNumberToken(token)}`;
}
