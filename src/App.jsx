import { useState, useEffect } from "react";
import { clearCacheAndReload, reloadIfOutdated } from "./fresh";

const SECTIONS = [
  {
    title: "店舗運営",
    apps: [
      {
        icon: "icon-beans.png",
        name: "豆プロファイル",
        desc: "豆・農園・産地の情報",
        url: "https://aboutuscoffee.github.io/aboutus-beans-profile/",
      },
      {
        icon: "icon-staff.png",
        name: "スタッフ・タスク",
        desc: "担当制度・タスク管理",
        url: "https://aboutuscoffee.github.io/aboutus-staff-todo/",
      },
      {
        icon: "icon-order-sheet.svg",
        name: "発注表",
        desc: "在庫・発注数の入力",
        url: "https://aboutuscoffee.github.io/aboutus-order-sheet/",
      },
      {
        icon: "icon-okashi.svg",
        name: "仕込みTodo表",
        desc: "お菓子の仕込みスケジュール",
        url: "https://aboutuscoffee.github.io/aboutus-okashi-scheduler/",
      },
      {
        icon: "icon-freezer-stock.svg",
        name: "冷凍庫在庫",
        desc: "仕込んだお菓子の在庫",
        url: "https://aboutuscoffee.github.io/aboutus-freezer-stock/",
      },
      {
        icon: "icon-wishlist.svg",
        name: "買ってほしい物リスト",
        desc: "購入依頼・購入済みチェック",
        url: "https://aboutuscoffee.github.io/aboutus-wishlist/",
      },
      {
        icon: "icon-events.svg",
        name: "イベント出店",
        desc: "イベント出店の管理",
        url: "https://aboutus-events.yuka-k-aboutuscoffee.workers.dev/",
      },
    ],
  },
  {
    title: "売上・分析",
    apps: [
      {
        icon: "icon-sales.png",
        name: "売上管理",
        desc: "日報入力・売上推移",
        url: "https://aboutuscoffee.github.io/aboutus-sales/",
      },
      {
        icon: "icon-yoy.png",
        name: "売上昨対",
        desc: "天気・曜日調整後の昨対",
        url: "https://aboutuscoffee.github.io/aboutus-sales-yoy/",
      },
    ],
  },
  {
    title: "品質・接客",
    apps: [
      {
        icon: "icon-food-qc.svg",
        name: "フード仕込みQC",
        desc: "仕込みのクオリティチェック",
        url: "https://aboutuscoffee.github.io/aboutus-food-qc/",
      },
      {
        icon: "icon-drip-qc.svg",
        name: "ドリップ抽出QC",
        desc: "抽出品質のQC報告書",
        url: "https://aboutuscoffeeinfo-lgtm.github.io/CoffeeQC/",
      },
      {
        icon: "icon-service-notes.svg",
        name: "接客ノート",
        desc: "接客の気づき・共有",
        url: "https://aboutuscoffee.github.io/aboutus-service-notes/",
      },
      {
        icon: "icon-trouble-box.svg",
        name: "お悩みBOX",
        desc: "スタッフのお悩み投稿",
        url: "https://aboutuscoffee.github.io/aboutus-trouble-box/",
      },
      {
        icon: "icon-beans-quiz.svg",
        name: "Profileチェック",
        desc: "豆プロファイルのクイズ",
        url: "https://aboutuscoffee.github.io/aboutus-beans-quiz/",
      },
    ],
  },
  {
    title: "お客様・社外向け",
    apps: [
      {
        icon: "icon-beans-story.png",
        name: "豆のストーリー",
        desc: "お客様向けの豆紹介",
        url: "https://aboutuscoffee.github.io/aboutus-beans-story/",
      },
      {
        icon: "icon-wholesale.png",
        name: "卸カタログ",
        desc: "社外向け卸の注文",
        url: "https://aboutuscoffee.github.io/aboutus-wholesale/",
      },
    ],
  },
];

const PASSWORD_HASH = import.meta.env.VITE_PASSWORD_HASH;
const STORAGE_KEY = "mypage-unlocked";

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readUnlocked() {
  try {
    return localStorage.getItem(STORAGE_KEY) === PASSWORD_HASH;
  } catch {
    return false;
  }
}

function Lock({ onUnlock }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (PASSWORD_HASH && (await sha256(value)) === PASSWORD_HASH) {
      try {
        localStorage.setItem(STORAGE_KEY, PASSWORD_HASH);
      } catch {}
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8ef] flex flex-col items-center justify-center px-4">
      <img
        src={`${import.meta.env.BASE_URL}icon-192.png`}
        alt=""
        className="w-20 h-20 rounded-2xl shadow-md mb-6"
      />
      <form onSubmit={submit} className="w-full max-w-xs flex flex-col gap-3">
        <input
          type="password"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          placeholder="パスワード"
          autoFocus
          className="w-full rounded-xl border border-[#cfdcbc] bg-white px-4 py-3 text-[#2f3a2b] outline-none focus:border-[#7fae5e]"
        />
        {error && <p className="text-xs text-[#b0607a] text-center">パスワードが違います</p>}
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-br from-[#b5d68c] to-[#8fbf72] py-3 text-white font-bold active:scale-95 transition"
        >
          ひらく
        </button>
      </form>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    if ('caches' in window) {
      caches.keys().then(names => Promise.all(names.map(n => caches.delete(n))));
    }
    // 起動時と、ホーム画面から戻ってきたときに、新しい版が出ていれば切り替える
    reloadIfOutdated();
    const onVisible = () => {
      if (document.visibilityState === "visible") reloadIfOutdated();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  const [unlocked, setUnlocked] = useState(readUnlocked);

  if (!unlocked) return <Lock onUnlock={() => setUnlocked(true)} />;

  return (
    <div className="min-h-screen bg-[#f5f8ef] flex flex-col items-center px-4 py-10">
      <div className="relative w-full max-w-sm text-center mb-8">
        <button
          onClick={clearCacheAndReload}
          aria-label="キャッシュをクリアして開き直す"
          title="キャッシュをクリアして開き直す"
          className="absolute left-0 top-0 w-9 h-9 flex items-center justify-center rounded-xl border border-[#cfdcbc] text-[#7fae5e] active:scale-95 transition"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 12a8 8 0 1 1-2.3-5.6" />
            <path d="M20 4v5h-5" />
          </svg>
        </button>
        <p className="text-2xl font-bold text-[#2f3a2b]">About Us Coffee</p>
        <p className="text-sm text-[#6f7f66] mt-1">Private</p>
      </div>

      <div className="w-full max-w-sm flex flex-col gap-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <p className="text-xs font-bold tracking-wider text-[#7fae5e] mb-3">{section.title}</p>
            <div className="grid grid-cols-3 gap-x-3 gap-y-5">
              {section.apps.map((app) => (
                <a
                  key={app.url}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 active:scale-95 transition"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}${app.icon}`}
                    alt={app.name}
                    className="w-16 h-16 rounded-2xl shadow-md"
                  />
                  <span className="text-xs font-bold text-[#2f3a2b] text-center leading-tight">
                    {app.name}
                  </span>
                  <span className="text-[10px] text-[#6f7f66] text-center leading-tight">
                    {app.desc}
                  </span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
