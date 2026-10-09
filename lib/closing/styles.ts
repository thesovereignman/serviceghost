/** Closing-flow CSS. Only inlined when CLOSING_FLOW_ENABLED=true. */

export const CLOSING_STYLES = `
.sg-closing{
  --sg-paper:var(--canvas);--sg-ink:var(--ink);--sg-ink-2:var(--body);--sg-muted:var(--muted);
  --sg-madder:var(--red);--sg-madder-tint:var(--red-bg);--sg-card:var(--card);--sg-tonal:#F3F3EF;
  --sg-on-ink:#fff;--sg-rule:var(--line);--sg-rule-strong:var(--line2);
  --sg-border-hairline:1px solid var(--line);--sg-radius-card:12px;--sg-radius-button:8px;--sg-radius-sm:4px;
  --sg-font-sans:var(--sans);--sg-font-serif:Georgia,'Instrument Serif',serif;--sg-font-mono:var(--mono);
  --sg-ok:var(--green);--sg-ok-tint:var(--green-bg);--sg-sand-2:#EDECE7;--sg-dur-enter:180ms;--sg-ease:ease;
}
.sg-closing .tb-cta,.sg-closing .btn.js-qualify{min-height:44px;white-space:normal;text-align:center}
.sg-closing .cta-block{margin-top:12px;text-align:center}
.sg-closing .cta-sub{font-size:16px;line-height:24px;color:var(--sg-ink-2);margin:10px 0 0}
.sg-closing .unlock{display:inline-block;margin-top:10px;font:400 14px/20px var(--sans);color:var(--sg-ink-2);text-underline-offset:4px}
.sg-closing .jason-slot{margin:10px 0;padding:10px 12px;border:1px dashed var(--line2);border-radius:8px;background:#fff;color:var(--muted);font:400 14px/20px var(--sans)}
.sg-closing .leaks,.sg-closing .steps2{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.sg-closing .leaks li,.sg-closing .steps2 li{display:flex;gap:12px;align-items:flex-start;background:var(--sg-card);border:var(--sg-border-hairline);border-radius:var(--sg-radius-card);padding:14px 16px}
.sg-closing .ln{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--sg-ink);color:var(--sg-on-ink);font:600 14px/1 var(--sans);margin-top:1px}
.sg-closing .leaks b,.sg-closing .steps2 b{display:block;font:600 17px/24px var(--sans);color:var(--sg-ink)}
.sg-closing .leaks span:not(.ln),.sg-closing .steps2 span:not(.ln){display:block;font-size:16px;line-height:24px;color:var(--sg-ink-2);margin-top:2px}
.sg-closing .est{font:500 14px/20px var(--sans);color:var(--sg-ink);margin-top:6px}
.sg-closing .est-fn{font:400 13px/19px var(--sans);color:var(--sg-muted);margin-top:8px}
.sg-closing .sc{display:flex;align-items:center;gap:16px;padding:16px;border-radius:var(--sg-radius-card);background:var(--sg-madder-tint);margin-bottom:20px}
.sg-closing .sc-n{display:flex;align-items:baseline;flex:none}
.sg-closing .sc-n .big{font:400 64px/56px var(--sg-font-serif);color:var(--sg-madder);letter-spacing:-.02em}
.sg-closing .sc-n .of{font:500 18px/24px var(--sans);color:var(--sg-ink-2);margin-left:2px}
.sg-closing .sc-m{font-size:16px;line-height:23px;color:var(--sg-ink-2)}
.sg-closing .sc-m b{color:var(--sg-ink)}
.sg-closing .lock{filter:blur(7px);user-select:none;pointer-events:none;opacity:.55}
.sg-closing .lockwrap{position:relative}
.sg-closing .lockcta{position:absolute;inset:24px;display:flex;align-items:center;justify-content:center;z-index:2}
.sg-closing .lockcard{background:#fff;border:1px solid var(--line);border-radius:12px;padding:22px 24px;max-width:420px;text-align:center;box-shadow:var(--shadow)}
.sg-closing .areas{display:grid;gap:10px}
.sg-closing details>summary{list-style:none;cursor:pointer}
.sg-closing details>summary::-webkit-details-marker{display:none}
.sg-closing .area{background:var(--sg-card);border:var(--sg-border-hairline);border-radius:var(--sg-radius-card);overflow:hidden}
.sg-closing .area>summary{display:block;padding:16px;min-height:44px}
.sg-closing .a-top{display:flex;align-items:center;gap:10px}
.sg-closing .a-name{font:600 18px/24px var(--sans);color:var(--sg-ink);flex:1}
.sg-closing .score{font:500 15px/20px var(--mono);padding:4px 10px;border-radius:999px}
.sg-closing .s-red{background:var(--sg-madder-tint);color:var(--sg-madder)}
.sg-closing .s-amber{background:oklch(95% .05 75);color:oklch(45% .12 60)}
.sg-closing .s-green{background:var(--sg-ok-tint);color:var(--sg-ok)}
.sg-closing .chev{width:28px;height:28px;flex:none;border-radius:50%;background:var(--sg-tonal);position:relative}
.sg-closing .chev::after{content:"";position:absolute;left:10px;top:9px;width:7px;height:7px;border-right:2px solid var(--sg-ink);border-bottom:2px solid var(--sg-ink);transform:rotate(45deg)}
.sg-closing details[open]>summary .chev::after{transform:rotate(225deg);top:12px}
.sg-closing .a-verdict{display:block;margin-top:8px;font-size:16px;line-height:24px;color:var(--sg-ink-2)}
.sg-closing .cks{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:6px}
.sg-closing .ck{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--sg-radius-sm);background:var(--sg-paper);font-size:16px;line-height:20px}
.sg-closing .ci{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:600 13px/1 var(--sans)}
.sg-closing .ck-x .ci{background:var(--sg-madder-tint);color:var(--sg-madder)}
.sg-closing .ck-w .ci{background:oklch(95% .05 75);color:oklch(45% .12 60)}
.sg-closing .ck-ok .ci{background:var(--sg-ok-tint);color:var(--sg-ok)}
.sg-closing .ck-n .ci{background:var(--sg-tonal);color:var(--sg-muted)}
.sg-closing .evid{border-top:var(--sg-border-hairline);margin-top:8px}
.sg-closing .evid>summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;font:500 16px/20px var(--sans);color:var(--sg-ink)}
.sg-closing .a-cta{width:100%;margin-top:12px}
.sg-closing .sheet{position:fixed;inset:0;z-index:50;background:rgba(22,24,29,.45);display:none;align-items:flex-end;justify-content:center}
.sg-closing .sheet.open{display:flex}
.sg-closing .sheet-card{background:#fff;width:min(520px,100%);border-radius:16px 16px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));max-height:90vh;overflow:auto}
.sg-closing .sheet label{display:block;font:600 15px/20px var(--sans);margin:14px 0 6px}
.sg-closing .sheet select,.sg-closing .sheet button[type=submit]{width:100%;min-height:44px;font:500 16px/20px var(--sans);padding:10px 12px;border-radius:8px;border:1px solid var(--line2);background:#fff}
.sg-closing .sheet button[type=submit]{background:var(--ink);color:#fff;border:0;margin-top:16px}
.sg-closing .sheet .err{color:var(--red);font:400 14px/20px var(--sans);display:none}
.sg-closing .chips,.sg-closing .prog,.sg-closing .dock{display:none}
@media (min-width:641px){
.sg-closing .chips,.sg-closing .prog,.sg-closing .dock{display:none!important}
}
@media (max-width:640px){
.sg-closing html,.sg-closing{scroll-behavior:smooth;scroll-padding-top:128px}
.sg-closing main.closing-main{max-width:640px;margin:0 auto;padding-bottom:96px;display:block}
.sg-closing .layout{display:block;padding:0;max-width:none}
.sg-closing aside,.sg-closing .chipbar,.sg-closing .topbar .byline{display:none}
.sg-closing .tb{position:sticky;top:0;z-index:30;background:color-mix(in oklch,var(--sg-paper) 94%,transparent);backdrop-filter:blur(10px);border-bottom:var(--sg-border-hairline)}
.sg-closing .tb-in{display:flex;align-items:center;gap:10px;height:56px;padding:0 16px}
.sg-closing .tb-t{display:flex;flex-direction:column;line-height:1.15;min-width:0;flex:1}
.sg-closing .tb-t b{font:600 15px/20px var(--sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sg-closing .tb-t span{font:400 13px/18px var(--sans);color:var(--sg-muted)}
.sg-closing .tb-cta{height:44px}
.sg-closing .prog{display:block;height:3px;background:var(--sg-rule)}
.sg-closing .prog i{display:block;height:100%;width:0;background:var(--sg-madder);transition:width 80ms linear}
.sg-closing .chips{display:flex;gap:8px;overflow-x:auto;padding:8px 16px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}
.sg-closing .chips::-webkit-scrollbar{display:none}
.sg-closing .chips a{flex:none;display:inline-flex;align-items:center;height:44px;padding:0 16px;border-radius:999px;background:var(--sg-tonal);font:500 15px/20px var(--sans);text-decoration:none;color:var(--sg-ink);scroll-snap-align:start}
.sg-closing .chips a.on{background:var(--sg-ink);color:var(--sg-on-ink)}
.sg-closing .hero-sum{padding:24px 20px 32px}
.sg-closing .blk{padding:40px 20px;border-top:var(--sg-border-hairline)}
.sg-closing .blk h2{margin:0 0 20px}
.sg-closing .lede{color:var(--sg-ink-2);margin:-8px 0 16px}
.sg-closing .ev{font-size:16px;line-height:25px;color:var(--sg-ink-2);overflow-wrap:anywhere;background:transparent}
.sg-closing .ev .cbody,.sg-closing .ev .cdesc{padding-left:0;padding-right:0}
.sg-closing .ev p,.sg-closing .ev li,.sg-closing .ev td,.sg-closing .ev .ra,.sg-closing .ev .ra p{font-size:16px;line-height:25px}
.sg-closing .ev .receipt,.sg-closing .ev figcaption,.sg-closing .ev .small,.sg-closing .ev .mono.small,.sg-closing .ev .rtag{font-size:13px!important;line-height:19px}
.sg-closing .ev .pill{font-size:13px;line-height:20px}
.sg-closing .ev h3,.sg-closing .ev h4{font-size:17px;line-height:24px}
.sg-closing .ev img{max-width:100%;height:auto}
.sg-closing .ev .ai-row{display:grid!important;grid-template-columns:1fr!important;overflow:visible!important;gap:12px}
.sg-closing .ev .ai-row>*{width:auto!important;min-width:0!important;max-width:100%!important}
.sg-closing .ev table{width:100%;border-collapse:collapse}
.sg-closing .ev table.matrix thead{display:none}
.sg-closing .ev table.matrix,.sg-closing .ev table.matrix tbody{display:block;width:100%}
.sg-closing .ev table.matrix tr{display:block;border:var(--sg-border-hairline);border-radius:var(--sg-radius-sm);padding:10px 12px;margin-bottom:8px;background:var(--sg-card)}
.sg-closing .ev table.matrix td{display:flex;justify-content:space-between;gap:12px;padding:3px 0;border:0!important;text-align:right;width:auto!important}
.sg-closing .ev table.matrix td::before{text-align:left;content:attr(data-l);font:400 13px/19px var(--sans);color:var(--sg-muted);flex:none}
.sg-closing .ev table.matrix td:first-child{display:block;font-weight:600;color:var(--sg-ink);text-align:left;padding-bottom:6px}
.sg-closing .ev table.matrix td:first-child::before{content:none}
.sg-closing .ev .chip,.sg-closing .ev .btn-o,.sg-closing .ev .tab,.sg-closing .ev summary,.sg-closing .ev button{min-height:44px}
.sg-closing .dock{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:color-mix(in oklch,var(--sg-paper) 96%,transparent);backdrop-filter:blur(10px);border-top:var(--sg-border-hairline);transform:translateY(110%);transition:transform var(--sg-dur-enter) var(--sg-ease)}
.sg-closing .dock.show{transform:none}
.sg-closing .dk-main{flex:1;height:48px}
.sg-closing .dk-ic{flex:none;width:48px;height:48px;border-radius:var(--sg-radius-button);display:grid;place-items:center;background:var(--sg-tonal);color:var(--sg-ink)}
.sg-closing .cover,.sg-closing .card{border-radius:0;box-shadow:none}
.sg-closing .book{grid-template-columns:1fr;padding:20px}
}
@media (max-width:480px){.sg-closing .tb-t span{display:none}}
`
