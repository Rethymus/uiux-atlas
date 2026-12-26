// 换行归一(V29):逐字节比对「入库文本」的门禁,比对前把 CRLF 归一成 LF。
// 来由:core.autocrlf=true 的机器(本仓开发机就是)把入库的 LF 文本检出成 CRLF,
// 「入库文本 × 生成文本 / 入库文本 × 入库文本」的逐字节比对于是把检出换行误报成内容不同
// (实测 2026-12-26,全 CRLF 的干净检出上:盲复刻简报 3 / 3、词表构建器产物 2 / 2、
// 覆盖率报告 4 / 4 被判「不同」,字符差恰为行数)。换行不是内容:归一之后仍然逐字节比,
// 内容差一个字符照旧 FAIL。仓库根另有 .gitattributes(* text=auto eol=lf)让新检出一律 LF;
// 这里兜住它落地之前就在用的工作区与混合换行的旧文件。
// 口径与 git 一致:只动 CRLF,单个 CR 不动。
import { readFileSync } from "node:fs";

/** 文本换行归一:CRLF → LF */
export const toLf = (text) => text.replace(/\r\n/g, "\n");

/** 读 UTF-8 文本并归一换行 */
export const readTextLf = (path) => toLf(readFileSync(path, "utf8"));
