import { useEffect, useMemo, useRef, useState } from "react";
import { SYSTEMS } from "@/lib/types";
import { TECHNIQUES } from "@/data/techniques";
import type { EntryMeta, Locale } from "@/lib/types";
import { displayName } from "@/lib/displayName";
import { t } from "@/i18n/ui";

interface FilterBarProps {
  /** 已序列化的条目元数据(与 .astro 里渲染的卡片一一对应) */
  entries: EntryMeta[];
  locale: Locale;
}

const STAR_ORDER = [3, 2, 1] as const;

/* ── 排序键(22 号报告 §7 R2-5):
     relevance = 默认:无关键词时保持站内策展序(listEntryMetas 序),有关键词时
     按命中层级(名称/id > 别名 > 简介)排序,同层保持策展序;
     name = 本站语言展示名字典序;star = 参数化程度降序(3→1)。 ── */
type SortKey = "relevance" | "name" | "star";
const SORT_KEYS: SortKey[] = ["relevance", "name", "star"];

/* ── 过滤态持久化(清单 filter-state-not-persisted):
     两层:① URL query(?system=xxx&star=3&q=…&sort=name,replaceState 不入历史栈,
     可分享/收藏);② sessionStorage 按页面路径回退(MPA 整页返回/重开标签后仍保留)。
     SSR/水合前恒 all/all + 空关键词 + 相关度(与卡片直出结构一致),挂载后恢复,
     过滤仍由岛屿显隐。分享链接的参数快照走 #s= hash(lib/shareLink.ts),query 层互不冲突。 ── */
const FILTER_SESSION_PREFIX = "atlas-filter:";

type StarFilter = number | "all";

interface PersistedFilter {
  system: string;
  star: StarFilter;
  /** 技法 id(封闭词表;缺失 = "all"。22 号调研 §7 R2-3 第三过滤维) */
  technique: string;
  /** 关键词(22 号调研 §7 R2-5;缺失 = "") */
  q: string;
  /** 排序键(缺失 = "relevance") */
  sort: SortKey;
}

const parseStarParam = (raw: string | null): StarFilter =>
  raw === "1" || raw === "2" || raw === "3" ? Number(raw) : "all";

const parseSortParam = (raw: string | null): SortKey =>
  raw !== null && (SORT_KEYS as string[]).includes(raw) ? (raw as SortKey) : "relevance";

/** URL query 优先,回退 sessionStorage(按 pathname);非法值交给调用方校验 */
function readPersistedFilter(): PersistedFilter {
  const fallback: PersistedFilter = { system: "all", star: "all", technique: "all", q: "", sort: "relevance" };
  if (typeof window === "undefined") return fallback;
  try {
    const q = new URLSearchParams(window.location.search);
    const qs = q.get("system");
    const qStar = q.get("star");
    const qTech = q.get("technique");
    const qQuery = q.get("q");
    const qSort = q.get("sort");
    if (qs !== null || qStar !== null || qTech !== null || qQuery !== null || qSort !== null) {
      return {
        system: qs ?? "all",
        star: parseStarParam(qStar),
        technique: qTech ?? "all",
        q: qQuery ?? "",
        sort: parseSortParam(qSort),
      };
    }
    const saved = window.sessionStorage.getItem(`${FILTER_SESSION_PREFIX}${window.location.pathname}`);
    if (!saved) return fallback;
    const obj = JSON.parse(saved) as { system?: unknown; star?: unknown; technique?: unknown; q?: unknown; sort?: unknown };
    return {
      system: typeof obj.system === "string" ? obj.system : "all",
      star: typeof obj.star === "number" && (obj.star === 1 || obj.star === 2 || obj.star === 3)
        ? obj.star
        : parseStarParam(obj.star == null ? null : String(obj.star)),
      technique: typeof obj.technique === "string" ? obj.technique : "all",
      q: typeof obj.q === "string" ? obj.q : "",
      sort: typeof obj.sort === "string" && (SORT_KEYS as string[]).includes(obj.sort)
        ? (obj.sort as SortKey)
        : "relevance",
    };
  } catch {
    return fallback; // 存储不可用(隐私模式等):与现状一致,不持久化
  }
}

