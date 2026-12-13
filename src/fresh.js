// ホーム画面のアプリは古いページを持ち続けやすいので、いつも最新の版で開くための仕組み。

// キャッシュされた古いページを避けるため、毎回違うアドレスで開き直す
export function reloadFresh() {
  window.location.replace(`${window.location.pathname}?v=${Date.now()}`);
}

// Cache Storage と Service Worker を消してから開き直す（パスワードの記憶は残す）
export async function clearCacheAndReload() {
  try {
    if ("caches" in window) {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    }
    if (navigator.serviceWorker) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // キャッシュの仕組みがないブラウザでは何もしない
  }
  reloadFresh();
}

// 今開いている版のJSファイル名（ビルドごとに変わる）
function currentBundle() {
  return document.querySelector('script[type="module"][src*="/assets/"]')?.getAttribute("src") ?? null;
}

// サーバーの最新のページを見て、JSファイル名が変わっていたら新しい版が出ているので開き直す
export async function reloadIfOutdated() {
  const mine = currentBundle();
  if (!mine) return; // 開発中（ビルド前）は比べられない
  try {
    const res = await fetch(`${window.location.pathname}?check=${Date.now()}`, { cache: "no-store" });
    const html = await res.text();
    const latest = html.match(/\/assets\/index-[^"']+\.js/)?.[0];
    if (!latest || mine.endsWith(latest)) return;
    // 配信側の反映待ちで新旧が行き来しても、開き直しが繰り返されないよう1分に1回まで
    const last = Number(sessionStorage.getItem("mypage-updated-at") || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem("mypage-updated-at", String(Date.now()));
    reloadFresh();
  } catch {
    // オフラインなどで確認できないときは今の版のまま
  }
}
