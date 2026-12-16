export const RECEIPT_CSS = `
.rcpt{position:absolute;inset:0;pointer-events:none;--thermal:#34302d;--mono:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;--u:1}
.rcpt{overflow:hidden}
.rcpt .slotclip{position:absolute;left:0;top:0;right:0;height:0;overflow:hidden;pointer-events:none}
.rcpt *{box-sizing:border-box;margin:0;padding:0}
.rcpt .rc-gl{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
.rcpt .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.rcpt .r-logo{display:block;margin:calc(var(--u)*4px) auto 0;height:calc(var(--u)*58px);width:auto;max-width:90%;object-fit:contain;color:var(--thermal)}
.rcpt .r-logo.wet{opacity:.45}
.rcpt .r-items{table-layout:fixed}
.rcpt .r-items .vr{display:block;margin-top:calc(var(--u)*2px);font-size:calc(var(--u)*9.5px);line-height:1.25;letter-spacing:.02em;font-weight:400;color:#7a746b;text-transform:none;overflow:hidden;text-overflow:ellipsis}
.rcpt .r-items td:nth-child(2){overflow:hidden;text-overflow:ellipsis}
.rcpt .r-items td:last-child{width:calc(var(--u)*118px)}
.rcpt .r-tot dt,.rcpt .r-total dt{white-space:nowrap}
.rcpt .paper {position: absolute; left: 0; top: 0; width: calc(var(--u) * 400px); transform-origin: 0 0; pointer-events: none; font-family: var(--mono); color: var(--thermal); visibility: hidden;}
.rcpt.ready .paper {visibility: visible;}
.rcpt.interactive .paper {pointer-events: auto; user-select: text; -webkit-user-select: text; cursor: text;}
.rcpt .paper .ink {position: relative; mix-blend-mode: multiply; padding: 0 calc(var(--u) * 26px); -webkit-mask-image: var(--speckle); mask-image: var(--speckle); -webkit-mask-size: calc(var(--u) * 180px); mask-size: calc(var(--u) * 180px);}
.rcpt .paper .ln {transition: none;}
.rcpt .paper .ln.wet {color: #a59f98;}
.rcpt .paper .bean.wet {opacity: .45;}
.rcpt .lead {height: calc(var(--u) * 140px);}
.rcpt .bean {display: block; margin: 0 auto; width: calc(var(--u) * 38px); height: calc(var(--u) * 44px); color: var(--thermal);}
.rcpt .r-brand {height: calc(var(--u) * 34px); margin-top: calc(var(--u) * 4px); font-weight: 700; font-size: calc(var(--u) * 23px); line-height: calc(var(--u) * 34px); text-align: center; letter-spacing: .42em; padding-left: .42em; white-space: nowrap;}
.rcpt .r-meta, .rcpt .r-meta2 {height: calc(var(--u) * 15px); font-size: calc(var(--u) * 9.6px); line-height: calc(var(--u) * 15px); text-align: center; white-space: pre;}
.rcpt .r-meta {margin-top: calc(var(--u) * 20px); font-weight: 500; letter-spacing: .32em; padding-left: .32em; text-transform: uppercase;}
.rcpt .r-meta2 {letter-spacing: .06em;}
.rcpt .r-rule {height: calc(var(--u) * 18px); font-size: calc(var(--u) * 10.4px); line-height: calc(var(--u) * 18px); text-align: center; overflow: hidden; white-space: nowrap; letter-spacing: .02em; margin: 0 calc(var(--u) * 10px);}
.rcpt .r-items {width: 100%; border-collapse: collapse; font-size: calc(var(--u) * 14px); font-weight: 500;}
.rcpt .r-items tr {height: calc(var(--u) * 21px);}
.rcpt .r-items td {padding: 0; line-height: calc(var(--u) * 21px); white-space: nowrap;}
.rcpt .r-items td:first-child {width: calc(var(--u) * 26px);}
.rcpt .r-items td:last-child {text-align: right;}
.rcpt .r-tot {font-size: calc(var(--u) * 13.2px); font-weight: 500;}
.rcpt .r-tot > div, .rcpt .r-total {display: flex; justify-content: space-between;}
.rcpt .r-tot > div {height: calc(var(--u) * 21px); line-height: calc(var(--u) * 21px);}
.rcpt .r-total {height: calc(var(--u) * 32px); line-height: calc(var(--u) * 32px); font-size: calc(var(--u) * 22px); font-weight: 700; letter-spacing: .01em;}
.rcpt .r-card {margin-top: calc(var(--u) * 12px); height: calc(var(--u) * 16px); line-height: calc(var(--u) * 16px); font-size: calc(var(--u) * 9.6px); font-weight: 500; letter-spacing: .14em; text-align: center; white-space: pre;}
.rcpt .r-tail {height: calc(var(--u) * 30px);}
.rcpt .r-gap {height: calc(var(--u) * 8px);}
.rcpt .r-band {height: calc(var(--u) * 26px); line-height: calc(var(--u) * 26px); background: var(--thermal); color: #f7f4ef; font-weight: 700; font-size: calc(var(--u) * 11.5px); letter-spacing: .26em; text-align: center; margin: 0 calc(var(--u) * 6px); white-space: pre;}
.rcpt .r-ok {display: flex; justify-content: space-between; height: calc(var(--u) * 24px); line-height: calc(var(--u) * 24px); font-weight: 700; font-size: calc(var(--u) * 13px); letter-spacing: .04em;}
.rcpt .r-ok span:last-child {font-weight: 500; letter-spacing: .1em; font-size: calc(var(--u) * 10.4px);}
.rcpt .r-bar {display: block; margin: calc(var(--u) * 6px) auto 0; width: calc(var(--u) * 232px); height: calc(var(--u) * 30px); color: var(--thermal);}
.rcpt .r-thanks {height: calc(var(--u) * 20px); line-height: calc(var(--u) * 20px); margin-top: calc(var(--u) * 4px); font-size: calc(var(--u) * 9.6px); font-weight: 600; letter-spacing: .3em; padding-left: .3em; text-align: center; white-space: pre;}
.rcpt .pbg {display: none;}
.rcpt .cssprinter {display: none;}
.rcpt.no-gl .paper .ink {mix-blend-mode: normal;}
.rcpt.no-gl .pbg {display: block; position: absolute; left: 0; right: 0; top: calc(var(--u) * 90px); bottom: 0; background: linear-gradient(180deg, #f7f5f0 0%, #f4f1eb 70%, #d6d3cd 100%); box-shadow: 14px 12px 24px -8px rgba(70, 50, 30, .22), 3px 3px 6px rgba(70, 50, 30, .10);}
.rcpt .plip {display: none;}
.rcpt.no-gl .plip {display: block; position: absolute; left: -3px; right: -3px; top: calc(var(--u) * 60px); height: calc(var(--u) * 37px); border-radius: calc(var(--u) * 15px) calc(var(--u) * 15px) 0 0; background: linear-gradient(180deg, #fffdf9 0%, #f3f0ea 55%, #e7e3dc 100%); box-shadow: 18px 16px 20px -10px rgba(70, 50, 30, .25); -webkit-mask: linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from -45deg at 50% 0, #000 90deg, #0000 0) bottom / calc(var(--u) * 18.18px) 8px repeat-x; mask: linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from -45deg at 50% 0, #000 90deg, #0000 0) bottom / calc(var(--u) * 18.18px) 8px repeat-x;}
.rcpt.no-gl .torn .pbg {-webkit-mask: linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from 135deg at 50% 100%, #000 90deg, #0000 0) bottom / calc(var(--u) * 18.18px) 8px repeat-x; mask: linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from 135deg at 50% 100%, #000 90deg, #0000 0) bottom / calc(var(--u) * 18.18px) 8px repeat-x;}
.rcpt.no-gl .cssprinter {display: block; position: absolute; border-radius: calc(var(--u) * 30px); background: linear-gradient(180deg, #3a3532 0%, #2a2624 9%, #1d1b19 40%, #121110 100%); box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, .22), inset 0 -10px 18px rgba(0, 0, 0, .35), 0 28px 40px -14px rgba(60, 40, 25, .45), 0 6px 10px rgba(60, 40, 25, .25);}
.rcpt .cp-slot {position: absolute; height: 7px; border-radius: 4px; background: linear-gradient(#070606, #151312); box-shadow: 0 1.5px 0 rgba(255, 255, 255, .2);}
.rcpt .cp-led {position: absolute; width: 11px; height: 11px; border-radius: 50%; background: #d8c3a3; box-shadow: 0 0 10px 2px rgba(216, 195, 163, .55);}
.rcpt .cp-led[data-s="busy"] {background: #ffb547; box-shadow: 0 0 10px 2px rgba(255, 181, 71, .55);}
.rcpt .cp-led[data-s="error"] {background: #ff5a4a; box-shadow: 0 0 10px 2px rgba(255, 90, 74, .55);}`;