/**
 * 关键词命中层级(22 号报告 §7 R2-5;needle 已 trim + 小写):
 * 3 = 条目 id / 英文名 / 中文名命中(主标识层)
 * 2 = 别名 aliases 命中
 * 1 = 一句话简介 tagline(双语)命中
 * 0 = 不命中(搜索态下被 AND 过滤隐藏;排序里沉底,保持策展序)
 * 全部子串匹配、大小写不敏感。
 */
function matchTier(e: EntryMeta, needle: string): number {
  if (needle === "") return 0;
  const hit = (s: string): boolean => s.toLowerCase().includes(needle);
  if (hit(e.slug) || hit(e.name) || hit(e.nameZh ?? "")) return 3;
  if ((e.aliases ?? []).some(hit)) return 2;
  if (hit(e.tagline.zh) || hit(e.tagline.en)) return 1;
  return 0;
}

/**
 * 分类列表页过滤条(spec §4.2 / §6-10):关键词 × 来源体系 × 参数化星级 × 按技法,
 * 全部 AND 组合;另附排序下拉(22 号报告 §7 R2-5)。
 * - 卡片由 .astro 直接渲染(带 data-slug / data-system / data-star),本岛屿只切换
 *   过滤态并显隐对应卡片;过滤后为空时显示 ui.ts 的提示文案(显隐骨架保留)。
 * - 关键词搜索(R2-5):匹配 id / 双语名(name + nameZh)/ aliases / tagline(双语),
 *   子串、大小写不敏感,trim 后匹配;命中层级 名称/id(3)> 别名(2)> 简介(1)。
 * - 排序(R2-5):相关度(默认;无关键词 = 站内策展序,有关键词 = 命中层级降序、
 *   同层策展序)· 名称(本站语言字典序)· 星级(3→1 降序);同值回退策展序。
 *   DOM 重排逐 .entry-grid 容器进行(components 分组页 = 组内排序,分组结构不动),
 *   默认态零 DOM 操作;被过滤隐藏的卡同步参与排序。
 * - sticky 过滤栏:初始透明,停靠(哨兵滚出视口顶)后加 --glass-* 底 + --shadow-1,
 *   IntersectionObserver 哨兵实现;RM 下状态切换瞬时(CSS 全局降级)。
 * - 结果计数行 aria-live="polite";过滤切换时对剩余卡做 120ms 淡入(只 opacity)。
 * - 过滤态持久化:URL query(?system=&star=&technique=&q=&sort=,replaceState 不入栈)+
 *   sessionStorage 按路径回退(清单 filter-state-not-persisted;挂载后恢复,
 *   水合前恒 all/all/all + 空关键词 + 相关度)。
 * - 「按技法」维(22 号调研 §7 R2-3):下拉读封闭词表 TECHNIQUES,选项只列
 *   本分类实际命中的条目(VD-07 零值策略);条目无 techniques 数据时该维
 *   自然空转(只剩「全部」,不报错)——数据填充延后下一批。
 * - 选项用 chip 体系(spec §3 Chip:可点 Chip hover --fill-1,选中 accent-dim 底);
 *   <640 两行分组、Chip 横向滑动(CSS 承担)。
 */
