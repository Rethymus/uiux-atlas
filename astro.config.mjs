// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import { fontPreload } from "./scripts/integration-font-preload.mjs";
// 站内代码高亮主题:Shiki 3.23 自带的 github-dark 逐字复制,只动三处——主题名 name / displayName,以及注释色
// #6a737d(对代码底 #24292e 3.05:1)换成 GitHub Primer 现行注释色 #8b949e(4.77:1,过 WCAG AA 4.5:1)——axe 实机门禁
// 逮到的全站最大一类对比度违规,其余 token 对底色都在 5.5:1 以上(V25;审计记录见 out/design-study/v25/axe-实机验收与门禁.md)
import shikiTheme from "./src/styles/shiki/github-dark-atlas.json" with { type: "json" };

export default defineConfig({
  // 正式站点 = GitHub Pages 项目页(github.com/Rethymus/uiux-atlas 的 gh-pages 分支):
  // site 是域名来源,base 是项目页的子路径——canonical / og:url / hreflang / robots.txt /
  // sitemap 的绝对 URL 派生自二者,站内链接一律经 src/lib/urls.ts 的 withBase()。
  // 换仓库或换托管时改这两处(另见 mcp/server.mjs 顶部 SITE_BASE、scripts/deploy-gh-pages.mjs)。
  site: "https://rethymus.github.io",
  base: "/uiux-atlas",
  integrations: [react(), mdx(), fontPreload()],
  // theme 的 JSON 字面量类型与 ShikiConfig['theme'] 的联合类型对不上(tsc 报 TS2322:ThemeRegistrationRaw 要求 settings),
  // 运行时是 Shiki 自带主题原样,按 ShikiConfig['theme'] 的类型交给配置
  markdown: {
    shikiConfig: {
      theme: /** @type {NonNullable<NonNullable<Parameters<typeof defineConfig>[0]["markdown"]>["shikiConfig"]>["theme"]} */ (shikiTheme),
    },
  },
  i18n: {
    defaultLocale: "zh",
    locales: ["zh", "en"],
    routing: { prefixDefaultLocale: false },
  },
});
