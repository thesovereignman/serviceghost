/** Scorecard 3.0 styles. Scoped to .sc3. Tokens follow the designer markup. */

export const SCORECARD_V3_CSS = `
.sc3 {
  --canvas: #FAFAF7;
  --card: #FFFFFF;
  --ink: #16181D;
  --body: #3F4450;
  --muted: #6B7180;
  --line: #E7E6E1;
  --line2: #D9D8D2;
  --brand: #F56600;
  --brand-text: #B84C00;
  --red: #D92D20;
  --red-bg: #FEF3F2;
  --amber: #DC6803;
  --amber-bg: #FFFAEB;
  --orange: #F38744;
  --green: #079455;
  --green-bg: #ECFDF3;
  --gray: #98A2B3;
  --gray-bg: #F2F4F7;
  --alert: #D92D20;
  --r: 8px;
  --r-sm: 4px;
  --shadow: 0 1px 3px rgba(16,24,40,.08), 0 1px 2px rgba(16,24,40,.04);
  --sans: var(--font-geist-sans), Geist, system-ui, sans-serif;
  --mono: var(--font-ibm-plex-mono), "IBM Plex Mono", ui-monospace, monospace;
  background: var(--canvas);
  color: var(--ink);
  font: 16px/1.55 var(--sans);
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}
.sc3 *, .sc3 *::before, .sc3 *::after { box-sizing: border-box; }
.sc3 h1, .sc3 h2, .sc3 h3 { color: var(--ink); margin: 0; font-weight: 600; letter-spacing: -.02em; }
.sc3 p { margin: .4em 0; }
.sc3 a { color: inherit; }
.sc3 img { max-width: 100%; display: block; }
.sc3 .mono { font-family: var(--mono); }
.sc3 .dim { color: var(--muted); }
.sc3 mark.you {
  background: none;
  color: var(--brand-text);
  font-weight: 600;
  box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--brand) 45%, transparent);
}

.sc3 .topbar {
  position: sticky; top: 0; z-index: 20; height: 60px;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 28px;
  background: rgba(250,250,247,.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}
.sc3 .tb-l { display: flex; align-items: center; gap: 10px; min-width: 0; }
.sc3 .tb-logo { height: 26px; width: auto; }
.sc3 .tb-name { font-weight: 600; color: var(--ink); font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc3 .tb-r { display: flex; align-items: center; gap: 16px; }
.sc3 .byline { font: 12px var(--mono); color: var(--muted); }
.sc3 .btn {
  display: inline-block; background: var(--ink); color: #fff; text-decoration: none;
  font: 500 14px/1 var(--sans); padding: 10px 14px; border-radius: var(--r); white-space: nowrap;
}
.sc3 .btn:hover { background: #000; }
.sc3 .btn-o {
  display: inline-block; border: 1px solid var(--line2); background: #fff; border-radius: var(--r);
  padding: 8px 12px; font: 500 14px/1.2 var(--sans); text-decoration: none; color: var(--ink);
}

.sc3 .page { max-width: 1080px; margin: 0 auto; padding: 24px 28px 72px; display: flex; flex-direction: column; gap: 28px; }

.sc3 .cover { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; box-shadow: var(--shadow); }
.sc3 .cover-tint { background: color-mix(in srgb, var(--brand) 12%, #fff); padding: 20px 32px 8px; }
.sc3 .cover-logo { height: 48px; width: auto; }
.sc3 .cover-grid {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas: "h1 score" "dek score" "proof proof";
  gap: 8px 24px;
  padding: 8px 32px 28px;
  align-items: start;
}
.sc3 .cover h1 { grid-area: h1; font-size: clamp(32px, 4.4vw, 50px); line-height: 1.12; max-width: 18ch; }
.sc3 .cover-lede { grid-area: dek; }
.sc3 .cover-dek { font-size: 18px; color: var(--body); max-width: 46ch; margin: 0; }
.sc3 .cover-fact { font: 500 13px var(--mono); color: var(--ink); margin-top: 8px; }
.sc3 .cover-score { grid-area: score; text-align: right; color: var(--muted); font-size: 13px; }
.sc3 .cover-score b { display: block; font-size: 28px; color: var(--ink); font-weight: 500; letter-spacing: -.03em; }
.sc3 .cover-proof { grid-area: proof; margin-top: 10px; }
.sc3 .signed { font: 12px var(--mono); color: var(--muted); padding: 0 32px 20px; }

.sc3 .shot { margin: 0; }
.sc3 .shot .imgwrap {
  position: relative; display: block; border: 1px solid var(--line2);
  border-radius: 0 0 var(--r-sm) var(--r-sm); overflow: hidden; background: #fff;
  box-shadow: 0 2px 10px rgba(16,24,40,.06);
}
.sc3 .bbar {
  display: flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px;
  border: 1px solid var(--line2); border-bottom: 0;
  border-radius: var(--r-sm) var(--r-sm) 0 0; background: #F3F3F0;
}
.sc3 .bbar i { width: 7px; height: 7px; border-radius: 50%; background: #D5D4CF; }
.sc3 .bbar .url {
  margin-left: 8px; font: 12px var(--mono); color: var(--muted);
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  background: #fff; border-radius: 4px; padding: 2px 8px; flex: 1;
}
.sc3 .bbar .ns { color: var(--red); font-weight: 500; margin-right: 8px; font: 12px var(--mono); }
.sc3 .receipt { font: 12px/1.5 var(--mono); color: var(--muted); margin-top: 8px; }
.sc3 .co { position: absolute; border: 2px solid var(--alert); border-radius: 4px; }
.sc3 .co b {
  position: absolute; left: -12px; top: -12px; width: 22px; height: 22px; border-radius: 50%;
  background: var(--alert); color: #fff; font: 600 12px/22px var(--sans); text-align: center;
}
.sc3 .co em {
  position: absolute; left: 14px; top: -12px; background: var(--alert); color: #fff;
  font: 500 11px/1 var(--sans); font-style: normal; padding: 5px 7px; border-radius: 4px; white-space: nowrap;
}

.sc3 .cert {
  background: #fff; min-height: 280px; padding: 36px 40px 40px; color: #202124; font-family: "Google Sans", Roboto, system-ui, sans-serif;
}
.sc3 .cert-ic { width: 48px; height: 48px; margin-bottom: 12px; }
.sc3 .cert h3 { font: 400 24px/1.3 Roboto, system-ui, sans-serif; color: #3c4043; margin-bottom: 12px; }
.sc3 .cert p { font: 400 14px/1.5 Roboto, system-ui, sans-serif; color: #5f6368; max-width: 52ch; }
.sc3 .cert .net { font: 12px ui-monospace, monospace; color: #5f6368; margin: 18px 0 22px; }
.sc3 .cert .btns { display: flex; gap: 12px; }
.sc3 .cert .ghost { border: 1px solid #dadce0; background: #fff; color: #1a73e8; padding: 8px 16px; border-radius: 4px; font: 500 14px Roboto, sans-serif; }
.sc3 .cert .back { background: #1a73e8; color: #fff; border: 0; padding: 8px 16px; border-radius: 4px; font: 500 14px Roboto, sans-serif; }

.sc3 .card { background: var(--card); border: 1px solid var(--line); border-radius: var(--r); box-shadow: var(--shadow); padding: 0 0 26px; }
.sc3 .chead { padding: 22px 26px 0; }
.sc3 .chead h2 { font-size: clamp(24px, 3vw, 32px); }
.sc3 .cdesc { padding: 6px 26px 16px; color: var(--body); font-size: 16px; border-bottom: 1px solid var(--line); margin: 0; }
.sc3 .cbody { padding: 22px 26px 0; }

.sc3 .findings { list-style: none; padding: 0; margin: 0; display: grid; gap: 22px; }
.sc3 .finding { display: grid; grid-template-columns: 55% 1fr; gap: 20px; align-items: start; padding-bottom: 22px; border-bottom: 1px solid var(--line); }
.sc3 .finding:last-child { border-bottom: 0; padding-bottom: 0; }
.sc3 .fimg { position: relative; min-height: 160px; border: 1px solid var(--line2); border-radius: var(--r-sm); overflow: hidden; background: #F7F7F4; }
.sc3 .ftxt h3 { font-size: 20px; margin-bottom: 8px; }
.sc3 .ftxt p { color: var(--ink); font-size: 16px; }
.sc3 .why { color: var(--ink); font-size: 16px; }
.sc3 .working { margin-top: 16px; padding: 12px 14px; background: var(--green-bg); border-radius: var(--r); color: #05603A; font-size: 16px; }

.sc3 .tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.sc3 .tab { border: 1px solid var(--line2); background: #fff; border-radius: 999px; padding: 6px 12px; font: 500 14px var(--sans); cursor: pointer; }
.sc3 .tab.on { background: var(--ink); color: #fff; border-color: var(--ink); }
.sc3 .gmap {
  position: relative; border: 1px solid var(--line2); border-radius: var(--r-sm); overflow: hidden;
  aspect-ratio: 5/4; max-width: 720px;
  background:
    radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--brand) 8%, #e8efe6), #dfe6e2 42%, #cfd8d4);
}
.sc3 .gpins { position: absolute; inset: 10% 8%; display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(5, 1fr); }
.sc3 .gpin {
  justify-self: center; align-self: center; width: 30px; height: 30px; border-radius: 50%;
  border: 2px solid #fff; color: #fff; font: 600 10px/1 var(--mono);
  display: grid; place-items: center; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.35); padding: 0;
}
.sc3 .g-red { background: var(--red); }
.sc3 .g-amber { background: var(--amber); }
.sc3 .g-orange { background: var(--orange); }
.sc3 .g-green { background: var(--green); }
.sc3 .gpin.sel { outline: 3px solid var(--ink); outline-offset: 1px; }
.sc3 .youpin {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -115%);
  background: #fff; border: 2px solid var(--brand); border-radius: 50% 50% 50% 0; rotate: -45deg;
  width: 34px; height: 34px; display: grid; place-items: center; box-shadow: 0 2px 6px rgba(0,0,0,.3); pointer-events: none;
}
.sc3 .youpin img { rotate: 45deg; width: 22px; height: 22px; object-fit: contain; }
.sc3 .chip-float { position: absolute; left: 10px; top: 10px; background: #fff; border-radius: 999px; padding: 5px 10px; font-size: 13px; box-shadow: var(--shadow); }
.sc3 .mapattr { position: absolute; right: 6px; bottom: 4px; font: 10px var(--sans); color: #333; background: rgba(255,255,255,.85); padding: 1px 5px; border-radius: 3px; }

.sc3 .bizcard {
  margin-top: 18px; background: #fff; border-radius: 10px; border: 1px solid var(--line);
  box-shadow: 0 8px 20px -6px rgba(16,24,40,.12); display: grid; grid-template-columns: 200px 1fr; overflow: hidden;
}
.sc3 .bc-photo { width: 100%; height: 100%; min-height: 140px; object-fit: cover; background: #eee; }
.sc3 .bc-in { padding: 16px 20px; }
.sc3 .bc-head { display: flex; gap: 12px; align-items: center; }
.sc3 .bc-logo { height: 28px; width: auto; }
.sc3 .bc-head h3 { font-size: 18px; }
.sc3 .bc-rows { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 6px; font-size: 15px; }
.sc3 .bc-rows li > span:first-child { display: inline-block; width: 72px; font: 12px var(--mono); color: var(--muted); }
.sc3 .dmark { background: var(--amber-bg); color: #93370D; padding: 0 3px; border-radius: 3px; outline: 1.5px solid #FDB022; }

.sc3 table { border-collapse: collapse; width: 100%; font-size: 15px; }
.sc3 th { font: 500 12px var(--mono); color: var(--muted); text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); text-transform: uppercase; letter-spacing: .04em; }
.sc3 td { padding: 9px 10px; border-bottom: 1px solid var(--line); vertical-align: top; }
.sc3 .you-row { background: color-mix(in srgb, var(--brand) 6%, #fff); }
.sc3 .youtag { font: 500 11px var(--mono); background: var(--ink); color: #fff; border-radius: 4px; padding: 1px 6px; margin-left: 4px; }

.sc3 .tally { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; }
.sc3 .tally .big { font-size: 56px; font-weight: 500; color: var(--ink); line-height: 1; }
.sc3 .tally .big small { font-size: 18px; color: var(--muted); }
.sc3 .ai-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-top: 18px; }
.sc3 .ai5 { border: 1px solid var(--line); border-radius: var(--r); overflow: hidden; background: #fff; min-height: 220px; display: flex; flex-direction: column; }
.sc3 .ai5 .cap { font: 12px var(--mono); color: var(--muted); padding: 8px 10px; border-bottom: 1px solid var(--line); }
.sc3 .rtext { padding: 12px; font-size: 13px; line-height: 1.45; flex: 1; }
.sc3 .rtext .rq { background: #F3F3F0; border-radius: 10px; padding: 6px 9px; margin-bottom: 8px; font-weight: 500; color: var(--ink); }
.sc3 .cchips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.sc3 .cchip { border: 1px solid var(--line2); border-radius: 999px; padding: 4px 10px; font-size: 14px; background: #fff; }
.sc3 .cchip b { color: var(--muted); font-weight: 400; margin-left: 2px; }
.sc3 .pq { margin: 22px 0 0; padding: 6px 0 6px 18px; border-left: 3px solid var(--brand); font-size: 22px; color: var(--ink); line-height: 1.35; }
.sc3 .pq cite { display: block; font: 12px var(--mono); color: var(--muted); margin-top: 8px; font-style: normal; }
.sc3 .ctx-cta { margin-top: 22px; display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #F5F4F0; border-radius: var(--r); padding: 14px 16px; }

.sc3 .checks { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.sc3 .check { display: flex; gap: 12px; border: 1px solid var(--line); border-radius: var(--r); padding: 16px; }
.sc3 .check h4 { font-size: 16px; font-weight: 500; }
.sc3 .check p { font-size: 15px; color: var(--body); margin: 4px 0 0; }
.sc3 .sbadge { flex: none; width: 22px; height: 22px; border-radius: 50%; display: inline-grid; place-items: center; font: 600 12px/1 var(--sans); }
.sc3 .s-green { background: var(--green-bg); color: var(--green); }
.sc3 .s-red { background: var(--red-bg); color: var(--red); }
.sc3 .s-amber { background: var(--amber-bg); color: var(--amber); }
.sc3 .s-gray { background: var(--gray-bg); color: #667085; }

.sc3 .book { display: grid; grid-template-columns: 1fr; gap: 18px; padding: 26px; }
.sc3 .bk-l { display: flex; gap: 18px; align-items: flex-start; }
.sc3 .face { flex: none; width: 76px; height: 76px; border-radius: 50%; object-fit: cover; background: #EDECE7; }
.sc3 .book h2 { font-size: 28px; margin-bottom: 6px; }
.sc3 .reassure { color: var(--ink); font-size: 16px; }
.sc3 .cal { border: 1px solid var(--line); border-radius: var(--r); overflow: hidden; background: #FCFCFA; min-height: 640px; }
.sc3 .cal iframe { width: 100%; height: 640px; border: 0; }

.sc3 .appendix { padding: 18px 26px; }
.sc3 .appendix summary { cursor: pointer; list-style: none; }
.sc3 .appendix summary h2 { display: inline; font-size: 24px; }
.sc3 .appendix h3 { font-size: 18px; margin: 22px 0 10px; }
.sc3 .full { padding-top: 8px; display: flex; flex-direction: column; gap: 22px; }
.sc3 .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.sc3 .tile { border: 1px solid var(--line); border-radius: var(--r); padding: 12px; }
.sc3 .bar { position: relative; height: 22px; background: #F1F0EC; border-radius: 6px; overflow: hidden; }
.sc3 .bar .fill { height: 100%; border-radius: 6px; }
.sc3 .f-red { background: color-mix(in srgb, var(--red) 85%, #fff); }
.sc3 .f-amber { background: color-mix(in srgb, var(--amber) 80%, #fff); }
.sc3 .f-green { background: var(--green); }
.sc3 .tname { font-size: 14px; font-weight: 500; margin-top: 8px; }
.sc3 .stats9 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sc3 .stat { border: 1px solid var(--line); border-radius: var(--r); padding: 12px 14px; }
.sc3 .stat .lab { font-size: 13px; color: var(--body); }
.sc3 .mchips { display: flex; flex-wrap: wrap; gap: 8px; }
.sc3 .mchip { border: 1px solid var(--line); border-radius: var(--r); padding: 10px 12px; }
.sc3 .mchip b { display: block; font-size: 14px; }
.sc3 .mchip span { font-size: 13px; color: var(--muted); }
.sc3 .dirtools { display: flex; gap: 14px; align-items: center; margin-bottom: 10px; flex-wrap: wrap; }
.sc3 .dirtools input { border: 1px solid var(--line2); border-radius: var(--r); padding: 8px 10px; font: 15px var(--sans); min-width: 240px; }
.sc3 .nap { display: grid; grid-template-columns: 110px 1fr; gap: 10px; align-items: center; margin: 8px 0; }
.sc3 .diff { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--line); border-radius: var(--r); overflow: hidden; }
.sc3 .dcol { padding: 14px 16px; }
.sc3 .dcol + .dcol { border-left: 1px solid var(--line); background: #FCFCFA; }
.sc3 .dcol h4 { font: 500 12px var(--mono); color: var(--muted); text-transform: uppercase; margin: 0 0 6px; }
.sc3 .health { border: 1px solid var(--line); border-radius: var(--r); padding: 12px 14px; }
.sc3 .health summary { cursor: pointer; font-weight: 500; }
.sc3 .hl ul { margin: 8px 0 0; padding: 0; list-style: none; font-size: 14px; }
.sc3 .hl li { padding: 3px 0; }
.sc3 .dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 8px; }
.sc3 .d-red { background: var(--red); }
.sc3 .d-amber { background: var(--amber); }
.sc3 .d-green { background: var(--green); }
.sc3 .speed { border: 1px solid var(--line); border-radius: var(--r); padding: 14px; }
.sc3 .cwv { display: flex; justify-content: space-between; gap: 10px; padding: 7px 0; border-bottom: 1px dashed var(--line); }
.sc3 .pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; font: 500 12px/18px var(--mono); border: 1px solid transparent; }
.sc3 .pill-red { background: var(--red-bg); color: #B42318; border-color: #FECDCA; }
.sc3 .foot { text-align: center; color: var(--muted); font-size: 13px; padding: 8px 0 0; }

@media (max-width: 900px) {
  .sc3 .topbar { padding: 0 12px; height: 54px; }
  .sc3 .byline, .sc3 .tb-name { display: none; }
  .sc3 .tb-r .btn { padding: 9px 11px; font-size: 13px; }
  .sc3 .page { padding: 12px 12px 48px; gap: 18px; }
  .sc3 .cover-tint { padding: 16px 16px 4px; }
  .sc3 .cover-grid {
    display: flex; flex-direction: column; padding: 8px 16px 20px; gap: 10px;
  }
  .sc3 .cover h1 { font-size: 28px; max-width: none; order: 1; }
  .sc3 .cover-proof { order: 2; }
  .sc3 .cover-lede { order: 3; }
  .sc3 .cover-dek { font-size: 16px; }
  .sc3 .cover-score { text-align: left; order: 4; }
  .sc3 .cover-score b { font-size: 22px; }
  .sc3 .cert { min-height: 0; padding: 20px 14px 18px; }
  .sc3 .cert h3 { font-size: 20px; }
  .sc3 .cert p { font-size: 13px; }
  .sc3 .co { width: auto !important; right: 12px; }
  .sc3 .signed { padding: 0 16px 16px; }
  .sc3 .chead, .sc3 .cbody { padding-left: 16px; padding-right: 16px; }
  .sc3 .cdesc { padding-left: 16px; padding-right: 16px; }
  .sc3 .finding, .sc3 .checks, .sc3 .bizcard, .sc3 .diff, .sc3 .tiles, .sc3 .stats9 { grid-template-columns: 1fr; }
  .sc3 .ai-row { display: flex; overflow-x: auto; gap: 10px; }
  .sc3 .ai5 { flex: 0 0 78%; }
  .sc3 .tally .big { font-size: 44px; }
  .sc3 .gpin { width: 24px; height: 24px; font-size: 9px; }
  .sc3 .ctx-cta { flex-direction: column; align-items: flex-start; }
  .sc3 .dirs thead { display: none; }
  .sc3 .dirs tr { display: block; border: 1px solid var(--line); border-radius: var(--r); margin-bottom: 8px; padding: 6px 10px; }
  .sc3 .dirs td { display: flex; justify-content: space-between; gap: 10px; border: 0; padding: 4px 0; }
  .sc3 .dirs td::before { content: attr(data-l); font: 12px var(--mono); color: var(--muted); }
}
`
