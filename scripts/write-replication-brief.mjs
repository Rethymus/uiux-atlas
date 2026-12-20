// 落简报(V20 阶段 4 盲复刻):node scripts/write-replication-brief.mjs <cat/slug> [locale=zh]
// 产物 out/replication/<条目>/brief.md = 该条目一键复刻 Prompt 的逐字节副本(复刻代理的唯一输入)。
// 契约或 Prompt 改动后须重跑:盲复刻门禁核对入库简报与当前 Prompt 逐字节相同。
import { writeBrief } from "./lib/replication-brief.mjs";

const [id, locale = "zh"] = process.argv.slice(2);
if (!id) {
  console.error("usage: node scripts/write-replication-brief.mjs <cat/slug> [locale]");
  process.exit(2);
}
const { file, chars } = writeBrief(id, locale);
console.log(`BRIEF_WRITTEN ${file} (${chars} chars, ${locale})`);
