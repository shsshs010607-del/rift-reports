/**
 * 클립보드 복사 — https 가 아닌 환경이나 권한이 막힌 브라우저까지 처리.
 * PC방·인앱 브라우저에서 `navigator.clipboard` 가 없거나 writeText 가 거부되는
 * 경우가 있어 예전 textarea+execCommand 로 한 번 더 시도한다.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 아래 폴백 */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
