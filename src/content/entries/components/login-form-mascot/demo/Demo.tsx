import { useEffect, useRef, useState } from "react";
import { getEntryStore } from "@/lib/store";
import type { EntrySchema } from "@/lib/types";
import DemoStage from "@/components/DemoStage";
import { installRecorder } from "@/lib/demo-kit/deterministic-recorder";
import { demoT, type DemoLocale } from "@/lib/demo-locale";

interface DemoProps { entryId: string; schema: EntrySchema; locale?: DemoLocale }
type CharacterState = "idle" | "email-focus" | "password-focus" | "submitting" | "error" | "success";
type Reaction = "gaze" | "wave" | "bounce";

interface LoginFrame {
  state: CharacterState;
  email: string;
  password: string;
  status: string;
  reaction: Reaction;
}

/** Pure 480-step recorder script: no clock, random source or network reads. */
export function loginFrameAt(rawStep: number): LoginFrame {
  const step = Math.max(0, Math.min(480, Math.floor(Number.isFinite(rawStep) ? rawStep : 0)));
  if (step < 36) return { state: "idle", email: "", password: "", status: "", reaction: "gaze" };
  if (step < 72) return { state: "email-focus", email: "pilot@atlas.dev", password: "", status: "", reaction: "gaze" };
  if (step < 108) return { state: "password-focus", email: "pilot@atlas.dev", password: "demo-password", status: "", reaction: "gaze" };
  // demo-locale:keep 录制 trace 契约串(status 进入 __TRACE,必须逐字节稳定)
  if (step < 156) return { state: "submitting", email: "pilot@atlas.dev", password: "demo-password", status: "正在提交… / Submitting…", reaction: "wave" };
  if (step < 240) return { state: "error", email: "error@atlas.dev", password: "demo-password", status: "登录失败,请检查邮箱。/ Login failed. Check your email.", reaction: "bounce" };
  if (step < 300) return { state: "success", email: "pilot@atlas.dev", password: "demo-password", status: "登录成功。/ Signed in.", reaction: "wave" };
  if (step < 360) return { state: "email-focus", email: "pilot@atlas.dev", password: "", status: "", reaction: "gaze" };
  if (step < 420) return { state: "password-focus", email: "pilot@atlas.dev", password: "demo-password", status: "", reaction: "gaze" };
  return { state: "idle", email: "", password: "", status: "", reaction: "gaze" };
}

