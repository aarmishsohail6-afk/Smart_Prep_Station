/** Layout + pop animations of the order confirmation scene (colours / fonts come from the bookshop "marginalia" tokens). */
export const PACK_CSS = `
.pk{position:fixed;inset:0;z-index:100;background:var(--paper-bg,#f3ede3);color:var(--ink,#2a2521);overflow:hidden;-webkit-overflow-scrolling:touch}
.pk.free{overflow-y:auto;overflow-x:hidden}
.pk-in{position:relative;min-height:100%;display:grid;grid-template-columns:minmax(0,1fr) min(640px,54vw)}
.pk-box{position:absolute;inset:0;pointer-events:none;transition:opacity .7s}
.pk-left{grid-column:1;position:relative;z-index:2;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:32px clamp(20px,4vw,64px);max-width:540px;margin:0 auto;width:100%}
.pk-right{grid-column:2;position:sticky;top:0;height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-bottom:26px;z-index:1}
.pk-btnrow{flex:none;height:60px;margin-bottom:-26px;display:flex;align-items:center;justify-content:center;position:relative;z-index:3}
.pk-stage{position:relative;flex:none;height:min(calc(100svh - 70px),calc(min(640px,54vw) * 1.32))}
.pk-cap{position:fixed;left:0;right:0;bottom:18px;text-align:center;font-size:14px;letter-spacing:.04em;color:var(--dim,#7b7166);pointer-events:none;z-index:4}
.pk-pop{opacity:0;transform:translateY(22px) scale(.94);pointer-events:none;transition:opacity .45s ease,transform .6s cubic-bezier(.34,1.56,.64,1)}
.pk-pop.on{opacity:1;transform:none;pointer-events:auto}
.pk .pk-dl{opacity:0;visibility:hidden;transform:translateY(14px) scale(.7);pointer-events:none;transition:opacity .35s ease,transform .6s cubic-bezier(.34,1.56,.64,1),visibility 0s .6s}
.pk .pk-dl.on{opacity:1;visibility:visible;transform:none;pointer-events:auto;transition-delay:0s}
.pk-dl{height:46px;padding:0 22px}
.pk-dl svg{flex:none}
/* detail cards */
.pk{font-family:var(--font-sans,system-ui,sans-serif)}
.pk-card{background:var(--page,#fbf8f1);border:1px solid var(--line,rgba(42,37,33,.13));border-radius:18px;padding:20px 22px;box-shadow:0 14px 34px -24px rgba(var(--shadow-warm,70,48,25),.45)}
.pk-info{display:flex;gap:16px;align-items:flex-start}
.pk-ico{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:rgba(216,195,163,.35);color:var(--accent,#9c4a2f)}
.pk-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:.02em;color:#2f6b45;background:rgba(47,107,69,.1);border-radius:999px;padding:5px 11px 5px 9px;margin-bottom:16px}
.pk-label{font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--dim,#7b7166);margin-bottom:6px}
.pk-numrow{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pk-num{font-family:var(--font-serif,Georgia,serif);font-size:clamp(24px,2.6vw,30px);line-height:1.15;color:var(--accent,#9c4a2f);letter-spacing:.01em;overflow-wrap:anywhere}
.pk-copy{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid var(--line,rgba(42,37,33,.13));background:transparent;color:var(--dim,#7b7166);display:grid;place-items:center;cursor:pointer;transition:background .2s,color .2s}
.pk-copy:hover{background:rgba(216,195,163,.35);color:var(--ink,#2a2521)}
.pk-val{font-size:16px;font-weight:500;color:var(--ink,#2a2521);line-height:1.35}
.pk-sub{font-size:13.5px;color:var(--dim,#7b7166);line-height:1.5;margin-top:3px}
.pk-addr{margin-top:4px}
.pk-act{width:100%;justify-content:center}
.pk-pill svg{flex:none}
.pk-dlerr{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:12px;color:#b3261e}
.pk-left{user-select:text}
@media (max-width:899px){
  .pk-in{display:flex;flex-direction:column}
  .pk-right{order:-1;position:relative;height:min(100svh,calc(132vw + 68px));width:100%;flex:none;justify-content:flex-start}
  .pk-stage{flex:1;height:auto}
  .pk-left{max-width:520px;padding:16px var(--pad,18px) 90px;flex:none}
  .pk-cap{display:none}
}
@media (prefers-reduced-motion:reduce){.pk-pop,.pk-dl{transition:opacity .2s}}
`;
