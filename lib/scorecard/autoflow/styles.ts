/** Extracted from the live Proceed Access 3.0 page; @font-face data URIs stripped. */
export const V3_STYLES = `
/* ===== Tokens: restyle here ===== */



:root{
 --canvas:#FAFAF7;--card:#FFFFFF;--ink:#16181D;--body:#3F4450;--muted:#6B7180;--line:#E7E6E1;--line2:#D9D8D2;
 --brand:#1F6A96;--brand-text:#1F6A96;
 --red:#D92D20;--red-bg:#FEF3F2;--amber:#DC6803;--amber-bg:#FFFAEB;--orange:#F38744;--green:#079455;--green-bg:#ECFDF3;--gray:#98A2B3;--gray-bg:#F2F4F7;--blue:#175CD3;--blue-bg:#EFF8FF;
 --alert:#D92D20;
 --r:8px;--r-sm:4px;--shadow:0 1px 3px rgba(16,24,40,.08),0 1px 2px rgba(16,24,40,.04);
 --sans:Geist,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;--mono:'IBM Plex Mono',ui-monospace,Menlo,monospace;
 --side:272px;--gap:28px;
}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:var(--canvas);color:var(--body);font:15px/1.55 var(--sans);-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,h5{color:var(--ink);margin:0;font-weight:600;letter-spacing:-.01em}
p{margin:.35em 0}a{color:inherit}img{max-width:100%;display:block}
.mono{font-family:var(--mono)}.small{font-size:12px}.dim{color:var(--muted)}
mark.you{background:none;color:var(--brand-text);font-weight:600;box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--brand) 45%,transparent)}
/* pills */
.pill{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;font:500 12px/18px var(--mono);border:1px solid transparent;white-space:nowrap}
.pill-red{background:var(--red-bg);color:#B42318;border-color:#FECDCA}.pill-amber{background:var(--amber-bg);color:#B54708;border-color:#FEDF89}
.pill-green{background:var(--green-bg);color:#067647;border-color:#ABEFC6}.pill-gray,.pill-nc{background:var(--gray-bg);color:#475467;border-color:#EAECF0}.pill-blue{background:var(--blue-bg);color:var(--blue);border-color:#B2DDFF}
.sbadge{flex:none;width:22px;height:22px;border-radius:50%;display:inline-grid;place-items:center;font:600 12px/1 var(--sans)}
.s-green{background:var(--green-bg);color:var(--green)}.s-red{background:var(--red-bg);color:var(--red)}.s-amber{background:var(--amber-bg);color:var(--amber)}.s-gray{background:var(--gray-bg);color:#667085}.s-blue{background:var(--blue-bg);color:var(--blue)}
.btn{display:inline-block;background:var(--ink);color:#fff;text-decoration:none;font:500 14px/1 var(--sans);padding:11px 16px;border-radius:var(--r);white-space:nowrap}
.btn-o{display:inline-block;border:1px solid var(--line2);background:#fff;border-radius:var(--r);padding:7px 12px;font:500 13px/1.2 var(--sans);text-decoration:none;color:var(--ink);cursor:pointer}
/* top bar */
.topbar{position:sticky;top:0;z-index:20;height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;background:rgba(250,250,247,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.tb-l{display:flex;align-items:center;gap:10px}.tb-logo{height:26px;width:auto}.tb-name{font-weight:600;color:var(--ink)}
.tb-r{display:flex;align-items:center;gap:16px}.byline{font:12px var(--mono);color:var(--muted)}
.chipbar{display:none}
/* layout */
.layout{display:grid;grid-template-columns:var(--side) minmax(0,1fr);gap:var(--gap);max-width:1400px;margin:0 auto;padding:24px 28px 60px}
aside{position:relative}.side{position:sticky;top:84px;background:#FCFCFA;border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:2px}
.nv{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:var(--r);text-decoration:none;font-size:14px;color:var(--body)}
.nv:hover{background:#F3F3EF}.nv.on{background:#fff;box-shadow:var(--shadow);color:var(--ink);font-weight:500}
.cta-nv{margin-top:8px;background:var(--ink);color:#fff;justify-content:center}.cta-nv:hover{background:#000}
main{min-width:0;display:flex;flex-direction:column;gap:var(--gap)}
/* cover */
.cover{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:var(--shadow)}
.cover-band{height:8px;background:linear-gradient(90deg,var(--brand),color-mix(in srgb,var(--brand) 70%,#fff))}
.cover-in{padding:28px 32px 26px}.cover-top{display:flex;justify-content:space-between;gap:20px;align-items:flex-start}
.who{display:flex;gap:16px;align-items:center}.cover-logo{height:46px;width:auto}.cover-name{font-size:20px;color:var(--ink)}.cover-meta{font-size:12px;color:var(--muted)}
.cover-score{text-align:right;font-size:13px;color:var(--muted)}.cover-score b{font-size:28px;color:var(--ink);font-weight:500}.cover-score span{font-size:11px}
.cover h1{font-size:30px;line-height:1.22;max-width:30ch;margin:22px 0 18px}
.aeo-hero{margin:0 0 24px;padding:24px;background:rgba(31,106,150,0.04);border:1px solid rgba(31,106,150,0.12);border-radius:var(--r);display:flex;flex-direction:column;gap:18px}
.aeo-stat{display:flex;align-items:center;gap:16px}.aeo-stat .big{font-size:48px;font-weight:600;color:var(--ink);line-height:1}.aeo-stat small{font-size:20px;color:var(--muted)}
.aeo-stat>span:last-child{font-size:16px;color:var(--body)}
.engine-checks{display:flex;gap:12px;flex-wrap:wrap}
.eng-check{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:var(--r);background:#fff;border:1px solid var(--line);min-width:110px}
.eng-check .mark{font-size:18px;font-weight:600;width:24px;text-align:center}
.eng-check.yes .mark{color:var(--green)}.eng-check.no .mark{color:var(--red)}.eng-check.nc .mark{color:var(--gray)}
.eng-check .lab{font-size:13px;color:var(--body)}
.named-instead{margin:0;font-size:14px;color:var(--body)}.named-instead .pill{margin-left:6px}
.hero{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:22px;align-items:end}
.signed{font:12px var(--mono);color:var(--muted);margin-top:16px}
/* screenshot frames */
.shot{margin:0;min-width:0}.shot .imgwrap{position:relative;display:block;border:1px solid var(--line2);border-radius:0 0 var(--r-sm) var(--r-sm);overflow:hidden;background:#fff;box-shadow:0 2px 10px rgba(16,24,40,.06)}
.shot.browser .bbar,.shot.render .bbar{display:flex;align-items:center;gap:5px;height:26px;padding:0 10px;border:1px solid var(--line2);border-bottom:0;border-radius:var(--r-sm) var(--r-sm) 0 0;background:#F3F3F0}
.bbar i{width:7px;height:7px;border-radius:50%;background:#D5D4CF}.bbar .url{margin-left:8px;font:11px var(--mono);color:var(--muted);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;background:#fff;border-radius:4px;padding:2px 8px;flex:1}
.bbar .ns{color:var(--red);font-weight:500;margin-right:8px}
.shot.phone .imgwrap{border-radius:26px;border:8px solid #1d1f24;max-width:240px;margin:0 auto;box-shadow:0 6px 18px rgba(16,24,40,.12)}
.shot.phone .imgwrap img{max-height:520px;width:100%;object-fit:cover;object-position:top}
.phone-big .imgwrap{max-width:300px!important}.phone-big .imgwrap img{max-height:none!important}
.phone-sm .imgwrap{max-width:180px!important}
.receipt{font:11px/1.5 var(--mono);color:var(--muted);margin-top:8px}.receipt .tm{opacity:.8}
.co{position:absolute;border:2px solid var(--alert);border-radius:4px;box-shadow:0 0 0 2000px rgba(0,0,0,.0)}
.co b{position:absolute;left:-12px;top:-12px;width:22px;height:22px;border-radius:50%;background:var(--alert);color:#fff;font:600 12px/22px var(--sans);text-align:center}
.co em{position:absolute;left:14px;top:-12px;background:var(--alert);color:#fff;font:500 11px/1 var(--sans);font-style:normal;padding:5px 7px;border-radius:4px;white-space:nowrap}
.fold{position:absolute;left:0;right:0;border-top:2px dashed var(--alert)}.fold em{position:absolute;right:6px;top:2px;font:500 10px var(--mono);color:var(--alert);font-style:normal;background:#fff;padding:1px 4px}
.mapattr{position:absolute;right:4px;bottom:3px;font:10px var(--sans);color:#333;background:rgba(255,255,255,.8);padding:1px 5px;border-radius:3px}
/* biz card */
.mapcard{position:relative;margin:0}.mapimg{position:relative;height:360px;border-radius:12px;overflow:hidden;border:1px solid var(--line)}
.mapimg img{width:100%;height:100%;object-fit:cover;object-position:50% 66%}
.bizcard{position:relative;margin:-110px 24px 0;background:#fff;border-radius:10px;box-shadow:0 12px 28px -6px rgba(16,24,40,.18);display:grid;grid-template-columns:240px 1fr;overflow:hidden;border:1px solid var(--line)}
.bc-photo{width:100%;height:100%;object-fit:cover}.bc-in{padding:18px 22px}.bc-head{display:flex;gap:14px;align-items:center}.bc-head>div{flex:1}.bc-logo{height:30px;width:auto}
.bc-head h3{font-size:18px}.bc-rows{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:6px;font-size:14px}.bc-rows li>span:first-child{display:inline-block;width:72px;font:12px var(--mono);color:var(--muted)}.bc-rows em{font:11px var(--mono);color:var(--muted);font-style:normal}
.mapcard>.receipt{margin-top:10px}
/* card pattern */
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--shadow);padding:0 0 26px}
.chead{display:flex;align-items:center;gap:10px;padding:18px 26px 0}.chead h2{font-size:19px}.chead .sp{flex:1}
.vsrc{font:12px var(--mono);color:var(--muted);text-decoration:none}.vsrc:hover{color:var(--ink)}.ncnote{font:11px var(--mono);color:var(--muted)}
.cdesc{padding:4px 26px 16px;color:var(--muted);font-size:14px;border-bottom:1px solid var(--line);margin:0}
.cbody{padding:22px 26px 0}
.sub{font-size:15px;margin:28px 0 12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:22px;align-items:start}
.narrow{max-width:380px}
/* score */
.scorewrap{display:grid;grid-template-columns:220px 1fr;gap:28px;align-items:center}
.ringbox{text-align:center}.ringbox p{color:var(--muted);margin-top:8px}
.ring .rt{fill:none;stroke:#EEEDE8;stroke-width:12}.ring .rf{fill:none;stroke-width:12;stroke-linecap:round}
.r-red{stroke:var(--red)}.r-amber{stroke:var(--amber)}.r-green{stroke:var(--green)}
.ring .rn{font:500 38px var(--mono);fill:var(--ink);text-anchor:middle}.ring .rl{font:12px var(--mono);fill:var(--muted);text-anchor:middle}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.tile{border:1px solid var(--line);border-radius:var(--r);padding:12px;text-decoration:none}.tile:hover{border-color:var(--line2)}
.bar{position:relative;height:22px;background:#F1F0EC;border-radius:6px;overflow:hidden}.bar.big{height:28px}
.bar .fill{height:100%;border-radius:6px}.bar span{position:absolute;left:8px;top:50%;transform:translateY(-50%);font-size:12px;color:var(--ink);font-weight:500}
.f-red{background:color-mix(in srgb,var(--red) 85%,#fff)}.f-amber{background:color-mix(in srgb,var(--amber) 80%,#fff)}.f-green{background:var(--green)}
.tname{font-size:13px;color:var(--ink);font-weight:500;margin-top:8px}.tnc{font-size:10.5px;color:var(--muted)}
/* findings */
.findings{list-style:none;padding:0;margin:0;display:grid;gap:18px}
.finding{display:grid;grid-template-columns:34px 1fr 300px;gap:16px;align-items:start;padding-bottom:18px;border-bottom:1px solid var(--line)}
.fnum{width:28px;height:28px;border-radius:50%;background:var(--alert);color:#fff;display:grid;place-items:center;font:600 13px var(--sans)}
.ftxt h3{font-size:16px}.why{color:var(--muted);font-size:14px}
.fimg{position:relative;height:170px;border:1px solid var(--line2);border-radius:var(--r-sm);overflow:hidden}.fimg img{width:100%;height:100%;object-fit:cover;object-position:top}
.gridmini .gpin{width:16px;height:16px;font-size:0}.gridmini .youpin img{width:14px;height:14px}
.working{margin-top:16px;padding:12px 14px;background:var(--green-bg);border-radius:var(--r);color:#05603A;font-size:14px}
/* maps grid */
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tab{border:1px solid var(--line2);background:#fff;border-radius:999px;padding:6px 12px;font:500 13px var(--sans);cursor:pointer}.tab.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.gpane{display:none}.gpane.on{display:block}
.gmap{position:relative;border:1px solid var(--line2);border-radius:var(--r-sm);overflow:hidden;aspect-ratio:660/600;max-width:720px}
.gmap>img,.gridmini>img{width:100%;height:100%;object-fit:cover}
.gpin{position:absolute;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;border:2px solid #fff;color:#fff;font:600 10px/1 var(--mono);display:grid;place-items:center;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.35);padding:0}
.g-red{background:var(--red)}.g-amber{background:var(--amber)}.g-orange{background:var(--orange)}.g-green{background:var(--green)}.gpin.sel{outline:3px solid var(--ink);outline-offset:1px}
.youpin{position:absolute;transform:translate(-50%,-115%);background:#fff;border:2px solid var(--brand);border-radius:50% 50% 50% 0;rotate:-45deg;width:34px;height:34px;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.3);pointer-events:none}
.youpin img{rotate:45deg;width:22px;height:22px;object-fit:contain;object-position:left}
.chip-float{position:absolute;left:10px;top:10px;background:#fff;border-radius:999px;padding:5px 10px;font-size:12px;box-shadow:var(--shadow)}
.gcap{font-size:14px;color:var(--muted);max-width:720px}
.rtwrap{margin-top:16px}.rtwrap h4{font-size:14px;margin-bottom:8px}
table{border-collapse:collapse;width:100%;font-size:13.5px}th{font:500 11px var(--mono);color:var(--muted);text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);text-transform:uppercase;letter-spacing:.04em}
td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.rchip{display:inline-block;min-width:30px;text-align:center;background:var(--gray-bg);border-radius:6px;padding:2px 6px;font-size:12px}
.you-row{background:color-mix(in srgb,var(--brand) 6%,#fff)}.youtag{font:500 11px var(--mono);background:var(--ink);color:#fff;border-radius:4px;padding:1px 6px;margin-left:4px}
.comps{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.comp{border:1px solid var(--line);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;gap:4px;font-size:14px}.comp span.mono{font-size:12px;color:var(--muted)}
.comp.you-c{border-color:color-mix(in srgb,var(--brand) 50%,#fff)}
/* checks */
.checks{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:22px}
.check{display:flex;gap:12px;border:1px solid var(--line);border-radius:var(--r);padding:16px}.check h4{font-size:15px;font-weight:500}.check p{font-size:13.5px;color:var(--muted)}.pts{font-size:11px;color:var(--muted)}
/* AI */
.tally{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.big{font-size:30px;font-weight:500;color:var(--ink);line-height:1.1}.big small{font-size:16px;color:var(--muted)}.tally .big{font-size:56px}
.stats4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:16px}.stat{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px;display:flex;flex-direction:column;gap:2px}.stat .lab{font-size:13px;color:var(--body)}
.ai-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:22px}
.ai5 .imgwrap{height:300px}.ai5 .imgwrap img{width:100%;height:100%;object-fit:cover;object-position:top left}
.rtext{padding:12px;font-size:11.5px;line-height:1.45;overflow:hidden}.rtext .rq{background:#F3F3F0;border-radius:10px;padding:6px 9px;margin-bottom:8px;font-weight:500;color:var(--ink)}.rtext li{margin-left:14px}.rtext sup{color:var(--muted)}
.cchips{display:flex;flex-wrap:wrap;gap:8px}.cchip{border:1px solid var(--line2);border-radius:999px;padding:4px 10px;font-size:13px;background:#fff}.cchip b{color:var(--muted);font-weight:400;margin-left:2px}
.pq{margin:26px 0 0;padding:6px 0 6px 18px;border-left:3px solid var(--brand);font-size:20px;color:var(--ink);line-height:1.35}.pq cite{display:block;font:12px var(--mono);color:var(--muted);margin-top:8px;font-style:normal}
.more{margin-top:20px}.more summary{cursor:pointer;font-weight:500;color:var(--ink)}.matrix td:first-child{width:40%}
.ctx-cta{margin-top:22px;display:flex;justify-content:space-between;align-items:center;gap:12px;background:#F5F4F0;border-radius:var(--r);padding:14px 16px}
/* capture */
.cap-grid{display:grid;grid-template-columns:320px 1fr;gap:24px;align-items:start}.cap-grid .checks{margin-top:0;grid-template-columns:1fr}
/* gbp */
.gbp-grid{display:grid;grid-template-columns:1fr 340px;gap:24px;align-items:start}.lead{font-size:15px;margin:0 0 14px}
.vchips,.mchips{display:grid;grid-template-columns:1fr 1fr;gap:10px}.vchip,.mchip{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:var(--r);padding:10px 12px}.vchip b,.mchip b{display:block;font-size:14px;font-weight:500;color:var(--ink)}.vchip span,.mchip span{font-size:12.5px;color:var(--muted)}
/* reviews */
.stats9{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.big.dim{font-size:15px;color:var(--muted);padding-top:8px}
.plats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}.plat{border:1px solid var(--line);border-radius:var(--r);padding:16px}.plat h4{display:flex;gap:8px;align-items:center;justify-content:space-between}
.stars5{display:grid;gap:4px;margin-top:8px}.stars5>div{display:grid;grid-template-columns:30px 1fr 20px;gap:8px;align-items:center;font-size:11px}.sb{height:6px;background:#F1F0EC;border-radius:3px}
.rq-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.rq-card{border:1px solid var(--line);border-radius:var(--r);padding:14px}.rq-card p{font-style:italic;font-size:14px}.stars{color:#F5B300;letter-spacing:2px}
/* website */
.sslcard{display:grid;grid-template-columns:1fr 200px;gap:20px;align-items:center;background:var(--red-bg);border:1px solid #FECDCA;border-radius:var(--r);padding:18px}.ssl-txt{display:flex;gap:12px}.ssl-txt h3{font-size:17px}
.speed{border:1px solid var(--line);border-radius:var(--r);padding:14px}.sp-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.dev{font-weight:500;color:var(--ink)}
.cwvbox{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px}.cwvbox h4{font-size:14px;margin-bottom:6px}.cwv{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed var(--line);font-size:13.5px}.cwv:last-child{border:0}
.health{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px;margin-bottom:10px}.health summary{display:flex;gap:16px;align-items:center;cursor:pointer;list-style:none;flex-wrap:wrap}.health summary::-webkit-details-marker{display:none}
.trip{display:flex;gap:14px;font:12px var(--mono);flex:1}.t-red{color:var(--red)}.t-amber{color:var(--amber)}.t-green{color:var(--green)}.view{font:12px var(--mono);color:var(--muted)}
.hl h5{font-size:13px;margin:14px 0 6px}.hl ul{margin:0;padding:0;list-style:none;font-size:13px}.hl li{padding:3px 0}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:8px}.d-red{background:var(--red)}.d-amber{background:var(--amber)}.d-green{background:var(--green)}
ul.cols{columns:2;column-gap:28px}
/* footprint */
.napbox,.donutbox{border:1px solid var(--line);border-radius:var(--r);padding:14px}.napbox h4{font-size:14px;margin-bottom:10px}.nap{display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:center;margin:8px 0;font-size:13.5px}
.donutbox{display:flex;gap:18px;align-items:center}.donut{width:120px;height:120px;border-radius:50%;display:grid;place-items:center;position:relative;flex:none}.donut::after{content:'';position:absolute;inset:18px;background:#fff;border-radius:50%}.donut span{position:relative;z-index:1;font-size:20px;color:var(--ink)}.donut small{font-size:12px;color:var(--muted)}
.legend{list-style:none;margin:0;padding:0;display:grid;gap:4px}.legend i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}
.diff{display:grid;grid-template-columns:1fr 1fr;margin-top:18px;border:1px solid var(--line);border-radius:var(--r);overflow:hidden}.dcol{padding:14px 16px}.dcol+.dcol{border-left:1px solid var(--line);background:#FCFCFA}.dcol h4{font:500 11px var(--mono);color:var(--muted);text-transform:uppercase;margin-bottom:6px}
.dmark{background:var(--amber-bg);color:#93370D;padding:0 3px;border-radius:3px;outline:1.5px solid #FDB022}.dmark.miss{background:var(--red-bg);color:#B42318;outline-color:#FDA29B}
.dirtools{display:flex;gap:14px;align-items:center;margin-bottom:10px;flex-wrap:wrap}#dirq{border:1px solid var(--line2);border-radius:var(--r);padding:8px 10px;font:14px var(--sans);min-width:240px}
.dirs tr.xtra{display:none}.dirs.all tr.xtra{display:table-row}.bigtag{font-size:10px;color:var(--muted);border:1px solid var(--line2);border-radius:4px;padding:0 4px;margin-left:6px}
#dirmore{margin-top:10px}
/* marketing */
.mk-grid{display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start}.small-shot .imgwrap{max-height:220px}
/* plan + book */
.steps{list-style:none;margin:0;padding:0;display:grid;gap:14px}.steps li{display:flex;gap:14px}.steps .fnum{background:var(--ink);flex:none}.steps h3{font-size:16px}
.book{display:grid;grid-template-columns:1fr 1fr;gap:26px;padding:26px}.bk-l{display:flex;gap:18px}.face{flex:none;width:76px;height:76px;border-radius:50%;background:#EDECE7;border:2px dashed var(--line2);display:grid;place-items:center;font:600 20px var(--sans);color:var(--muted)}
.book h2{font-size:21px;margin-bottom:6px}.link{color:var(--ink);font-weight:500}
.cal{border:1px solid var(--line);border-radius:var(--r);padding:14px;background:#FCFCFA}.cal-h{font-size:12px;color:var(--ink)}.cal-d{font-size:12px;color:var(--muted);margin:6px 0 10px}.slots{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.slot{border:1px solid var(--line2);border-radius:6px;padding:8px;text-align:center;font:13px var(--mono);background:#fff;color:var(--muted)}
.appendix{padding:18px 26px}.appendix summary{cursor:pointer}.appendix summary h2{display:inline;font-size:17px}.appendix h4{margin:16px 0 6px;font-size:14px}.appendix ul{font-size:13.5px}
.foot{text-align:center;color:var(--muted);font-size:13px;padding:10px 0 0}
/* ===== Variant B: neutral partner frame ===== */
.vb .byline{color:var(--muted)}
/* ===== mobile ===== */
@media (max-width:900px){
 .layout{grid-template-columns:1fr;padding:12px 12px 40px;gap:18px}aside{display:none}main{gap:18px}
 .topbar{padding:0 12px;height:54px}.byline,.tb-name{display:none}.tb-r .btn{padding:9px 11px;font-size:12.5px}.tb-name{font-size:14px}
 .chipbar{display:flex;position:sticky;top:54px;z-index:19;gap:6px;overflow-x:auto;padding:8px 12px;background:rgba(250,250,247,.95);border-bottom:1px solid var(--line);scrollbar-width:none}
 .chip{flex:none;font:500 12px var(--mono);border:1px solid var(--line2);border-radius:999px;padding:4px 10px;text-decoration:none;background:#fff}.c-red{color:#B42318}.c-amber{color:#B54708}.c-green{color:#067647}
 html{scroll-padding-top:104px}
 .cover-in{padding:20px 16px}.cover h1{font-size:23px}.cover-top{flex-direction:column-reverse}.who{flex-direction:column;align-items:flex-start;gap:10px}.cover-score{text-align:left}
 .hero{grid-template-columns:1fr}.hero-phone{display:none}
 .bizcard{grid-template-columns:1fr;margin:-90px 10px 0}.bc-photo{height:120px}.mapimg{height:240px}.bc-head{flex-wrap:wrap}
 .chead{padding:16px 16px 0;flex-wrap:wrap}.cdesc{padding:4px 16px 14px}.cbody{padding:18px 16px 0}
 .scorewrap,.two,.checks,.gbp-grid,.cap-grid,.mk-grid,.plats,.rq-grid,.diff,.book,.sslcard{grid-template-columns:1fr}
 .tiles{grid-template-columns:1fr 1fr}.stats4{grid-template-columns:1fr 1fr}.stats9{grid-template-columns:1fr 1fr}
 .finding{grid-template-columns:30px 1fr}.fimg{grid-column:2;height:150px}
 .ai-row{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:6px}.ai5{flex:0 0 78%;scroll-snap-align:start}
 .vchips,.mchips{grid-template-columns:1fr}.dcol+.dcol{border-left:0;border-top:1px solid var(--line)}ul.cols{columns:1}
 .dirs thead{display:none}.dirs tr{display:block;border:1px solid var(--line);border-radius:var(--r);margin-bottom:8px;padding:6px 10px}.dirs.all tr.xtra{display:block}
 .dirs td{display:flex;justify-content:space-between;gap:10px;border:0;padding:4px 0;text-align:right}.dirs td::before{content:attr(data-l);font:11px var(--mono);color:var(--muted);text-align:left}
 .dirs td[data-l=Status]{flex-direction:column;align-items:flex-end}
 .rtable{font-size:12.5px}.rtable th:nth-child(5),.rtable td:nth-child(5){display:none}
 .gpin{width:24px;height:24px;font-size:9px}.youpin{width:28px;height:28px}
 .tally .big{font-size:44px}.ctx-cta{flex-direction:column;align-items:flex-start}
 .bk-l{flex-direction:column}
}

.co.below em{top:auto;bottom:-26px}.co.below b{top:auto;bottom:-12px}

.gcentre{position:absolute;width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--brand);transform:translate(-50%,-50%);box-shadow:0 1px 4px rgba(0,0,0,.35);pointer-events:none}
.fimg.frender{background:#fff;border:1px solid var(--line2);position:relative;overflow:hidden}
.fimg.frender .ra{font-size:11px}
.fimg.frender .rtag{position:absolute;right:8px;bottom:6px;background:#F3F3F0;border-radius:6px;padding:2px 6px;font-size:10px;color:var(--muted)}
.fimg.frender:after{content:"";position:absolute;left:0;right:0;bottom:0;height:46px;background:linear-gradient(transparent,#fff)}
.mk-grid.one{grid-template-columns:1fr}
.sslcard.ok{grid-template-columns:1fr}
.bc-photo{object-fit:cover}
@media (max-width:900px){.bc-head .bc-logo{display:none}.bc-head .mono.small{display:block;line-height:1.4}}

` as const