const css = `
.lfm-stage { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; background: #0e1220; color: #eef1f7; }
.lfm-frame { width: min(920px, 100%); display: grid; grid-template-columns: 58% 42%; overflow: hidden; border: 1px solid rgba(255,255,255,.14); border-radius: 24px; background: #151b2a; box-shadow: 0 30px 80px rgba(0,0,0,.35); }
.lfm-form { padding: 40px; }
.lfm-kicker { margin: 0 0 12px; color: #aab4c5; font: 500 12px/1.4 var(--font-mono); letter-spacing: .08em; text-transform: uppercase; }
.lfm-form h3 { margin: 0 0 8px; font-size: 28px; letter-spacing: -.03em; }
.lfm-form > p { margin: 0 0 28px; color: #aab4c5; font-size: 14px; line-height: 1.6; }
.lfm-field { display: grid; gap: 8px; margin-bottom: 16px; }
.lfm-field label { color: #c7d0de; font-size: 13px; }
.lfm-field input { width: 100%; min-height: 44px; padding: 0 14px; border: 1px solid #3a4558; border-radius: 10px; background: #0f1522; color: #f4f7fb; font: 400 14px/1 var(--font-sans); }
.lfm-field input:focus-visible { outline: 2px solid #ffd166; outline-offset: 2px; border-color: #ffd166; }
.lfm-submit { width: 100%; min-height: 44px; border: 0; border-radius: 999px; background: #ffd166; color: #1a2030; font: 700 14px/1 var(--font-sans); cursor: pointer; }
.lfm-submit:disabled { opacity: .65; cursor: progress; }
.lfm-status { min-height: 20px; margin: 14px 0 0; color: #ffd166; font-size: 13px; }
.lfm-character { position: relative; display: grid; place-items: center; overflow: hidden; background: radial-gradient(circle at 50% 42%, #2b3554 0 28%, #1a2236 62%, #121929 100%); }
.lfm-character[data-palette="neon"] { background: radial-gradient(circle at 50% 42%, #3b1d5c 0 28%, #191329 62%, #0f0c18 100%); }
.lfm-character[data-palette="mono"] { background: radial-gradient(circle at 50% 42%, #3a3f47 0 28%, #20242a 62%, #14171b 100%); }
.lfm-moth { width: min(300px, 78%); overflow: visible; filter: drop-shadow(0 22px 28px rgba(0,0,0,.35)); }
.lfm-wing { transform-box: fill-box; transform-origin: center; transition: transform var(--lfm-duration, 240ms) cubic-bezier(.2,0,0,1); }
.lfm-head { transform-box: fill-box; transform-origin: center bottom; transition: transform var(--lfm-duration, 240ms) cubic-bezier(.2,0,0,1); }
.lfm-eye { transform-box: fill-box; transform-origin: center; transition: transform var(--lfm-duration, 240ms) cubic-bezier(.2,0,0,1); }
.lfm-antenna { transform-box: fill-box; transform-origin: center bottom; transition: transform var(--lfm-duration, 240ms) cubic-bezier(.2,0,0,1); }
.lfm-moth[data-state="email-focus"] .lfm-head { transform: rotate(calc(-7deg * var(--lfm-amp,1))) translateY(calc(-2px * var(--lfm-amp,1))); }
.lfm-moth[data-state="email-focus"] .lfm-wing-left { transform: rotate(calc(-8deg * var(--lfm-amp,1))) translate(calc(-4px * var(--lfm-amp,1)),calc(-4px * var(--lfm-amp,1))); }
.lfm-moth[data-state="password-focus"] .lfm-head { transform: rotate(calc(18deg * var(--lfm-amp,1))) translateX(calc(5px * var(--lfm-amp,1))); }
.lfm-moth[data-state="password-focus"] .lfm-eye { transform: translateX(3px); }
.lfm-moth[data-state="submitting"] .lfm-wing-right { transform: rotate(-24deg) translate(-6px,-10px); }
.lfm-moth[data-state="error"] .lfm-head { transform: rotate(-4deg); animation: lfm-shake 240ms linear 2; }
.lfm-moth[data-state="success"] .lfm-wing-left { transform: rotate(18deg) translate(-8px,-10px); }
.lfm-moth[data-state="success"] .lfm-wing-right { transform: rotate(-18deg) translate(8px,-10px); }
.lfm-moth[data-reaction="wave"] .lfm-wing-right { animation: lfm-wave 420ms cubic-bezier(.2,0,0,1); }
.lfm-moth[data-reaction="bounce"] { animation: lfm-bounce 420ms cubic-bezier(.2,0,0,1); }
.lfm-name { position: absolute; bottom: 22px; color: #aab4c5; font: 500 12px/1.4 var(--font-mono); letter-spacing: .06em; }
.lfm-note { position: absolute; top: 18px; left: 18px; color: #8f9bb0; font: 500 11px/1.4 var(--font-mono); }
@keyframes lfm-shake { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }
@keyframes lfm-wave { 0%,100% { transform: rotate(0); } 45% { transform: rotate(-26deg) translate(-6px,-10px); } }
@keyframes lfm-bounce { 0%,100% { transform: translateY(0); } 45% { transform: translateY(-10px); } }
@media (max-width: 900px) { .lfm-stage { position: static; width: 100%; padding: calc(var(--plate-h,40px) + 12px) 12px 12px; } .lfm-frame { grid-template-columns: 1fr; } .lfm-character { min-height: 280px; } .lfm-form { padding: 28px; } }
@media (max-width: 640px) { .lfm-form { padding: 22px; } .lfm-form h3 { font-size: 24px; } .lfm-character { min-height: 240px; } }
@media (prefers-reduced-motion: reduce) { .lfm-wing,.lfm-head,.lfm-eye,.lfm-antenna,.lfm-moth { transition: none !important; animation: none !important; } }
html[data-rec="true"] .lfm-wing, html[data-rec="true"] .lfm-head, html[data-rec="true"] .lfm-eye, html[data-rec="true"] .lfm-antenna, html[data-rec="true"] .lfm-moth { transition: none !important; animation: none !important; }
`;

