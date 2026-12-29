import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  Star,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import { Chart, Kit } from "./visual";
import {
  leagues,
  money,
  pct,
  name,
  team,
  normalize,
  type Player,
} from "./data";
import "./style.css";

const posList = ["전체", "FW", "MF", "DF", "GK"];
const count = 12;
const tone = (p: Player) => (p.change < 0 ? "down" : "up");
const identity = (p: Player) => (
  <>
    <Kit club={p.club} />
    <span className="identity">
      <b>{name(p)}</b>
      <small>
        <em className={p.pos}>{p.pos}</em>
        {team(p)}
      </small>
    </span>
  </>
);
function Highlights({
  players,
  open,
}: {
  players: Player[];
  open: (p: Player) => void;
}) {
  const [i, setIndex] = useState(0);
  const p = players[i];
  const top = useMemo(
    () => [...players].sort((a, b) => b.change - a.change).slice(0, 3),
    [players],
  );
  return (
    <div className="highlights">
      <section className="hero">
        <div className="stripe"></div>
        <div className="orbit"></div>
        <Kit big club={p.club} rank={i + 1} />
        <div className="feature">
          <Trophy size={16} /> 시즌 최고가 TOP 5
        </div>
        <button className="spot" onClick={() => open(p)}>
          <strong>
            {name(p)} <ArrowUpRight size={24} />
          </strong>
          <span>
            {p.pos} <i /> {team(p)} <i /> {leagues[p.league]}
          </span>
        </button>
        <div className="valuation">
          {money(p.points)} <small className={tone(p)}>{pct(p)}</small>
        </div>
        <div className="controls">
          <button aria-label="이전 선수" onClick={() => setIndex((i + 4) % 5)}>
            <ChevronLeft />
          </button>
          <b>
            0{i + 1} <span>/ 05</span>
          </b>
          <button aria-label="다음 선수" onClick={() => setIndex((i + 1) % 5)}>
            <ChevronRight />
          </button>
        </div>
      </section>
      <section className="trending box">
        <h2>
          <TrendingUp size={21} /> 상승률 TOP 3 <small>직전 출전 대비</small>
        </h2>
        {top.map((p, k) => (
          <button key={p.id} onClick={() => open(p)}>
            <strong>{k + 1}</strong>
            {identity(p)}
            <b className="up">{pct(p)}</b>
          </button>
        ))}
      </section>
    </div>
  );
}
function Dialog({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label="선수 상세"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button className="close" aria-label="닫기" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}

const storageKey = "kickx-stars";

function readStars(players: Player[]): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const ids = new Set(saved);
    return players.filter((p) => ids.has(p.id)).map((p) => p.id);
  } catch {
    return [];
  }
}