export default function FilterBar({ entries, locale }: FilterBarProps) {
  const dict = t(locale);
  const [system, setSystem] = useState<string>("all");
  const [star, setStar] = useState<number | "all">("all");
  const [technique, setTechnique] = useState<string>("all");
  /* 关键词 + 排序(22 号报告 §7 R2-5):与既有三维 AND 组合;SSR 恒空/相关度 */
  const [query, setQuery] = useState<string>("");
  const [sort, setSort] = useState<SortKey>("relevance");
  const [docked, setDocked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);

  // 只列出当前分类里实际存在的来源体系,避免死过滤器
  const systems = useMemo(() => {
    const present = new Set(entries.map((e) => e.system));
    return SYSTEMS.filter((s) => present.has(s.id));
  }, [entries]);

  // ── 按技法维(22 号调研 §7 R2-3):下拉选项 = 本分类条目实际命中的词表条目
  //    (词表序;VD-07 同款零值策略——count=0 不出现);条目尚无 techniques
  //    数据时 presentTechniques 为空,下拉只剩「全部」,该维自然空转不报错。
  const presentTechniques = useMemo(() => {
    const present = new Set<string>();
    for (const e of entries) for (const id of e.techniques ?? []) present.add(id);
    return TECHNIQUES.filter((t) => present.has(t.id));
  }, [entries]);

  // VD-07:星级组与来源体系组统一零值策略——count=0 的星级不渲染
  // (此前只过滤体系组,「★ 演示为主 0」仍可点、一点即空态,同一行两套规则)
  const presentStars = useMemo(
    () => STAR_ORDER.filter((n) => entries.some((e) => e.star === n)),
    [entries],
  );

  // 过滤 chip 收录计数(spec §6-15 httpster 工艺:策展密度本身成为信息)
  const systemCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of entries) m.set(e.system, (m.get(e.system) ?? 0) + 1);
    return m;
  }, [entries]);
  const starCounts = useMemo(() => {
    const m = new Map<number, number>();
    for (const e of entries) m.set(e.star, (m.get(e.star) ?? 0) + 1);
    return m;
  }, [entries]);
  const techniqueCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of entries) for (const id of e.techniques ?? []) m.set(id, (m.get(id) ?? 0) + 1);
    return m;
  }, [entries]);

  /* 关键词 needle:trim + 小写(大小写不敏感;空串 = 不过滤) */
  const needle = query.trim().toLowerCase();

  const filtered = entries.filter(
    (e) =>
      (system === "all" || e.system === system) &&
      (star === "all" || e.star === star) &&
      (technique === "all" || (e.techniques ?? []).includes(technique)) &&
      (needle === "" || matchTier(e, needle) > 0),
  );

  /* ── 排序(22 号报告 §7 R2-5):ordered = 全量条目的展示序(含被过滤隐藏的,
        便于 DOM 重排后既有显隐逻辑与空组判断不受影响)。
        relevance + 空关键词 → 原策展序(entries 引用不变,不触发重排);
        relevance + 有关键词 → 命中层级降序,同层保持策展序;
        name → 本站语言展示名字典序(localeCompare);star → 3→1 降序;
        同值一律回退策展序(稳定、可预期)。 ── */
  const ordered = useMemo(() => {
    if (sort === "relevance" && needle === "") return entries;
    const idx = new Map(entries.map((e, i) => [e.slug, i]));
    const fallbackOrder = (a: EntryMeta, b: EntryMeta): number =>
      (idx.get(a.slug) ?? 0) - (idx.get(b.slug) ?? 0);
    return [...entries].sort((a, b) => {
      if (sort === "name") {
        const d = displayName(a, locale).localeCompare(displayName(b, locale), locale === "en" ? "en" : "zh");
        if (d !== 0) return d;
      } else if (sort === "star") {
        if (a.star !== b.star) return b.star - a.star;
      } else {
        const d = matchTier(b, needle) - matchTier(a, needle);
        if (d !== 0) return d;
      }
      return fallbackOrder(a, b);
    });
  }, [entries, sort, needle, locale]);

  // 只在挂载后启用空态文案(水合前不渲染,避免与尚未被过滤的卡片矛盾)
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── 过滤态恢复(挂载后一次):URL query 优先、sessionStorage 回退;
  //    值按本分类实际可选项校验(死过滤器/非法值回退 all),SSR 标记不受影响。
  //    VD-07:星级同样校验在场性——持久化的星级若本分类已无对应条目
  //    (chip 不渲染),回退 all,避免「无选中 chip 的过滤态」
  //    关键词为自由文本不校验;排序键 readPersistedFilter 已按白名单校验。
  useEffect(() => {
    const saved = readPersistedFilter();
    const present = new Set<string>(entries.map((e) => e.system));
    const sys = saved.system === "all" || present.has(saved.system) ? saved.system : "all";
    const st =
      saved.star !== "all" && entries.some((e) => e.star === saved.star) ? saved.star : "all";
    const techPresent = new Set<string>(presentTechniques.map((t) => t.id));
    const tech =
      saved.technique === "all" || techPresent.has(saved.technique) ? saved.technique : "all";
    if (sys !== "all") setSystem(sys);
    if (st !== "all") setStar(st);
    if (tech !== "all") setTechnique(tech);
    if (saved.q !== "") setQuery(saved.q);
    if (saved.sort !== "relevance") setSort(saved.sort);
  }, [entries, presentTechniques]);

  // ── 过滤态双写:sessionStorage(按路径)+ URL query(replaceState 不入栈)。
  //    挂载当拍会以 all/all 写一次、随恢复态二次覆盖,结果正确
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(
        `${FILTER_SESSION_PREFIX}${window.location.pathname}`,
        JSON.stringify({ system, star, technique, q: query, sort }),
      );
    } catch {
      /* 存储不可用(file://、隐私模式):仅 URL 层生效 */
    }
    const params = new URLSearchParams(window.location.search);
    if (system === "all") params.delete("system");
    else params.set("system", system);
    if (star === "all") params.delete("star");
    else params.set("star", String(star));
    if (technique === "all") params.delete("technique");
    else params.set("technique", technique);
    if (query.trim() === "") params.delete("q");
    else params.set("q", query);
    if (sort === "relevance") params.delete("sort");
    else params.set("sort", sort);
    const qs = params.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      try {
        window.history.replaceState(null, "", next);
      } catch {
        /* file:// 等:静默跳过 */
      }
    }
  }, [system, star, technique, query, sort]);

  // 显隐卡片(骨架逻辑保留)+ 过滤切换时剩余卡 120ms 淡入;只依赖过滤态
  // (关键词/排序同为过滤输入:关键词变更即重算命中集,R2-5)
  useEffect(() => {
    const scope = barRef.current?.closest<HTMLElement>("[data-filter-scope]");
    if (!scope) return;
    const shown = new Set(filtered.map((e) => e.slug));
    const visible: HTMLElement[] = [];
    scope.querySelectorAll<HTMLElement>(".entry-card").forEach((card) => {
      const slug = card.getAttribute("data-slug");
      const show = slug !== null && shown.has(slug);
      card.style.display = show ? "" : "none";
      card.classList.remove("card-in");
      if (show) visible.push(card);
    });
    // subgroup 分组页(components):组内卡全被过滤掉时连组标题一起隐藏
    // (其余分类无 [data-subgroup] 节点,天然 no-op)
    scope.querySelectorAll<HTMLElement>("[data-subgroup]").forEach((section) => {
      const hasVisible = Array.from(section.querySelectorAll<HTMLElement>(".entry-card")).some(
        (card) => card.style.display !== "none",
      );
      section.style.display = hasVisible ? "" : "none";
    });
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    void scope.offsetWidth; // 强制回流,让移除后的动画可重新触发
    for (const card of visible) card.classList.add("card-in");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [system, star, technique, needle]);

  // ── 排序 DOM 重排(22 号报告 §7 R2-5):卡片由 .astro 直出,岛屿只移动节点。
  //    逐个 .entry-grid 容器内按 ordered 重排(components 分组页排序发生在
  //    各 subgroup 网格内部,分组结构不动);全部被过滤隐藏的卡也参与排序,
  //    恢复显隐时位置与当前排序一致。默认(相关度 + 空关键词)零 DOM 操作。
  useEffect(() => {
    const scope = barRef.current?.closest<HTMLElement>("[data-filter-scope]");
    if (!scope) return;
    const rank = new Map<string, number>(ordered.map((e, i) => [e.slug, i]));
    scope.querySelectorAll<HTMLElement>(".entry-grid").forEach((grid) => {
      const cards = Array.from(grid.querySelectorAll<HTMLElement>(".entry-card"));
      const sortedCards = [...cards].sort(
        (a, b) =>
          (rank.get(a.getAttribute("data-slug") ?? "") ?? Number.MAX_SAFE_INTEGER) -
          (rank.get(b.getAttribute("data-slug") ?? "") ?? Number.MAX_SAFE_INTEGER),
      );
      // 当前子序与目标一致则不动(默认态零写入;避免无谓回流)
      if (cards.every((card, i) => card === sortedCards[i])) return;
      for (const card of sortedCards) grid.appendChild(card);
    });
  }, [ordered]);

  // 哨兵:滚出视口顶 = 过滤栏已停靠 → 玻璃化(spec §6-10)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => setDocked(entries[0].boundingClientRect.top < 1),
      { threshold: 0 },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  const starLabel = (n: 3 | 2 | 1) =>
    dict.list[n === 3 ? "star3" : n === 2 ? "star2" : "star1"];

  const countText = `${filtered.length} / ${entries.length} ${dict.home.entriesCount}`;

  return (
    <>
      <div ref={sentinelRef} className="filter-sentinel" aria-hidden="true" />
      <div ref={barRef} className={`filter-bar${docked ? " is-glass" : ""}`}>
        {/* 关键词搜索(22 号报告 §7 R2-5):匹配 id / 双语名 / aliases / tagline,
            大小写不敏感(type="search" 原生清空钮;可见 label 关联) */}
        <div className="filter-group filter-search">
          <label className="filter-label" htmlFor="filter-search-input">
            {dict.list.filterSearch}
          </label>
          <input
            id="filter-search-input"
            className="filter-search-input"
            type="search"
            value={query}
            placeholder={dict.list.filterSearchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="filter-group">
          <span className="filter-label" id="filter-system-label">
            {dict.list.filterSystem}
          </span>
          <div className="filter-chips" role="group" aria-labelledby="filter-system-label">
            <button
              type="button"
              className="fchip"
              aria-pressed={system === "all"}
              onClick={() => setSystem("all")}
            >
              {dict.list.all}
              <span className="fchip-count">{entries.length}</span>
            </button>
            {systems.map((s) => (
              <button
                key={s.id}
                type="button"
                className="fchip"
                aria-pressed={system === s.id}
                onClick={() => setSystem(s.id)}
              >
                {locale === "en" ? s.en : s.zh}
                <span className="fchip-count">{systemCounts.get(s.id) ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
        {/* dd-05:第二组与结果计数包进同一子容器(.filter-tail,global.css)——
            计数贴着「参数化程度」组右侧、装不下时整组一起换行,不再出现
            「33 / 33 条」孤行右对齐独占第二行、同族页面头部高度跳动;
            <640 由 .filter-tail{display:contents} 拆回「每组一行 + 计数独立行」 */}
        <div className="filter-tail">
          <div className="filter-group">
            <span className="filter-label" id="filter-star-label">
              {dict.list.filterStar}
            </span>
            <div className="filter-chips" role="group" aria-labelledby="filter-star-label">
              <button
                type="button"
                className="fchip"
                aria-pressed={star === "all"}
                onClick={() => setStar("all")}
              >
                {dict.list.all}
                <span className="fchip-count">{entries.length}</span>
              </button>
              {presentStars.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="fchip"
                  aria-pressed={star === n}
                  onClick={() => setStar(n)}
                >
                  {starLabel(n)}
                  <span className="fchip-count">{starCounts.get(n) ?? 0}</span>
                </button>
              ))}
            </div>
          </div>
          {/* 第三过滤维「按技法」(22 号调研 §7 R2-3):下拉(词表 196 条远超
              chip 行容量);选项 = 本分类实际命中的词表条目 + 计数。
              mobile-2(视觉精修 R5·移动端):条目无 techniques 数据时整个组
              不渲染(VD-07 零值策略从「不渲染死 chip」推广到「不渲染死组」——
              此前只剩「全部」的整行仍渲染,360px 下吃掉一整行停靠高度)。
              presentTechniques 由 entries prop 直算,SSR 与客户端一致,无水合差 */}
          {presentTechniques.length > 0 && (
            <div className="filter-group">
              <label className="filter-label" htmlFor="filter-technique-select">
                {dict.list.filterTechnique}
              </label>
              <select
                id="filter-technique-select"
                className="filter-select"
                value={technique}
                onChange={(e) => setTechnique(e.target.value)}
              >
                <option value="all">{dict.list.all}</option>
                {presentTechniques.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {locale === "en" ? tech.en : tech.zh} ({techniqueCounts.get(tech.id) ?? 0})
                  </option>
                ))}
              </select>
            </div>
          )}
          {/* 排序下拉(22 号报告 §7 R2-5):相关度(默认,策展序/命中层级)·
              名称 · 星级;默认态不写 URL query(与三维过滤同法) */}
          <div className="filter-group">
            <label className="filter-label" htmlFor="filter-sort-select">
              {dict.list.filterSort}
            </label>
            <select
              id="filter-sort-select"
              className="filter-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="relevance">{dict.list.sortRelevance}</option>
              <option value="name">{dict.list.sortName}</option>
              <option value="star">{dict.list.sortStar}</option>
            </select>
          </div>
          <p className="filter-count" aria-live="polite">
            {countText}
          </p>
        </div>
      </div>
      {/* 水合前不渲染,避免与尚未被过滤的卡片矛盾 */}
      {mounted && filtered.length === 0 && <p className="list-empty">{dict.list.empty}</p>}
    </>
  );
}