export default function Demo({ entryId, schema, locale }: DemoProps) {
  const t = demoT(locale);
  const store = getEntryStore(entryId, schema);
  const [reaction, setReaction] = useState(store.get("reaction") as Reaction);
  const [intensity, setIntensity] = useState(store.get("intensity") as number);
  const [duration, setDuration] = useState(store.get("duration") as number);
  const [autoDemo, setAutoDemo] = useState(store.get("autoDemo") === "on");
  const [palette, setPalette] = useState(store.get("palette") as string);
  const [state, setState] = useState<CharacterState>("idle");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [reactionKey, setReactionKey] = useState(0);
  const touched = useRef(false);

  useEffect(() => store.subscribe(() => {
    setReaction(store.get("reaction") as Reaction);
    setIntensity(store.get("intensity") as number);
    setDuration(store.get("duration") as number);
    setAutoDemo(store.get("autoDemo") === "on");
    setPalette(store.get("palette") as string);
  }), [store]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("rec")) return;
    if (!autoDemo || touched.current) return;
    const id = window.setTimeout(() => setState("email-focus"), 1200);
    return () => window.clearTimeout(id);
  }, [autoDemo]);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("rec")) return;
    touched.current = true;
    return installRecorder({
      durationSteps: 480,
      seed: 17,
      render: async (step) => {
        const frame = loginFrameAt(step);
        setState(frame.state);
        setEmail(frame.email);
        setPassword(frame.password);
        setStatus(frame.status);
        setReaction(frame.reaction);
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        return {
          state: frame.state,
          email: frame.email,
          passwordLength: frame.password.length,
          status: frame.status,
          reaction: frame.reaction,
        };
      },
    });
  }, []);
  useEffect(() => {
    const stop = () => { touched.current = true; };
    window.addEventListener("pointerdown", stop, { once: true });
    window.addEventListener("keydown", stop, { once: true });
    return () => { window.removeEventListener("pointerdown", stop); window.removeEventListener("keydown", stop); };
  }, []);

  const trigger = () => {
    touched.current = true;
    setReactionKey((n) => n + 1);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (new URLSearchParams(window.location.search).has("rec")) return;
    touched.current = true;
    setState("submitting");
    setStatus(t("正在提交… / Submitting…", "Submitting…"));
    window.setTimeout(() => {
      if (email.toLowerCase().includes("error")) {
        setState("error");
        setStatus(t("登录失败,请检查邮箱。/ Login failed. Check your email.", "Login failed. Check your email."));
      } else {
        setState("success");
        setStatus(t("登录成功。/ Signed in.", "Signed in."));
      }
    }, 500);
  };
  const amp = Math.max(0, Math.min(1, intensity / 100));

  return (
    <DemoStage entryId={entryId} schema={schema}>
      <div className="lfm-stage" data-scene="character-login" style={{ "--lfm-duration": `${duration}ms` } as React.CSSProperties}>
        <div className="lfm-frame">
          <form className="lfm-form" data-login-form onSubmit={submit}>
            <p className="lfm-kicker">NIGHT POST · ACCOUNT</p>
            <h3>{t("欢迎回来 / Welcome back", "Welcome back")}</h3>
            <p>{t("信使已就位。输入账号,它会替你守住这次登录。", "Your courier is ready. Enter your account and it will guard this sign-in.")}</p>
            <div className="lfm-field">
              <label htmlFor={`${entryId}-email`}>{t("邮箱 / Email", "Email")}</label>
              <input id={`${entryId}-email`} data-field="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onFocus={() => setState("email-focus")} autoComplete="email" />
            </div>
            <div className="lfm-field">
              <label htmlFor={`${entryId}-password`}>{t("密码 / Password", "Password")}</label>
              <input id={`${entryId}-password`} data-field="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onFocus={() => setState("password-focus")} autoComplete="current-password" />
            </div>
            <button className="lfm-submit" data-action="submit" type="submit" disabled={state === "submitting"}>{t("登录 / Sign in", "Sign in")}</button>
            <p className="lfm-status" role="status" data-role="status">{status}</p>
          </form>
          <div className="lfm-character" data-palette={palette}>
            <span className="lfm-note">CHARACTER / 01</span>
            <svg className="lfm-moth" data-character="moth-courier" data-state={state} data-reaction={reaction} key={reactionKey} viewBox="0 0 320 360" role="img" aria-hidden="true" onClick={trigger} style={{ "--lfm-amp": amp } as React.CSSProperties}>
              <g className="lfm-antenna"><path d="M142 92 C126 62 112 54 98 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="M178 92 C194 62 208 54 222 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><circle cx="98" cy="48" r="5" fill="#ffd166"/><circle cx="222" cy="48" r="5" fill="#ffd166"/></g>
              <g className="lfm-wing lfm-wing-left"><path d="M150 150 C92 106 42 136 54 202 C62 246 112 262 150 224Z" fill="#6f7cff" stroke="#c7d0ff" strokeWidth="3"/><path d="M76 178 C100 170 124 184 140 210" fill="none" stroke="#c7d0ff" strokeWidth="3" opacity=".65"/></g>
              <g className="lfm-wing lfm-wing-right"><path d="M170 150 C228 106 278 136 266 202 C258 246 208 262 170 224Z" fill="#6f7cff" stroke="#c7d0ff" strokeWidth="3"/><path d="M244 178 C220 170 196 184 180 210" fill="none" stroke="#c7d0ff" strokeWidth="3" opacity=".65"/></g>
              <path d="M160 126 C188 126 202 158 198 206 C194 254 178 286 160 300 C142 286 126 254 122 206 C118 158 132 126 160 126Z" fill="#1b2235" stroke="#c7d0ff" strokeWidth="3"/>
              <g className="lfm-head"><ellipse cx="160" cy="126" rx="42" ry="38" fill="#2a3350" stroke="#c7d0ff" strokeWidth="3"/><g className="lfm-eye"><circle cx="145" cy="124" r="7" fill="#ffd166"/><circle cx="175" cy="124" r="7" fill="#ffd166"/><circle cx="147" cy="124" r="3" fill="#151b2a"/><circle cx="177" cy="124" r="3" fill="#151b2a"/></g><path d="M151 143 Q160 150 169 143" fill="none" stroke="#c7d0ff" strokeWidth="3" strokeLinecap="round"/></g>
              <path d="M160 210 L160 286" stroke="#c7d0ff" strokeWidth="3" opacity=".5"/>
            </svg>
            <span className="lfm-name">MOTH COURIER · {state} · {intensity}</span>
          </div>
        </div>
      </div>
      <style>{css}</style>
    </DemoStage>
  );
}