function App({ players }: { players: Player[] }) {
  const [focus, setFocus] = useState<Player | null>(null);
  const [notice, setNotice] = useState("");
  const [league, setLeague] = useState(""),
    [pos, setPos] = useState("전체"),
    [search, setSearch] = useState("");
  const [sort, setSort] = useState<"points" | "change" | "rating">("points"),
    [desc, setDesc] = useState(true);
  const [saved, setSaved] = useState(() => readStars(players));
  const [only, setOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const list = useRef<HTMLElement>(null);
  const data = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  useEffect(() => {
    function followLocation() {
      const path = location.pathname.replace(/\/+$/, "") || "/";
      const id = path.match(/^\/players\/(\d+)$/)?.[1];
      const detail = id ? data.get(Number(id)) : null;

      setFocus(detail ?? null);
      if (!detail && path !== "/" && path !== "/market") {
        history.replaceState(null, "", "/");
      }
    }
    followLocation();
    window.addEventListener("popstate", followLocation);
    return () => window.removeEventListener("popstate", followLocation);
  }, [data]);
  const results = useMemo(() => {
    const s = normalize(search);
    return players
      .filter(
        (p) =>
          (!only || saved.includes(p.id)) &&
          (!league || p.league === +league) &&
          (pos === "전체" || p.pos === pos) &&
          (!s ||
            normalize([name(p), p.name, team(p), p.team].join(" ")).includes(
              s,
            )),
      )
      .sort((a, b) => (a[sort] - b[sort]) * (desc ? -1 : 1));
  }, [league, pos, search, saved, only, players, sort, desc]);
  const last = Math.max(0, Math.ceil(results.length / count) - 1);
  const current = Math.min(last, index);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(""), 3200);
      return () => clearTimeout(t);
    }
  }, [notice]);
  function open(p: Player | null) {
    if (p && location.pathname !== "/players/" + p.id) {
      history.pushState(null, "", "/players/" + p.id);
    } else if (!p && location.pathname.startsWith("/players/")) {
      history.replaceState(null, "", "/");
    }
    setFocus(p);
  }
  function star(p: Player) {
    const next = saved.includes(p.id)
      ? saved.filter((id) => id !== p.id)
      : [...saved, p.id];

    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setNotice("브라우저 저장이 차단되어 현재 화면에서만 유지됩니다.");
    }
    setSaved(next);
  }
  function pager(n: number) {
    setIndex(n);
    list.current?.scrollIntoView({ block: "start" });
  }
  function order(key: typeof sort, label: string) {
    return (
      <button
        className={sort === key ? "sorted" : ""}
        onClick={() => {
          setDesc(key !== sort || !desc);
          setSort(key);
          setIndex(0);
        }}
      >
        {label}
        {sort === key &&
          (desc ? <ArrowDown size={14} /> : <ArrowUp size={14} />)}
      </button>
    );
  }
  return (
    <>
      <header>
        <div className="wrap nav">
          <button
            className="logo"
            onClick={() => {
              open(null);
              window.scrollTo(0, 0);
            }}
          >
            KICK<span>-X</span>
          </button>
          <div className="market-header">
            <span>시세 미리보기</span>
            <button
              className="favorites"
              aria-pressed={only}
              onClick={() => {
                setOnly(!only);
                setIndex(0);
                setLeague("");
                setPos("전체");
                setSearch("");
                list.current?.scrollIntoView({ block: "start" });
              }}
            >
              <Star size={16} />
              {only ? "전체 선수" : "관심 선수"} {saved.length}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title">
          <h1>선수 시장</h1>
          <span>25/26 시즌</span>
          <small>유럽 5대 리그 · 시즌 종료 모의 시세</small>
        </div>
        <Highlights players={players} open={open} />
        <section className="market" ref={list}>
          <div className="toolbar">
            <h2>
              선수 목록 <span>{results.length.toLocaleString()}</span>
            </h2>
            <label className="search">
              <Search size={18} />
              <input
                type="search"
                aria-label="선수 또는 구단 검색"
                placeholder="선수 또는 구단 검색"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setIndex(0);
                }}
              />
            </label>
          </div>
          <div className="filters">
            <div>
              {posList.map((x) => (
                <button
                  key={x}
                  aria-pressed={pos === x}
                  onClick={() => {
                    setPos(x);
                    setIndex(0);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            <button
              className="favorites"
              aria-pressed={only}
              onClick={() => {
                setOnly(!only);
                setIndex(0);
              }}
            >
              <Star size={16} fill={only ? "currentColor" : "none"} />
              관심 선수
            </button>
            <select
              aria-label="리그 선택"
              value={league}
              onChange={(e) => {
                setLeague(e.target.value);
                setIndex(0);
              }}
            >
              <option value="">전체 리그</option>
              {Object.entries(leagues).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="box table">
            <div className="row labels">
              <span />
              <span>선수 / 소속 구단</span>
              <span className="league">리그</span>
              <span className="rating">{order("rating", "평점")}</span>
              <span className="graph">시즌 추이</span>
              {order("points", "시세")}
              {order("change", "등락률")}
              <span>기록</span>
            </div>
            {results.slice(current * count, (current + 1) * count).map((p) => (
              <div className="row" key={p.id}>
                <button
                  className="star"
                  aria-pressed={saved.includes(p.id)}
                  aria-label={name(p) + " 관심 선수"}
                  onClick={() => star(p)}
                >
                  <Star
                    size={18}
                    fill={saved.includes(p.id) ? "currentColor" : "none"}
                  />
                </button>
                <button className="person" onClick={() => open(p)}>
                  {identity(p)}
                </button>
                <span className="league">{leagues[p.league]}</span>
                <span className="rating">{p.rating.toFixed(2)}</span>
                <span className="graph">
                  <Chart values={p.trend} />
                </span>
                <b className="price">{money(p.points)}</b>
                <b className={tone(p)}>{pct(p)}</b>
                <button className="details" onClick={() => open(p)}>
                  상세
                </button>
              </div>
            ))}
            {!results.length ? (
              <div className="empty">
                {only
                  ? "조건에 맞는 관심 선수가 없습니다."
                  : "검색 결과가 없습니다."}
                <button
                  onClick={() => {
                    setOnly(false);
                    setLeague("");
                    setPos("전체");
                    setSearch("");
                    setIndex(0);
                  }}
                >
                  필터 초기화
                </button>
              </div>
            ) : (
              <div className="pager">
                <button
                  aria-label="이전 페이지"
                  disabled={!current}
                  onClick={() => pager(current - 1)}
                >
                  <ChevronLeft />
                </button>
                {current + 1} / {last + 1}
                <button
                  aria-label="다음 페이지"
                  disabled={current === last}
                  onClick={() => pager(current + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        </section>

        <footer>
          경기 자료 ·{" "}
          <a href="https://sports.bzzoiro.com/">BZZoiro Sports Data</a>
          &nbsp; / &nbsp; 모의 시세 조회 전용 &nbsp; / &nbsp; 관심 선수는 이
          브라우저에 저장됩니다.
        </footer>
      </main>
      {focus && (
        <Dialog close={() => open(null)}>
          <h2>선수 상세</h2>
          <div className="profile">{identity(focus)}</div>
          <div className="stats">
            {["출전", "골", "도움", "평점"].map((label, i) => (
              <span key={label}>
                {label}
                <b>
                  {
                    [
                      focus.played,
                      focus.goals,
                      focus.assists,
                      focus.rating.toFixed(2),
                    ][i]
                  }
                </b>
              </span>
            ))}
          </div>
          <div className="valuation">
            {money(focus.points)}{" "}
            <small className={tone(focus)}>{pct(focus)}</small>
          </div>
          <Chart big values={focus.trend} />
          <div className="legend">
            시작 100,000 P<span>시즌 종료</span>
          </div>

          <h3>최근 출전별 시세 변동</h3>
          {focus.trend
            .slice(1)
            .slice(-5)
            .reverse()
            .map((points, i) => {
              const game = focus.played - i;
              const delta = points - focus.trend[game - 1];
              return (
                <div className="match" key={game}>
                  <small>{game}번째 출전</small>
                  <span>{money(points)}</span>
                  <b className={delta < 0 ? "down" : "up"}>
                    {delta > 0 ? "+" : ""}
                    {money(delta)}
                  </b>
                </div>
              );
            })}
          <small>25/26 리그 경기 중 평점이 있는 출전만 집계했습니다.</small>
          <button className="primary" onClick={() => star(focus)}>
            <Star
              size={18}
              fill={saved.includes(focus.id) ? "currentColor" : "none"}
            />
            {saved.includes(focus.id)
              ? "관심 선수에서 삭제"
              : "관심 선수에 추가"}
          </button>
        </Dialog>
      )}
      {notice && (
        <div role="status">
          <Check size={18} />
          {notice}
        </div>
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
root.render(<div className="empty">선수 시장을 불러오고 있습니다.</div>);

fetch(new URL("./season.json", import.meta.url))
  .then((response) => {
    if (!response.ok) throw new Error("시즌 자료를 불러올 수 없습니다.");
    return response.json();
  })
  .then((players: Player[]) => root.render(<App players={players} />))
  .catch(() =>
    root.render(
      <div className="empty">
        선수 시장에 연결할 수 없습니다.
        <button onClick={() => location.reload()}>다시 시도</button>
      </div>,
    ),
  );
