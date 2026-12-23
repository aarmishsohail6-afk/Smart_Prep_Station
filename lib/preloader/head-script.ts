import { STAMP_KEY, WEEK_MS } from "./assets";

/** Inline <script> for the root layout's <head>. It runs before first paint and decides whether the intro plays,
 *  so returning visitors (assets stored less than 7 days ago) never see a flash of it. */
export const PRELOADER_HEAD_SCRIPT = `(function(){try{
var p=location.pathname;if(/^\\/(admin|api)(\\/|$)/.test(p))return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var s=JSON.parse(localStorage.getItem('${STAMP_KEY}')||'{}');
if(s.t&&Date.now()-s.t<${WEEK_MS})return;
document.documentElement.setAttribute('data-sps-pre','1');}catch(e){}})();`;
