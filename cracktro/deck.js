// Talk content for the cracktro runtime (runtime.js): shared styles, band themes, skins, sound, typography and the slide
// kit. Each slide lives in its own deck/<id>.js file, loaded by index.html before this one in slide order.
// This deck tells a month of Rig's agentic workflows from `gh aw logs`; every measured number lives in DATA below and is
// recomputed by cracktro/refresh/aw-fleet.md. Keep the slide list (cracktro/slides.md) in step with every slide.
(() => {
  const TITLE = "Rig";
  const W = 1920,
    H = 1080;

  // ---------- styles ----------
  // Prefix: ct- (shared). Families come from TYPE as var(--sans), var(--display) and var(--mono); never hard-code one.
  const css = `
    .ct { --ac: #79c0ff; --ac2: #4493f8; --dim: #6e7681; color: #e6edf3; font: 400 32px/1.4 var(--sans); box-sizing: border-box;
      padding: 96px 140px 150px; display: grid; grid-template-rows: auto 1fr; gap: 40px; }
    .ct *, .ct *::before, .ct *::after { box-sizing: border-box; }
    .ct.g-title, .ct.g-intro, .ct.g-finale { --ac: #5fed83; --ac2: #0fbf3e; }
    .ct.g-harness { --ac: #ffa657; --ac2: #f0883e; }
    .ct.g-samples { --ac: #ffa657; --ac2: #f0883e; }
    .ct.g-spark { --ac: #ff9bce; --ac2: #db61a2; }
    .ct.g-selftest { --ac: #79c0ff; --ac2: #4493f8; }
    .ct.g-improve { --ac: #d2a8ff; --ac2: #ab7df8; }
    .ct.g-ops { --ac: #e3b341; --ac2: #d29922; }
    .ct.g-fleet { --ac: #56d4dd; --ac2: #39c5cf; }
    .ct-h { display: grid; gap: 16px; align-content: start; }
    .ct-h .kicker { color: #9198a1; }
    .ct h2 { margin: 0; max-width: 1640px; font: 700 76px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; }
    .ct h2 em, .ct-acc { font-style: normal; color: var(--ac); }
    .ct-lede { margin: 0; max-width: 1480px; font-size: 32px; color: #c9d1d9; }
    .ct-card { background: #151b23e0; border: 1px solid #30363d; border-radius: 22px; padding: 26px 32px; display: grid; gap: 12px; align-content: start; }
    .ct-card h3 { margin: 0; font: 700 32px/1.2 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; }
    .ct-card p { margin: 0; color: #c9d1d9; font-size: 26px; line-height: 1.4; }
    .ct-lbl { font: 500 20px/1.2 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--ac); }
    .ct code, .ct-code { font-family: var(--mono); color: var(--ac); }
    .ct-code { margin: 0; padding: 22px 26px; border-radius: 18px; background: #0d1117e8; border: 1px solid #30363d; color: #c9d1d9;
      font-size: 23px; line-height: 1.5; white-space: pre; overflow: hidden; }
    .ct-code b { color: var(--ac); font-weight: 500; }
    .ct-code i { color: #8b949e; font-style: normal; }
    .ct-note { margin: 0; font: 400 25px/1.4 var(--sans); color: #9198a1; }
    .ct-note b { color: #e6edf3; font-weight: 600; }
    .ct-num { font: 800 120px/1 var(--display); font-variation-settings: "wght" 800, "wdth" var(--wdth); color: var(--ac); font-variant-numeric: tabular-nums; }
    .ct-meas { position: absolute; left: 140px; bottom: 58px; display: flex; gap: 14px; align-items: center; font: 500 19px/1.2 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: #8b949e; }
    .ct-meas b { padding: 4px 10px; border: 1px solid var(--ac); border-radius: 8px; color: var(--ac); font-weight: 600; }
    .ct-meas.ill b { border-color: #8b949e; color: #c9d1d9; }
    .ct [data-at] { transition: opacity .45s ease, transform .45s cubic-bezier(.2,.9,.2,1), border-color .45s ease; }
    .ct [data-at]:not(.on) { opacity: .14; transform: translateY(10px); }
    .ct-flow-svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .ct-flow-svg text { fill: #e6edf3; font: 600 24px var(--sans); }
    .ct-flow-svg .sub { fill: #9198a1; font: 400 19px var(--mono); }
    .ct-flow-svg .lbl { fill: var(--ac); font: 600 19px var(--mono); letter-spacing: 1px; }
    .ct-flow-svg .fm-dot { color: var(--ac); }
    .ct-ev-row { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
    @media (prefers-reduced-motion: reduce) { .ct [data-at] { transition: none; } .ct [data-at]:not(.on) { transform: none; } }

    /* title and finale */
    .ct-title { display: grid; grid-template-rows: auto; place-content: center; justify-items: center; text-align: center; gap: 26px; padding: 0 120px 110px; overflow: hidden; }
    .ct-title h1 { position: relative; max-width: 1600px; margin: 0; font: 800 220px/1 var(--display); color: #f0f6fc; --lg: #5fed83; }
    .ct-title .kicker { position: relative; color: #8cf2a6; }
    .ct-title p { position: relative; margin: 0; max-width: 1320px; font-size: 36px; color: #c9d1d9; }
    .ct-title p em { font-style: normal; color: var(--ac); }

    /* #the-setting: a tally becomes a question, not a verdict. */
    .bh.ct-settingbh { --st-hi: #f0f6fc; --st-mid: #c9d1d9; --st-muted: #9198a1; --st-line: #3d444d; --st-ac: #5fed83; }
    .bh.ct-settingbh .l-grad .ch { background-image: none; color: var(--st-muted); -webkit-text-fill-color: var(--st-muted); }
    .bh.ct-settingbh .bh-head { top: 150px; width: 1300px; }
    .bh.ct-settingbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-settingbh .bh-sub { margin-top: 22px; color: var(--st-hi); font: 700 72px/1.08 var(--display); }
    .bh.ct-settingbh .bh-map { opacity: .5; }
    .bh.ct-settingbh .bh-mrow.on i { background: var(--st-muted); box-shadow: none; }
    .bh.ct-settingbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px var(--st-muted); }
    .ct-settingbh-figure { position: absolute; left: 140px; top: 476px; width: 1272px; margin: 0; color: var(--st-hi); }
    .ct-settingbh-rows { display: grid; grid-auto-rows: 96px; }
    .ct-settingbh-row { display: grid; grid-template-columns: 290px 620px minmax(0, 1fr); align-items: center; column-gap: 22px; border-top: 1px solid var(--st-line); }
    .ct-settingbh-name { color: var(--st-mid); font: 600 26px/1.15 var(--sans); }
    .ct-settingbh-track { position: relative; display: grid; gap: 9px; min-width: 0; }
    .ct-settingbh-rail { position: relative; height: 30px; border-radius: 4px; background: color-mix(in srgb, var(--st-line) 45%, transparent); }
    .ct-settingbh-bar { position: absolute; left: calc(var(--at, 0) / var(--of) * 100%); top: 0; bottom: 0; width: calc(var(--n) / var(--of) * 100%); border-radius: 4px; background: var(--st-muted); }
    .ct-settingbh-ok { position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--n) / var(--of) * 100%); border-radius: 4px 0 0 4px; background: var(--st-hi); }
    .ct-settingbh-row.peak .ct-settingbh-bar { background: var(--st-ac); }
    .ct-settingbh-row.peak .ct-settingbh-limit { color: var(--st-mid); }
    .ct-settingbh-limit { overflow: hidden; color: var(--st-muted); font: 500 18px/1.2 var(--mono); white-space: nowrap; text-overflow: ellipsis; }
    .ct-settingbh-val { display: flex; align-items: baseline; gap: 12px; white-space: nowrap; }
    .ct-settingbh-val strong { font: 800 44px/1 var(--display); font-variant-numeric: tabular-nums; }
    .ct-settingbh-val span { color: var(--st-mid); font: 500 21px/1.2 var(--sans); }
    .ct-settingbh-row.peak :is(.ct-settingbh-name, .ct-settingbh-val strong, .ct-settingbh-val span) { color: var(--st-ac); }
    .ct-settingbh-release { margin: 22px 0 0; color: var(--st-hi); font: 700 32px/1.2 var(--display); white-space: nowrap; }
    .ct-settingbh-release b { font-weight: 700; color: var(--st-ac); }
    .ct-settingbh-coda { margin: 12px 0 0; color: var(--st-muted); font: 500 19px/1.2 var(--mono); white-space: nowrap; }
    .ct-settingbh-coda::before { content: ""; display: inline-block; width: 0; height: 20px; margin-right: 14px; border-left: 3px dashed var(--st-muted); vertical-align: -3px; }
    .bh.ct-settingbh .bh-row { top: 482px; left: 1440px; right: 140px; bottom: auto; display: grid; grid-template-rows: repeat(4, 84px); row-gap: 12px; }
    .bh.ct-settingbh .bh-row li:nth-child(1) { grid-row: 2; }
    .bh.ct-settingbh .bh-row li:nth-child(2) { grid-row: 4; border-left-color: var(--st-ac); }
    .bh.ct-settingbh .bh-row li:nth-child(3) { grid-row: 1; }
    .bh.ct-settingbh .bh-row li { height: 84px; padding: 10px 16px; justify-content: center; border: 1px solid var(--st-line); border-left: 4px solid var(--st-muted); background: transparent; }
    .bh.ct-settingbh .bh-row li:hover { border-color: var(--st-muted); background: transparent; }
    .bh.ct-settingbh .bh-n { display: none; }
    .bh.ct-settingbh .bh-t { color: var(--st-hi); font: 500 21px/1.22 var(--sans); }
    .active.ct-settingbh .bh-row li { animation: none; }
    .ct-settingbh-source { position: absolute; left: 140px; bottom: 82px; margin: 0; display: flex; align-items: center; gap: 16px; color: var(--st-muted); font: 500 19px/1.2 var(--mono); }
    .ct-settingbh-source .cr-evidence { color: var(--st-muted); }
    .ct-settingbh-row, .ct-settingbh-release, .ct-settingbh-coda, .bh.ct-settingbh .bh-row { transition: opacity .4s ease, visibility .4s; }
    .ct-settingbh[data-rs="0"] .ct-settingbh-row:nth-child(n+2),
    .ct-settingbh[data-rs="1"] .ct-settingbh-row:nth-child(n+3),
    .ct-settingbh[data-rs="2"] .ct-settingbh-row:nth-child(n+4),
    .ct-settingbh:not([data-rs="4"]) .ct-settingbh-release,
    .ct-settingbh:not([data-rs="4"]) .ct-settingbh-coda,
    .ct-settingbh:not([data-rs="4"]) .bh-row { opacity: 0; visibility: hidden; }
    body.light .bh.ct-settingbh { --st-hi: #1f2328; --st-mid: #424a53; --st-muted: #59636e; --st-line: #afb8c1; --st-ac: #116329; }
    @media (prefers-reduced-motion: reduce) { .ct-settingbh-row, .ct-settingbh-release, .ct-settingbh-coda, .bh.ct-settingbh .bh-row { transition: none; } }

    /* band header #what-is-rig only: the runtime builds it, deck.js tags it .ct-rigbh and adds the typed-call contrast */
    .bh.ct-rigbh { --rb-ink: var(--bh); --rb-hi: #e6edf3; --rb-mute: #6e7681; --rb-line: #30363d; }
    .bh.ct-rigbh .l-grad .ch { background-image: linear-gradient(#9198a1, #9198a1); }
    .bh.ct-rigbh .bh-head { top: 160px; width: 1200px; }
    .bh.ct-rigbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-rigbh .bh-sub { margin-top: 22px; font: 700 72px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; }
    .bh.ct-rigbh .bh-map { opacity: .5; }
    .bh.ct-rigbh .bh-mrow.on i { background: var(--rb-mute); box-shadow: none; }
    .bh.ct-rigbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px var(--rb-mute); }
    .bh.ct-rigbh .bh-sub em { white-space: nowrap; font-style: normal; text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 10px; text-decoration-color: var(--rb-mute); }
    .ct-rigbh-call { position: absolute; left: 140px; top: 560px; margin: 0; display: grid; gap: 22px; font: 500 28px/1 var(--mono); }
    .ct-rigbh-call > div { display: flex; align-items: center; gap: 16px; white-space: nowrap; }
    .ct-rigbh-call .tag { width: 200px; font: 600 18px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--rb-mute); }
    .ct-rigbh-call b { font-weight: 500; padding: 12px 18px; border-radius: 10px; border: 1px solid var(--rb-line); color: #9198a1; }
    .ct-rigbh-call .arr { color: var(--rb-mute); }
    .ct-rigbh-call .note { font: 500 22px/1 var(--sans); color: var(--rb-mute); }
    .ct-rigbh-call .loose .out { border-style: dashed; color: var(--rb-mute); }
    .ct-rigbh-call .typed .tag { color: var(--rb-hi); }
    .ct-rigbh-call .typed b { color: #e6edf3; border-color: #3d444d; }
    .ct-rigbh-call .typed .out { color: var(--rb-ink); border: 2px solid var(--rb-ink); box-shadow: 0 0 24px color-mix(in srgb, var(--rb-ink) 28%, transparent); }
    .ct-rigbh-call .typed .note { color: #e6edf3; font-weight: 600; }
    .ct-rigbh-call .typed .note i { font-style: normal; margin-right: 8px; }
    .ct-rigbh-call .fail { margin-top: -8px; gap: 12px; }
    .ct-rigbh-call .fail .fork { font: 500 26px/1 var(--mono); color: var(--rb-mute); }
    .ct-rigbh-call .fail b { padding: 8px 14px; font-size: 22px; border-style: dashed; color: #9198a1; }
    .ct-rigbh-call .fail .note { font-size: 20px; }
    .ct-rigbh-label { position: absolute; left: 140px; top: 500px; margin: 0; font: 600 18px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: #9198a1; }
    .ct-rigbh-label span { padding: 6px 10px; border: 1px dashed #6e7681; border-radius: 6px; }
    .ct-rigbh-next { position: absolute; left: 140px; right: 140px; bottom: 70px; margin: 0; font: 500 21px/1.3 var(--mono); color: #9198a1; }
    .bh.ct-rigbh .bh-row { bottom: 150px; gap: 46px; }
    .bh.ct-rigbh .bh-row li { position: relative; overflow: visible; height: 128px; padding: 16px 22px; display: flex; flex-direction: column; justify-content: flex-start; gap: 8px; background: #161b22cc; border: 1px solid #484f58; border-top: 4px solid #8b949e; }
    .bh.ct-rigbh .bh-row li + li::before { content: "→"; position: absolute; left: -36px; top: 44px; font: 500 28px/1 var(--mono); color: #8b949e; }
    .bh.ct-rigbh .bh-row li:hover { border-color: #8b949e; }
    .bh.ct-rigbh .bh-n { display: block; font: 600 17px/1 var(--mono); letter-spacing: .1em; color: #9198a1; }
    .bh.ct-rigbh .bh-n .bh-k { display: none; }
    .bh.ct-rigbh .bh-t { font-size: 27px; line-height: 1.2; color: #e6edf3; font-variation-settings: "wght" 600, "wdth" var(--wdth); }
    .bh.ct-rigbh .bh-row li:hover .bh-t { color: #f0f6fc; }
    .active.ct-rigbh .ct-rigbh-call .loose { animation: rise .8s cubic-bezier(.2,.9,.2,1) both .9s; }
    .active.ct-rigbh .bh-row li { animation: none; }
    .ct-rigbh-call .loose, .ct-rigbh-call .typed, .ct-rigbh-call .fail, .bh.ct-rigbh .bh-row, .ct-rigbh-next { transition: opacity .5s ease, transform .5s cubic-bezier(.2,.9,.2,1), visibility .5s; }
    .ct-rigbh[data-rs="0"] .ct-rigbh-call .typed, .ct-rigbh[data-rs="0"] .ct-rigbh-call .fail { opacity: 0; visibility: hidden; transform: translateY(18px); }
    .ct-rigbh[data-rs="1"] .ct-rigbh-call .typed .out { animation: ct-rigbh-lock 1s ease-out both .3s; }
    .ct-rigbh[data-rs="2"] .ct-rigbh-call .loose { opacity: .45; }
    .ct-rigbh:not([data-rs="2"]) .bh-row, .ct-rigbh:not([data-rs="2"]) .ct-rigbh-next { opacity: 0; visibility: hidden; transform: translateY(18px); }
    @keyframes ct-rigbh-lock { from { box-shadow: 0 0 0 transparent; } 45% { box-shadow: 0 0 48px color-mix(in srgb, var(--rb-ink) 60%, transparent); } }
    @media (prefers-reduced-motion: reduce) { .active.ct-rigbh .ct-rigbh-call .loose, .ct-rigbh[data-rs="1"] .ct-rigbh-call .typed .out { animation: none; } .ct-rigbh-call .loose, .ct-rigbh-call .typed, .ct-rigbh-call .fail, .bh.ct-rigbh .bh-row, .ct-rigbh-next { transition: none; } }
    body.light .bh.ct-rigbh { --rb-ink: #bc4c00; --rb-hi: #1f2328; --rb-mute: #59636e; --rb-line: #d1d9e0; }
    body.light .bh.ct-rigbh .l-grad .ch { background-image: linear-gradient(#59636e, #59636e); }
    body.light .ct-rigbh-call .fail b, body.light .ct-rigbh-next, body.light .ct-rigbh-label { color: #59636e; }
    body.light .ct-rigbh-label span { border-color: #818b98; }
    body.light .bh.ct-rigbh .bh-sub { color: #1f2328; }
    body.light .ct-rigbh-call b { color: #59636e; background: #ffffffb3; }
    body.light .ct-rigbh-call .typed b, body.light .ct-rigbh-call .typed .note { color: #1f2328; border-color: #afb8c1; }
    body.light .ct-rigbh-call .typed .out { color: var(--rb-ink); border-color: var(--rb-ink); }
    body.light .bh.ct-rigbh .bh-row li { background: #ffffffcc; border-color: #afb8c1; border-top-color: #59636e; }
    body.light .bh.ct-rigbh .bh-row li + li::before, body.light .bh.ct-rigbh .bh-n { color: #59636e; }
    body.light .bh.ct-rigbh .bh-t { color: #1f2328; }
    body.light .bh.ct-rigbh .bh-row li:hover .bh-t { color: #1f2328; }
    body.light .bh.ct-rigbh .bh-row li:hover { border-color: #818b98; }
    /* band header #rig-samples only: the runtime builds it, deck.js tags it .ct-smpbh and adds the guaranteed/requested ledger */
    .bh.ct-smpbh { --sp-ink: var(--bh); --sp-hi: #f0f6fc; --sp-mid: #c9d1d9; --sp-mute: #9198a1; --sp-line: #3d444d; }
    .bh.ct-smpbh .l-grad .ch { background-image: none; color: var(--sp-mute); -webkit-text-fill-color: var(--sp-mute); }
    .bh.ct-smpbh .bh-head { top: 140px; width: 1300px; }
    .bh.ct-smpbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-smpbh .bh-sub { margin-top: 20px; color: var(--sp-hi); font: 700 64px/1.08 var(--display); }
    .bh.ct-smpbh .bh-map { opacity: .5; }
    .bh.ct-smpbh .bh-mrow.on i { background: var(--sp-mute); box-shadow: none; }
    .bh.ct-smpbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px var(--sp-mute); }
    .ct-smpbh-ledger { position: absolute; left: 140px; top: 460px; width: 1640px; margin: 0; display: grid; grid-template-columns: 236px 648px 1fr; column-gap: 24px; row-gap: 14px; align-items: stretch; }
    .ct-smpbh-ledger > b { color: var(--sp-mute); font: 600 19px/1 var(--mono); letter-spacing: .1em; text-transform: uppercase; padding-bottom: 4px; border-bottom: 1px solid var(--sp-line); }
    .ct-smpbh-step { display: flex; flex-direction: column; justify-content: center; gap: 6px; }
    .ct-smpbh-step strong { color: var(--sp-hi); font: 600 28px/1.15 var(--sans); }
    .ct-smpbh-step span { color: var(--sp-mute); font: 500 18px/1.2 var(--mono); }
    .ct-smpbh-cell { display: flex; align-items: center; gap: 16px; min-height: 84px; padding: 0 20px; border-radius: 10px; white-space: nowrap; }
    .ct-smpbh-cell code { font: 500 20px/1 var(--mono); }
    .ct-smpbh-cell span { font: 500 25px/1.2 var(--sans); }
    .ct-smpbh-cell.ok { border: 2px solid var(--sp-mid); color: var(--sp-hi); }
    .ct-smpbh-cell.ok span::before { content: "✓ "; }
    .ct-smpbh-cell.ask { border: 2px dashed var(--sp-line); color: var(--sp-mute); }
    .ct-smpbh-cell.ask code { color: var(--sp-mid); }
    .ct-smpbh-ledger :is(.ct-smpbh-step, .ct-smpbh-cell) { transition: opacity .45s ease, transform .45s cubic-bezier(.2,.9,.2,1), visibility .45s, border-color .45s, color .45s, box-shadow .45s; }
    .ct-smpbh-ledger [data-at] { opacity: 0; visibility: hidden; transform: translateY(14px); }
    .ct-smpbh[data-rs="0"] .ct-smpbh-ledger [data-at="0"],
    .ct-smpbh[data-rs="1"] .ct-smpbh-ledger :is([data-at="0"], [data-at="1"]),
    .ct-smpbh[data-rs="2"] .ct-smpbh-ledger :is([data-at="0"], [data-at="1"], [data-at="2"]),
    .ct-smpbh:is([data-rs="3"], [data-rs="4"]) .ct-smpbh-ledger [data-at] { opacity: 1; visibility: visible; transform: none; }
    .ct-smpbh[data-rs="3"] .ct-smpbh-cell.peak { border-color: var(--sp-ink); color: var(--sp-ink); box-shadow: 0 0 28px color-mix(in srgb, var(--sp-ink) 30%, transparent); }
    .ct-smpbh[data-rs="3"] .ct-smpbh-cell.peak span { color: var(--sp-hi); font-weight: 600; }
    .ct-smpbh-twist { grid-column: 2 / 4; margin: 2px 0 0; color: var(--sp-mid); font: 500 24px/1.2 var(--sans); transition: opacity .45s ease, visibility .45s; }
    .ct-smpbh:not([data-rs="3"]) .ct-smpbh-twist { opacity: 0; visibility: hidden; }
    .ct-smpbh-source { position: absolute; left: 140px; bottom: 70px; margin: 0; display: flex; align-items: center; gap: 14px; color: var(--sp-mute); font: 500 19px/1.2 var(--mono); }
    .ct-smpbh-source .cr-evidence { color: var(--sp-mute); }
    .bh.ct-smpbh .bh-row { bottom: 118px; gap: 20px; transition: opacity .45s ease, visibility .45s; }
    .bh.ct-smpbh .bh-row li { height: 76px; padding: 12px 20px; justify-content: center; border: 1px solid var(--sp-line); background: transparent; }
    .bh.ct-smpbh .bh-row li:hover { border-color: var(--sp-mute); background: transparent; }
    .bh.ct-smpbh .bh-n { display: none; }
    .bh.ct-smpbh .bh-t { color: var(--sp-mid); font: 500 24px/1.2 var(--sans); }
    .bh.ct-smpbh .bh-row li:hover .bh-t { color: var(--sp-hi); }
    .active.ct-smpbh .bh-row li { animation: none; }
    .ct-smpbh:not([data-rs="4"]) .bh-row { opacity: 0; visibility: hidden; }
    .ct-smpbh[data-rs="4"] .ct-smpbh-ledger { opacity: .6; }
    .ct-smpbh-ledger { transition: opacity .45s ease; }
    @media (prefers-reduced-motion: reduce) { .ct-smpbh-ledger, .ct-smpbh-ledger :is(.ct-smpbh-step, .ct-smpbh-cell), .ct-smpbh-twist, .bh.ct-smpbh .bh-row { transition: none; } }
    body.light .bh.ct-smpbh { --sp-ink: #bc4c00; --sp-hi: #1f2328; --sp-mid: #424a53; --sp-mute: #59636e; --sp-line: #afb8c1; }
    body.light .ct-smpbh-cell { background: #ffffffb3; }
    /* band header #rig-improves-itself only: the runtime builds it, deck.js tags it .ct-impbh and adds the limit staircase */
    .bh.ct-impbh { --ib-ink: var(--bh); --ib-hi: #e6edf3; --ib-mid: #9198a1; --ib-mute: #8b949e; --ib-line: #3d444d; }
    .bh.ct-impbh .l-grad .ch { background-image: linear-gradient(#9198a1, #9198a1); }
    .bh.ct-impbh .bh-head { top: 150px; width: 1300px; }
    .bh.ct-impbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-impbh .bh-sub { margin-top: 22px; font: 700 68px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; }
    .bh.ct-impbh .bh-sub em { white-space: nowrap; font-style: normal; text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 10px; text-decoration-color: var(--ib-ink); }
    .bh.ct-impbh .bh-map { opacity: .5; }
    .bh.ct-impbh .bh-mrow.on i { background: #6e7681; box-shadow: none; }
    .bh.ct-impbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px #6e7681; }
    .ct-impbh-map { position: absolute; left: 140px; top: 496px; width: 1640px; height: 310px; margin: 0; }
    .ct-impbh-map .ax { position: absolute; top: 0; font: 600 18px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--ib-mute); transform: translateX(-50%); white-space: nowrap; }
    .ct-impbh-map .col { position: absolute; top: 32px; height: 236px; width: 0; border-left: 1px dashed var(--ib-line); }
    .ct-impbh-map .row { position: absolute; left: 0; right: 0; height: 52px; display: flex; align-items: center; }
    .ct-impbh-map .who { width: 300px; font: 600 24px/1 var(--sans); color: var(--ib-mid); white-space: nowrap; }
    .ct-impbh-map .trk { position: absolute; left: 300px; top: 25px; height: 2px; width: var(--to); background: #6e7681; transform-origin: left; }
    .ct-impbh-map .end { position: absolute; left: calc(300px + var(--to)); top: 50%; width: 12px; height: 12px; border-radius: 50%; background: #6e7681; transform: translate(-6px, -50%); }
    .ct-impbh-map .lim { position: absolute; left: calc(300px + var(--at)); top: 50%; width: 26px; height: 26px; border-radius: 50%; box-sizing: border-box; border: 3px solid var(--ib-ink); background: color-mix(in srgb, var(--ib-ink) 28%, transparent); box-shadow: 0 0 20px color-mix(in srgb, var(--ib-ink) 50%, transparent); transform: translate(-13px, -50%); }
    .ct-impbh-map .note { position: absolute; left: 1110px; top: 50%; transform: translateY(-50%); font: 500 24px/1 var(--sans); white-space: nowrap; }
    .ct-impbh-map .note.reach { color: var(--ib-mute); }
    .ct-impbh-map .note.limit { color: var(--ib-hi); }
    .ct-impbh-map .ax.lt { left: 1110px; transform: none; transition: opacity .35s ease; }
    .ct-impbh:is([data-rs="0"], [data-rs="1"]) .ct-impbh-map .ax.lt { opacity: 0; }
    .ct-impbh-map .row.cost .lim { left: 1110px; transform: translate(0, -50%); }
    .ct-impbh:is([data-rs="0"], [data-rs="1"]) .ct-impbh-map .row.cost .lim { transform: translate(0, -50%) scale(.3); }
    .ct-impbh-map .row.cost .note.limit { padding-left: 40px; }
    .ct-impbh-map .key { position: absolute; left: 0; top: 284px; font: 500 19px/1 var(--mono); color: var(--ib-mute); white-space: nowrap; }
    .ct-impbh-next { position: absolute; left: 140px; bottom: 74px; margin: 0; font: 500 26px/1.2 var(--sans); color: var(--ib-mid); }
    .bh.ct-impbh .bh-row { bottom: 140px; gap: 18px; }
    .bh.ct-impbh .bh-row li { height: 84px; padding: 14px 22px; justify-content: center; background: transparent; border: 1px solid var(--ib-line); }
    .bh.ct-impbh .bh-row li:hover { border-color: #8b949e; }
    .bh.ct-impbh .bh-n { display: none; }
    .bh.ct-impbh .bh-t { font-size: 22px; padding-bottom: .2em; margin-bottom: -.2em; color: var(--ib-mid); font-variation-settings: "wght" 500, "wdth" var(--wdth); }
    .bh.ct-impbh .bh-row li:hover .bh-t { color: #f0f6fc; }
    .active.ct-impbh .bh-row li { animation: none; }
    .ct-impbh-map .trk { transition: transform .7s cubic-bezier(.2,.9,.2,1) calc(var(--i) * 120ms); }
    .ct-impbh-map .end, .ct-impbh-map .note.reach { transition: opacity .35s ease calc(var(--i) * 120ms + .4s); }
    .ct-impbh-map .lim, .ct-impbh-map .note.limit { transition: opacity .35s ease calc(var(--i) * 160ms), transform .45s cubic-bezier(.2,.9,.2,1) calc(var(--i) * 160ms); }
    .ct-impbh-map, .bh.ct-impbh .bh-row, .ct-impbh-next { transition: opacity .5s ease, transform .5s cubic-bezier(.2,.9,.2,1), visibility .5s; }
    .ct-impbh[data-rs="0"] .ct-impbh-map .trk { transform: scaleX(0); }
    .ct-impbh[data-rs="0"] .ct-impbh-map .end, .ct-impbh[data-rs="0"] .ct-impbh-map .note.reach { opacity: 0; }
    .ct-impbh:is([data-rs="0"], [data-rs="1"]) .ct-impbh-map .lim { opacity: 0; transform: translate(-13px, -50%) scale(.3); }
    .ct-impbh:is([data-rs="0"], [data-rs="1"]) .ct-impbh-map .note.limit { opacity: 0; }
    .ct-impbh:is([data-rs="2"], [data-rs="3"]) .ct-impbh-map .note.reach { display: none; }
    .ct-impbh:not(:is([data-rs="2"], [data-rs="3"])) .ct-impbh-map .note.limit { display: none; }
    .ct-impbh[data-rs="3"] .ct-impbh-map { opacity: .8; }
    .ct-impbh[data-rs="3"] .ct-impbh-map .who { color: #c9d1d9; }
    body.light .ct-impbh[data-rs="3"] .ct-impbh-map .who { color: #424a53; }
    .ct-impbh:not([data-rs="3"]) .bh-row, .ct-impbh:not([data-rs="3"]) .ct-impbh-next { opacity: 0; visibility: hidden; transform: translateY(18px); }
    @media (prefers-reduced-motion: reduce) { .ct-impbh-map .trk, .ct-impbh-map .end, .ct-impbh-map .lim, .ct-impbh-map .note, .ct-impbh-map, .bh.ct-impbh .bh-row, .ct-impbh-next { transition: none; } }
    body.light .bh.ct-impbh { --ib-ink: #8250df; --ib-hi: #1f2328; --ib-mid: #59636e; --ib-mute: #59636e; --ib-line: #d1d9e0; }
    body.light .bh.ct-impbh .l-grad .ch { background-image: linear-gradient(#59636e, #59636e); }
    body.light .bh.ct-impbh .bh-sub { color: #1f2328; }
    body.light .ct-impbh-map .trk, body.light .ct-impbh-map .end { background: #afb8c1; }
    body.light .bh.ct-impbh .bh-row li { background: transparent; border-color: var(--ib-line); }
    body.light .bh.ct-impbh .bh-row li:hover .bh-t { color: #1f2328; }
    body.light .bh.ct-impbh .bh-row li:hover { border-color: #818b98; }
    /* band header #rig-keeps-itself-running only: the runtime builds it, deck.js tags it .ct-opsbh and adds the setup matrix */
    .bh.ct-opsbh { --ob-ink: var(--bh); --ob-hi: #e6edf3; --ob-mid: #9198a1; --ob-mute: #8b949e; --ob-line: #3d444d; }
    .bh.ct-opsbh .l-grad .ch { background-image: linear-gradient(#9198a1, #9198a1); }
    .bh.ct-opsbh .bh-head { top: 150px; width: 1300px; }
    .bh.ct-opsbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-opsbh .bh-sub { margin-top: 22px; font: 700 68px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: #f0f6fc; }
    .bh.ct-opsbh .bh-sub em { font-style: normal; text-decoration: underline; text-decoration-thickness: 4px; text-underline-offset: 10px; text-decoration-color: var(--ob-line); transition: text-decoration-color .5s ease; }
    .ct-opsbh:is([data-rs="2"], [data-rs="3"]) .bh-sub em { text-decoration-color: var(--ob-ink); }
    .bh.ct-opsbh .bh-map { opacity: .5; }
    .bh.ct-opsbh .bh-mrow.on i { background: #6e7681; box-shadow: none; }
    .bh.ct-opsbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px #6e7681; }
    .ct-opsbh-map { position: absolute; left: 140px; top: 496px; width: 1640px; height: 310px; margin: 0; display: grid; grid-template-columns: 250px 390px 420px 580px; grid-auto-rows: 52px; align-items: center; row-gap: 4px; }
    .ct-opsbh-map .ax { align-self: start; font: 600 18px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--ob-mute); white-space: nowrap; }
    .ct-opsbh-map .who { font: 600 24px/1 var(--sans); color: var(--ob-mid); white-space: nowrap; }
    .ct-opsbh-map .did, .ct-opsbh-map .got, .ct-opsbh-map .set { font: 500 24px/1 var(--sans); white-space: nowrap; }
    .ct-opsbh-map .did { color: var(--ob-mid); }
    .ct-opsbh-map .got { color: var(--ob-hi); }
    .ct-opsbh-map .set { color: var(--ob-mid); }
    .ct-opsbh-map .set b { font-weight: 700; color: var(--ob-ink); }
    .ct-opsbh-map .set b::before { content: ""; display: inline-block; width: 12px; height: 12px; margin-right: 12px; border-radius: 50%; vertical-align: 3px; background: var(--ob-ink); box-shadow: 0 0 16px color-mix(in srgb, var(--ob-ink) 60%, transparent); }
    .ct-opsbh-map .key { grid-column: 1 / -1; align-self: end; font: 500 19px/1 var(--mono); color: var(--ob-mute); white-space: nowrap; }
    .bh.ct-opsbh .bh-row { bottom: 140px; gap: 18px; }
    .bh.ct-opsbh .bh-row li { height: 84px; padding: 14px 22px; justify-content: center; background: transparent; border: 1px solid var(--ob-line); }
    .bh.ct-opsbh .bh-row li:hover { border-color: #8b949e; }
    .bh.ct-opsbh .bh-n { display: none; }
    .bh.ct-opsbh .bh-t { font-size: 22px; padding-bottom: .2em; margin-bottom: -.2em; color: var(--ob-mid); font-variation-settings: "wght" 500, "wdth" var(--wdth); }
    .bh.ct-opsbh .bh-row li:hover .bh-t { color: #f0f6fc; }
    .active.ct-opsbh .bh-row li { animation: none; }
    .ct-opsbh-map .got, .ct-opsbh-map .set, .ct-opsbh-map .ax.c3, .ct-opsbh-map .ax.c4 { transition: opacity .4s ease calc(var(--i, 0) * 120ms), transform .45s cubic-bezier(.2,.9,.2,1) calc(var(--i, 0) * 120ms); }
    .ct-opsbh-map, .bh.ct-opsbh .bh-row { transition: opacity .5s ease, transform .5s cubic-bezier(.2,.9,.2,1), visibility .5s; }
    .ct-opsbh[data-rs="0"] .ct-opsbh-map :is(.got, .ax.c3) { opacity: 0; transform: translateX(-14px); }
    .ct-opsbh:is([data-rs="0"], [data-rs="1"]) .ct-opsbh-map :is(.set, .ax.c4) { opacity: 0; transform: translateX(-14px); }
    .ct-opsbh[data-rs="3"] .ct-opsbh-map { opacity: .8; }
    .ct-opsbh[data-rs="3"] .ct-opsbh-map .who { color: #c9d1d9; }
    .ct-opsbh[data-rs="3"] .ct-opsbh-map :is(.did, .ax:nth-child(2)) { opacity: .55; }
    .ct-opsbh-map .did, .ct-opsbh-map .ax:nth-child(2) { transition: opacity .4s ease; }
    body.light .ct-opsbh[data-rs="3"] .ct-opsbh-map .who { color: #424a53; }
    .ct-opsbh:not([data-rs="3"]) .bh-row { opacity: 0; visibility: hidden; transform: translateY(18px); }
    @media (prefers-reduced-motion: reduce) { .ct-opsbh-map .did, .ct-opsbh-map .got, .ct-opsbh-map .set, .ct-opsbh-map .ax, .ct-opsbh-map, .bh.ct-opsbh .bh-row { transition: none; } }
    body.light .bh.ct-opsbh { --ob-ink: #9a6700; --ob-hi: #1f2328; --ob-mid: #59636e; --ob-mute: #59636e; --ob-line: #d1d9e0; }
    body.light .bh.ct-opsbh .l-grad .ch { background-image: linear-gradient(#59636e, #59636e); }
    body.light .bh.ct-opsbh .bh-sub { color: #1f2328; }
    body.light .bh.ct-opsbh .bh-row li { background: transparent; border-color: var(--ob-line); }
    body.light .bh.ct-opsbh .bh-row li:hover .bh-t { color: #1f2328; }
    body.light .bh.ct-opsbh .bh-row li:hover { border-color: #818b98; }

    /* #rig-tests-itself: qualitative rungs, not a funnel or a scale. */
    .bh.ct-testbh { --tb-ink: var(--bh); --tb-hi: #f0f6fc; --tb-mid: #aab4bf; --tb-line: #626d7b; --tb-rise: 110px; }
    body.light .bh.ct-testbh { --tb-ink: #0969da; --tb-hi: #1f2328; --tb-mid: #59636e; --tb-line: #818b98; }
    .bh.ct-testbh .l-grad .ch { background-image: linear-gradient(var(--tb-mid), var(--tb-mid)); }
    .bh.ct-testbh .bh-head { top: 150px; width: 1280px; }
    .bh.ct-testbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-testbh .bh-sub { margin-top: 22px; font: 700 68px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: var(--tb-hi); }
    .bh.ct-testbh .bh-map { opacity: .6; }
    .bh.ct-testbh .bh-mrow.on i { background: var(--tb-mid); box-shadow: none; }
    .bh.ct-testbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px var(--tb-mid); }
    .ct-testbh-key { margin: 22px 0 0; font: 500 21px/1.3 var(--mono); color: var(--tb-mid); }
    .bh.ct-testbh { --tb-rise: 84px; }
    .ct-testbh-ladder { position: absolute; left: 140px; right: 140px; top: 486px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; }
    .ct-testbh-rung { --tb-stroke: var(--tb-line); position: relative; grid-row: 1; grid-column: calc(var(--tb-level) + 1); margin-top: calc((2 - var(--tb-level)) * var(--tb-rise)); padding: 12px 24px 0; color: var(--tb-mid); border-top: 4px solid var(--tb-stroke); }
    .ct-testbh-rung:not(:first-child)::before { content: ""; position: absolute; left: -4px; top: -4px; width: 4px; height: calc(var(--tb-rise) + 4px); background: var(--tb-stroke); }
    .ct-testbh-rung.on { color: var(--tb-hi); }
    .ct-testbh-rung.peak { --tb-stroke: var(--tb-ink); }
    .ct-testbh-rung.peak h3 { color: var(--tb-ink); }
    .ct-testbh-rung h3 { margin: 0 0 6px; font: 700 40px/1.1 var(--display); }
    .ct-testbh-rung p { margin: 0; font: 500 25px/1.3 var(--sans); }
    .ct-testbh-measure { margin-top: 10px; }
    .ct-testbh-measure b { font: 600 23px/1.3 var(--mono); color: var(--tb-hi); }
    .ct-testbh-rung.peak .ct-testbh-measure b { color: var(--tb-ink); }
    .ct-testbh-units { display: grid; grid-template-columns: repeat(var(--tb-n), 1fr); gap: 5px; width: 360px; margin-top: 8px; }
    .ct-testbh-units i { height: 12px; background: var(--tb-line); }
    .ct-testbh-units i.marked { background: var(--tb-hi); }
    .ct-testbh-rung.peak .ct-testbh-units i.marked { background: var(--tb-ink); }
    .ct-testbh-rung .ct-testbh-source { margin-top: 8px; font: 500 18px/1.3 var(--mono); color: var(--tb-mid); }
    .ct-testbh-source button { margin-left: 8px; vertical-align: middle; color: var(--tb-mid); }
    .ct-testbh-chips { display: grid; gap: 8px; margin: 12px 0 0; padding: 0; list-style: none; }
    .ct-testbh-chips li { cursor: pointer; display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 12px; padding: 8px 14px; border: 1px solid var(--tb-line); border-radius: 10px; }
    .ct-testbh-chips li:hover { border-color: var(--tb-ink); }
    .ct-testbh-chips .bh-n { font: 600 16px/1 var(--mono); color: var(--tb-mid); }
    .ct-testbh-chips .bh-k { display: none; }
    .ct-testbh-chips .bh-t { font: 500 20px/1.2 var(--sans); color: var(--tb-hi); }
    .bh.ct-testbh .bh-row { display: none; }
    .ct-testbh-limit { position: absolute; left: 140px; bottom: 70px; margin: 0; border-left: 4px solid var(--tb-line); padding-left: 20px; font: 600 28px/1.2 var(--sans); color: var(--tb-hi); }

    /* #the-fleet compares kinds of evidence, not stages of one measured funnel. */
    .bh.ct-fleetbh { --fb-ink: #56d4dd; --fb-hi: #f0f6fc; --fb-mid: #aab4bf; --fb-line: #626d7b; }
    body.light .bh.ct-fleetbh { --fb-ink: #0e727b; --fb-hi: #1f2328; --fb-mid: #59636e; --fb-line: #818b98; }
    .bh.ct-fleetbh .l-grad .ch, body.light .bh.ct-fleetbh .l-grad .ch { background-image: linear-gradient(var(--fb-mid), var(--fb-mid)); }
    .bh.ct-fleetbh .bh-head { top: 150px; width: 1300px; }
    .bh.ct-fleetbh .bh-head h2 { margin-top: 18px; font-size: 52px; }
    .bh.ct-fleetbh .bh-sub { margin-top: 22px; font: 700 68px/1.06 var(--display); font-variation-settings: "wght" 700, "wdth" var(--wdth); color: var(--fb-hi); }
    .bh.ct-fleetbh .bh-map { opacity: .5; }
    .bh.ct-fleetbh .bh-mrow.on i { background: var(--fb-mid); box-shadow: none; }
    .bh.ct-fleetbh .bh-mrow.on i.hd { background: transparent; box-shadow: inset 0 0 0 2px var(--fb-mid); }
    .ct-fleetbh-receipts { position: absolute; left: 140px; right: 140px; top: 455px; display: grid; grid-template-columns: 490px 1fr; gap: 120px; color: var(--fb-mid); }
    .ct-fleetbh-receipt { position: relative; margin: 0; border-top: 2px solid var(--fb-line); padding: 22px 0; }
    .ct-fleetbh-receipt h3 { margin: 0 0 26px; font: 600 21px/1.2 var(--mono); letter-spacing: .1em; text-transform: uppercase; }
    .ct-fleetbh-stamp { display: inline-block; margin: 24px 0 16px; padding: 16px 24px; border: 3px double var(--fb-line); font: 700 60px/1.1 var(--display); color: var(--fb-hi); }
    .ct-fleetbh-receipt p { margin: 10px 0; font: 500 26px/1.3 var(--sans); }
    .ct-fleetbh-question { display: grid; grid-template-columns: 390px 1fr; align-items: baseline; margin: 0 0 20px; }
    .ct-fleetbh-question b { font: 600 33px/1.2 var(--display); color: var(--fb-hi); }
    .ct-fleetbh-question span { font: 500 24px/1.3 var(--sans); }
    .ct-fleetbh-yield { border-top: 1px solid var(--fb-line); margin-top: 26px; padding-top: 18px; }
    .ct-fleetbh-yield strong { font: 750 72px/1.1 var(--display); font-variant-numeric: tabular-nums; color: var(--fb-ink); }
    .ct-fleetbh-yield strong span { font-size: 32px; font-weight: 500; }
    .ct-fleetbh-share { height: 12px; margin: 14px 0; background: var(--fb-line); }
    .ct-fleetbh-share span { display: block; height: 100%; background: var(--fb-ink); }
    .ct-fleetbh-yield p { font: 500 19px/1.4 var(--mono); }
    .ct-fleetbh-yield .cr-evb { margin-left: 12px; color: var(--fb-mid); vertical-align: middle; }
    .ct-fleetbh-limit { position: absolute; left: 140px; bottom: 76px; margin: 0; font: 500 20px/1.3 var(--mono); color: var(--fb-mid); }
    .bh.ct-fleetbh .bh-row { top: 475px; bottom: auto; display: grid; grid-template-columns: 1fr; gap: 18px; }
    .bh.ct-fleetbh .bh-row li { height: 104px; padding: 18px 26px; justify-content: center; border: 1px solid var(--fb-line); background: transparent; }
    .bh.ct-fleetbh .bh-row li:hover { border-color: var(--fb-hi); }
    .bh.ct-fleetbh .bh-n { display: none; }
    .bh.ct-fleetbh .bh-t { font-size: 30px !important; color: var(--fb-mid); line-height: 1.2; font-variation-settings: "wght" 500, "wdth" var(--wdth); }
    .bh.ct-fleetbh .bh-row li:hover .bh-t { color: var(--fb-hi); }
    .active.ct-fleetbh .bh-row li { animation: none; }
    .active.ct-fleetbh :is(.ct-fleetbh-question, .ct-fleetbh-yield):not([hidden]) { animation: ct-fleetbh-in .35s ease-out both; }
    .ct-fleetbh[data-rs="2"] .ct-fleetbh-question { opacity: .6; }
    .bh.ct-fleetbh [hidden] { display: none; }
    @keyframes ct-fleetbh-in { from { opacity: 0; transform: translateY(10px); } }
    @media (prefers-reduced-motion: reduce) { .active.ct-fleetbh :is(.ct-fleetbh-question, .ct-fleetbh-yield):not([hidden]) { animation: none; } }
  `;

  // ---------- measured data (gh aw logs) ----------
  // Recomputed by cracktro/refresh/aw-fleet.md from `node cracktro/refresh/aw-fleet.mjs`; never edit a value by hand.
  const DATA = {
    window: ["2026-11-08", "2026-12-07"],
    snapshot: "2026-12-08",
    totals: { runs: 506, success: 209, hours: 55.8, tokens: 40473487, minutes: 3608, turns: 979, apiCalls: 8226, defined: 16, ran: 15 },
    outage: { runs: 90, days: 14, step: "Install GitHub Copilot CLI" },
    // [MM-DD, successful runs, failed runs, failed at the CLI install step]
    daily: [
      ["11-08", 1, 9, 7], ["11-09", 1, 8, 6], ["11-10", 1, 8, 6], ["11-11", 1, 9, 7], ["11-12", 1, 8, 6], ["11-13", 1, 8, 6], ["11-14", 1, 8, 6],
      ["11-15", 1, 9, 7], ["11-16", 1, 8, 6], ["11-17", 1, 8, 6], ["11-18", 1, 8, 6], ["11-19", 1, 8, 6], ["11-20", 1, 8, 6], ["11-21", 1, 17, 9],
      ["11-22", 9, 3, 0], ["11-23", 7, 4, 0], ["11-24", 27, 9, 0], ["11-25", 29, 11, 0], ["11-26", 13, 15, 0], ["11-27", 10, 14, 0], ["11-28", 15, 6, 0],
      ["11-29", 13, 15, 0], ["11-30", 10, 13, 0], ["12-01", 12, 10, 0], ["12-02", 7, 13, 0], ["12-03", 7, 13, 0], ["12-04", 11, 9, 0], ["12-05", 8, 12, 0],
      ["12-06", 9, 12, 0], ["12-07", 8, 14, 0],
    ],
    // days: one character per day, the day's last run passed (+), failed (-) or did not run (.)
    // reports: [issue, MM-DD, adoption status] from gh aw logs adoption (tracked from 11-24)
    // release perRun: [day, version published, tokens], in run order; the failed run reported agent_startup_failure
    // clusters runsByDay: [day, merged PRs in the window, classified, clusters, top three [theme, PRs]] from each report issue body
    // reviewer: ran = runs that produced output; skipped = runs whose PR had closed before safe outputs ran; mergedWithin90s = PRs closed within 90 s of the ready_for_review trigger; reviewMinutes = median run length
    // repair rejected: [the PR it tried to open, times its push was refused]; repaired: [PR, merged, what it fixed]
    // log: [day, PR or noop, the agent's stated reason]; miner log: [day, the noop message's opening, verbatim]
    // pr: [number, additions, deletions, hours from open to merge]; chain: [PR, SHA before, SHA after, merged, trigger]
    // runs, ok = successful runs, outage = runs lost at the CLI install step, tokens, minutes = Actions minutes
    wf: {
      integration: { name: "Rig Skill Integration", engine: "copilot", runs: 30, ok: 15, outage: 14, tokens: 127027, minutes: 117, days: "--------------++-+++++++++++++" },
      codex: { name: "Rig Skill Integration - Codex", engine: "codex", runs: 31, ok: 29, outage: 0, tokens: 2433871, minutes: 121, assert: 2, days: "++++++++++++++++-+++++++++++++" },
      deepseek: { name: "Rig Skill Integration - DeepSeek Harness", engine: "deepseek-harness", runs: 30, ok: 16, outage: 0, tokens: 925521, minutes: 135, cli: 14, days: "--------------++++++++++++++++" },
      pi: { name: "Rig Skill Integration - Pi", engine: "pi", runs: 30, ok: 8, outage: 0, tokens: 673876, minutes: 262, cli: 7, assert: 15, days: "--------------++--+-+---+-+++-" },
      bench: { name: "Daily Rig Decomposition Benchmark", runs: 32, ok: 2, outage: 14, tokens: 666556, minutes: 249, incomplete: 30, issues: 2, lastOk: "11-23", days: "--------------++--------------" },
      sampler: { name: "Daily Rig Sample Report", runs: 30, ok: 16, outage: 14, tokens: 457035, minutes: 163, issues: 16, completed: 2, notPlanned: 11, open: 1, days: "--------------++++++++++++++++", reports: [[930, "11-24", "accepted"], [959, "11-25", "rejected"], [967, "11-26", "rejected"], [975, "11-27", "accepted"], [983, "11-28", "rejected"], [992, "11-29", "rejected"], [1006, "11-30", "rejected"], [1016, "12-01", "rejected"], [1021, "12-02", "rejected"], [1027, "12-03", "rejected"], [1031, "12-04", "rejected"], [1037, "12-05", "rejected"], [1042, "12-06", "rejected"], [1049, "12-07", "pending"]] },
      summarizer: { name: "Daily Rig File Summarizer", runs: 31, ok: 16, outage: 14, tokens: 95101, minutes: 131, issues: 16, notPlanned: 15, days: "--------------+-++++++++++++++", reports: [[912, "11-24", "rejected"], [928, "11-24", "rejected"], [957, "11-25", "rejected"], [966, "11-26", "rejected"], [974, "11-27", "rejected"], [982, "11-28", "rejected"], [991, "11-29", "rejected"], [1005, "11-30", "rejected"], [1015, "12-01", "rejected"], [1020, "12-02", "rejected"], [1026, "12-03", "rejected"], [1030, "12-04", "rejected"], [1036, "12-05", "rejected"], [1041, "12-06", "rejected"], [1048, "12-07", "rejected"]] },
      claude: { name: "Daily Rig Claude Dynamic Workflow Compatibility", runs: 25, ok: 9, outage: 14, tokens: 184025, minutes: 121, prs: 9, merged: 8, prNumbers: [927, 941, 955, 965, 973, 981, 990, 1012], pr: [[927, 7, 7, 0.2], [941, 2, 0, 0.9], [955, 15, 15, 3.8], [965, 22, 0, 0.2], [973, 3, 1, 1.5], [981, 9, 1, 1.1], [990, 24, 1, 2.8], [1012, 20, 1, 151.9]], days: "----------------++++++++......" },
      header: { name: "Daily Rig Header Updater", runs: 9, ok: 9, outage: 0, tokens: 268287, minutes: 59, prs: 3, noop: 6, merged: 3, chain: [["#906", "9be671a", "5dd34d4", "11-24", "2 new exports"], ["#961", "5dd34d4", "8097871", "11-26", "ratio 0.53"], ["#998", "8097871", "d5f51c9", "12-07", "ratio 0.66"]], openHours: 187.2, absent: 4, log: [["11-22", "noop", "API unchanged"], ["11-23", "noop", "API unchanged"], ["11-24", "#906", "2 new exports"], ["11-25", "noop", "old SHA not in clone"], ["11-26", "#961", "ratio 0.53"], ["11-27", "noop", "old SHA not in clone"], ["11-28", "noop", "old SHA not in clone"], ["11-29", "noop", "old SHA not in clone"], ["11-30", "#998", "ratio 0.66"]], days: "..............+++++++++......." },
      tasks: { name: "Daily Rig Task Generator", runs: 12, ok: 5, outage: 0, tokens: 28082202, minutes: 165, issues: 9, prs: 5, merged: 4, samples: 21, perPr: [["#926", 6], ["#945", 5], ["#954", 4], ["#964", 6]], open: "#1014", lastRun: "12-01", days: "..............--+++----+......" },
      miner: { name: "Rig ESLint Rule Miner", runs: 8, ok: 6, outage: 2, tokens: 95441, minutes: 35, noop: 6, noTools: 6, log: [["11-22", "No PR created. The GitHub Actions MCP tools (list_workflow_runs, get_job_logs) are not available in this session"], ["11-24", "No rule created. The GitHub Actions MCP tools (list_workflow_runs, get_job_logs) are not available in this session"], ["11-25", "No rule created. The GitHub Actions MCP tools (list_workflow_runs, get_job_logs) aren't available in this environment"], ["11-25", "No rule created. The GitHub Actions MCP tools (list_workflow_runs, get_job_logs) are not available in this agent"], ["11-29", "No rule created: the GitHub Actions MCP tools (list_workflow_runs/get_job_logs) are not available in this session"], ["12-06", "No changes made: the required GitHub Actions MCP tools (list_workflow_runs and get_job_logs) are unavailable in this session"]], days: "-......-......+.++...+......+." },
      repair: { name: "Action Failure Repair", runs: 150, ok: 21, outage: 0, tokens: 2372188, minutes: 1255, prs: 18, merged: 3, noop: 19, incomplete: 113, permission: 73, firstPermission: "11-25", publishFail: 15, openPrNoop: 10, rejected: [["Decomposition Benchmark: pin the model", 9], ["Pi integration: raise the cache-miss limit", 4], ["Task Generator: unblock validation", 2]], refusal: "refusing to allow a GitHub App to create or update workflow `.github/workflows/daily-rig-decomposition-bench.md` without `workflows` permission", repaired: [[935, "11-24", "lint fix"], [938, "11-25", "claude-sonnet-5.5 in samples"], [978, "11-28", "typecheck test timeout"]], days: "................----+-++------" },
      reviewer: { name: "Matt Pocock Skills Reviewer", runs: 49, ok: 39, outage: 4, tokens: 2704542, minutes: 553, comments: 75, reviews: 38, checks: 6, incomplete: 10, ran: 39, skipped: 36, landed: [924, 993, 996], postedComments: 6, postedReviews: 3, verdicts: { APPROVE: 6, COMMENT: 18, REQUEST_CHANGES: 14 }, mergedWithin90s: 45, reviewMinutes: 12.2, skipMsg: "Pull request #949 closed after this workflow was triggered; obsolete safe outputs were skipped", days: "...-.........-..++++++.......+" },
      clusters: { name: "Monthly PR Clusters", runs: 32, ok: 12, outage: 14, tokens: 1334841, minutes: 207, issues: 12, open: 12, runsByDay: [["11-25", 35, 26, 5, [["CI and integration test fixes", 12], ["Dependency and toolchain upgrades", 8], ["Automated rig skill maintenance", 2]]], ["11-27", 44, 38, 8, [["Provider integration and CI repair", 11], ["Agentic workflow setup and dependency fixes", 6], ["Claude dynamic-workflow compatibility", 5]]], ["11-28", 45, 42, 11, [["Rig sample additions", 6], ["Provider integration fixes and updates", 6], ["Claude and Anthropic SDK compatibility", 6]]], ["11-29", 48, 41, 8, [["Rig samples and Claude compatibility", 10], ["Copilot integration CI fixes", 9], ["Agentic workflow and Copilot SDK maintenance", 7]]], ["11-30", 50, 46, 12, [["Dependency upgrades and npm registry configuration", 8], ["Claude dynamic-workflow compatibility docs and links", 7], ["Provider integration workflow fixes and setup docs", 6]]], ["12-01", 49, 45, 12, [["Agentic workflow failures and fixes", 7], ["Provider integration workflow fixes", 7], ["Claude dynamic-workflow compatibility", 7]]], ["12-02", 49, 48, 13, [["Rig sample additions and maintenance", 7], ["Fixing Copilot integration workflow failures", 7], ["Rig CI, samples, and docs fixes", 5]]], ["12-03", 49, 49, 9, [["Runtime and workflow dependency fixes", 10], ["Claude dynamic-workflow compatibility", 7], ["Integration test model routing fixes", 6]]], ["12-04", 49, 46, 13, [["Claude dynamic-workflow compatibility", 7], ["Integration provider and model routing fixes", 6], ["Daily rig sample catalog additions", 5]]], ["12-05", 49, 26, 6, [["Claude dynamic-workflow compatibility", 7], ["Copilot SDK, CLI, and npm infrastructure", 6], ["Rig sample additions and catalog refresh", 4]]], ["12-06", 49, 42, 8, [["CI, npm feed, and Copilot workflow fixes", 11], ["Integration workflow and engine fixes", 9], ["Claude dynamic-workflow compatibility", 6]]], ["12-07", 49, 43, 9, [["CI and integration workflow failure repairs", 14], ["Claude dynamic-workflow compatibility", 7], ["Rig sample catalog additions", 5]]]], days: "-----------------+-+++++++++++", reports: [[951, "11-25", "pending"], [969, "11-27", "pending"], [979, "11-28", "pending"], [986, "11-29", "pending"], [999, "11-30", "pending"], [1010, "12-01", "pending"], [1019, "12-02", "pending"], [1024, "12-03", "pending"], [1029, "12-04", "pending"], [1034, "12-05", "pending"], [1038, "12-06", "pending"], [1045, "12-07", "pending"]] },
      release: { name: "Create Release", runs: 7, ok: 6, outage: 0, tokens: 52974, minutes: 35, perRun: [["11-24", "v0.1.6", 8697], ["11-24", "", 0], ["11-24", "v0.1.7", 8921], ["11-25", "v0.1.8", 8713], ["11-26", "v0.1.9", 8785], ["11-28", "v0.1.10", 8967], ["11-29", "v0.1.11", 8891]], releases: [["v0.1.6", "11-24"], ["v0.1.7", "11-24"], ["v0.1.8", "11-25"], ["v0.1.9", "11-26"], ["v0.1.10", "11-28"], ["v0.1.11", "11-29"]], days: "................+++.++........" },
    },
    // handoffs: [report issue, workflow key, filed, Copilot coding agent PR, PR opened, merged, release, published] (UTC, from gh issue view, gh pr view, gh release list)
    handoffs: [[901, "bench", "11-23 13:05", 917, "11-24 04:58", "11-24 05:25", "v0.1.6", "11-24 06:13"], [930, "sampler", "11-24 16:20", 932, "11-24 18:27", "11-24 19:05", "v0.1.7", "11-24 19:10"], [944, "tasks", "11-25 05:36", 949, "11-25 06:44", "11-25 13:22", "v0.1.8", "11-25 13:28"], [975, "sampler", "11-27 16:19", 977, "11-28 00:38", "11-28 14:52", "v0.1.10", "11-28 14:57"]],
    // merged: PRs merged in the window by author: safe outputs (github-actions), Copilot coding agent, people, Dependabot
    merged: { total: 51, aw: 20, copilotAgent: 19, human: 9, dependabot: 3 },
    adoption: { items: 85, accepted: 31, humanVerified: 21, rejected: 33, pending: 15, unknown: 6, zeroTouch: 18 },
  };

  // ---------- slide kit ----------
  // build() receives the runtime services ({ h, letters, resetIndex, ... }) plus what kit() returns.
  const kit = ({ h }) => {
    const head = (kicker, title, lede) => h("header", { class: "ct-h" }, h("div", { class: "kicker" }, kicker), h("h2", {}, ...[].concat(title)), lede ? h("p", { class: "ct-lede" }, ...[].concat(lede)) : null);
    const em = t => h("em", {}, t);
    const card = (label, title, ...body) => h("div", { class: "ct-card" }, label ? h("div", { class: "ct-lbl" }, label) : null, title ? h("h3", {}, title) : null, ...body);
    const at = (n, el) => (el.setAttribute("data-at", String(n)), el);
    const fmt = n => Number(n).toLocaleString("en-US");
    const mtok = n => `${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M`;
    const pct = (a, b) => `${Math.round((100 * a) / b)}%`;
    // The provenance strip every measured slide carries; `illustrative` marks a drawing with no measured values.
    const measured = (source = "gh aw logs", illustrative = false) =>
      h("div", { class: "ct-meas" + (illustrative ? " ill" : ""), "aria-hidden": "true" }, h("b", {}, illustrative ? "ILLUSTRATIVE" : "MEASURED"), h("span", {}, illustrative ? source : `${source} · ${DATA.window[0]} → ${DATA.window[1]} · snapshot ${DATA.snapshot}`));
    const svg = (cls, viewBox, label) => {
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      s.setAttribute("class", "ct-flow-svg " + cls);
      s.setAttribute("viewBox", viewBox);
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", label);
      return s;
    };
    const table = (caption, columns, rows) => ({ type: "table", caption, columns, rows });
    // In-slide steps: → walks 0..n before the slide changes; [data-at=k] lights once the step reaches k.
    const steps = (el, n, onPaint) => {
      let i = 0;
      const paint = () => {
        el.dataset.step = String(i);
        el.querySelectorAll("[data-at]").forEach(x => x.classList.toggle("on", Number(x.getAttribute("data-at")) <= i));
        if (onPaint) onPaint(i);
      };
      paint();
      return {
        enter(dir) {
          i = dir < 0 || window.CracktroDeck.reducedMotion() ? n : 0;
          paint();
        },
        steps: () => [i, n],
        onNext() {
          if (i >= n) return false;
          i++;
          paint();
          return true;
        },
        onPrev() {
          if (i <= 0) return false;
          i--;
          paint();
          return true;
        },
        get i() {
          return i;
        },
      };
    };
    const sfx = name => sound[name]?.();
    return { TITLE, W, H, SOUNDS, sound, sfx, THEME, BANDS, TOURS, SKINS, DATA, head, em, card, at, fmt, mtok, pct, measured, svg, table, steps };
  };

  // ---------- sound: the runtime synth (M to mute; starts muted) ----------
  const arp = (note, vol = 0.06) => [{ voice: "bell", note, every: 0.09, vol }];
  const SOUNDS = {
    chime: [{ voice: "bell", note: 84, vol: 0.09 }],
    tick: [{ voice: "bell", note: 96, vol: 0.04 }],
    thud: [{ voice: "osc", type: "triangle", hz: 110, to: 70, dur: 0.25, vol: 0.06 }],
    merge: [{ voice: "pad", note: [60, 64, 67], dur: 1.2, vol: 0.05 }],
  };
  const sound = window.CracktroDeck.synth({
    muted: true,
    music: {
      title: [...arp([60, 64, 67, 72], 0.07), { voice: "pad", note: [48, 55, 64], dur: 2.6, vol: 0.035 }],
      harness: [...arp([57, 64, 69, 72], 0.05), { voice: "pad", note: [45, 52, 60], dur: 2.4, vol: 0.03 }],
      intro: [...arp([60, 64, 67, 72]), { voice: "pad", note: [48, 55, 64], dur: 2.4, vol: 0.03 }],
      spark: arp([64, 68, 71, 76], 0.05),
      selftest: arp([62, 65, 69, 74]),
      improve: arp([59, 62, 66, 71]),
      ops: arp([57, 60, 64, 69]),
      fleet: [...arp([60, 65, 69, 72], 0.05), { voice: "pad", note: [48, 53, 60], dur: 2.2, vol: 0.025 }],
      finale: [...arp([60, 64, 67, 76], 0.07), { voice: "pad", note: [48, 55, 64, 72], dur: 3, vol: 0.035 }],
    },
    sounds: SOUNDS,
  });

  // ---------- band themes ----------
  // Keep body text #e6edf3 at 7:1 and muted #8b949e at 4:1 against every pal colour.
  const DEG = Math.PI / 180;
  const green = { base: [9, 14, 12], pal: ["#0a3d1f", "#0a2e1a", "#06331a", "#0b3a24"], grid: [140, 242, 166, 0.03, 0.075], accent: ["#5fed83", "#0fbf3e", "#bfffd1", "#08872b"] };
  const THEME = {
    title: { ...green, ang: 0, cell: 40, music: "title", prog: [0] },
    harness: { base: [18, 12, 8], pal: ["#3d2410", "#33200e", "#2e1c0a", "#40280f"], grid: [255, 166, 87, 0.03, 0.075], ang: -10 * DEG, cell: 34, accent: ["#ffa657", "#f0883e", "#ffdfb6", "#9b4a10"], music: "harness", prog: [0, 3, 5] },
    samples: { base: [18, 12, 8], pal: ["#3d2410", "#33200e", "#2e1c0a", "#40280f"], grid: [255, 166, 87, 0.03, 0.075], ang: -10 * DEG, cell: 34, accent: ["#ffa657", "#f0883e", "#ffdfb6", "#9b4a10"], music: "harness", prog: [0, 3, 5] },
    intro: { ...green, ang: 15 * DEG, cell: 40, music: "intro", prog: [0, 5] },
    spark: { base: [18, 10, 16], pal: ["#3a1430", "#2e1027", "#36122c", "#2a0e22"], grid: [255, 155, 206, 0.025, 0.06], ang: -20 * DEG, cell: 36, accent: ["#ff9bce", "#db61a2", "#ffd3eb", "#9e2c6f"], music: "spark", prog: [0, 4] },
    selftest: { base: [9, 13, 24], pal: ["#0c2d6b", "#0a2350", "#102a5c", "#0b1f45"], grid: [121, 192, 255, 0.03, 0.08], ang: 0, cell: 32, accent: ["#79c0ff", "#4493f8", "#cae8ff", "#0d419d"], music: "selftest", prog: [0, 2, 5, 7] },
    improve: { base: [15, 11, 24], pal: ["#3c1e70", "#2e1660", "#251049", "#341a66"], grid: [210, 168, 255, 0.03, 0.08], ang: 30 * DEG, cell: 28, accent: ["#d2a8ff", "#ab7df8", "#ecdcff", "#5a32a3"], music: "improve", prog: [0, 2, 4, 5, 7] },
    ops: { base: [17, 14, 8], pal: ["#3d2a00", "#33240a", "#2e2006", "#40300a"], grid: [227, 179, 65, 0.03, 0.075], ang: -30 * DEG, cell: 44, accent: ["#e3b341", "#d29922", "#f8e3a1", "#7d4e00"], music: "ops", prog: [0, 3] },
    fleet: { base: [7, 16, 18], pal: ["#0b3036", "#0a272d", "#0d343a", "#082226"], grid: [86, 212, 221, 0.03, 0.07], ang: 45 * DEG, cell: 36, accent: ["#56d4dd", "#39c5cf", "#b3f0ff", "#1b7c83"], music: "fleet", prog: [0, 5, 7] },
    finale: { ...green, ang: -15 * DEG, cell: 40, music: "finale", prog: [0] },
  };

  // ---------- bands ----------
  // group -> [header title, subtitle, pinned header id]; solo groups (title, spark, finale) get no header slide.
  const BANDS = {
    harness: ["What is Rig", "Stop parsing prose: Rig hands your code a checked value.", "what-is-rig"],
    samples: ["Know what's guaranteed", "Schemas and awaits guarantee. Intents and specialists only request.", "rig-samples"],
    intro: ["The setting", "A run count is not a verdict.", "the-setting"],
    selftest: ["Rig tests itself", "A green check isn't a read receipt.", "rig-tests-itself"],
    improve: ["Rig improves itself", "Rig's agents work on Rig itself. Each loop is limited somewhere different.", "rig-improves-itself"],
    ops: ["Rig keeps itself running", "Permissions, triggers, feedback and scope set each loop's outcome.", "rig-keeps-itself-running"],
    fleet: ["The fleet", "A finished run does not prove useful work.", "the-fleet"],
  };
  const SOLO = { title: "Title", spark: "Interlude", finale: "Coda" };
  // name -> { title, summary, bands?, slides? }; open with #<id>&tour=<name>
  const TOURS = {
    short: { title: "Five-minute tour", summary: "What Rig is, the setting, how a run works, one workflow per band and the coda", slides: ["title", "rig-skill", "rig-agent", "context", "inventory", "spark", "run-flow", "engine-race", "claude-compat", "repair-loop", "handoffs", "finale"] },
    full: { title: "Full talk", summary: "What Rig is, every band, the interlude and the coda", bands: ["title", "harness", "samples", "intro", "spark", "selftest", "improve", "ops", "fleet", "finale"] },
  };

  // ---------- start ----------
  const TYPE = {
    sans: '"Mona Sans", -apple-system, "Segoe UI", sans-serif',
    mono: '"Monaspace Neon", ui-monospace, Menlo, monospace',
    width: 100,
    faces: [
      { family: "Mona Sans", src: 'url("fonts/MonaSansVF.woff2") format("woff2")', weight: "200 900", stretch: "100% 125%", display: "block" },
      { family: "Monaspace Neon", src: 'url("fonts/MonaspaceNeonVF.woff") format("woff")', weight: "200 800", display: "block" },
    ],
  };
  // Data-only looks: T / Shift+T cycle them, ?skin=<name> picks one.
  const SKINS = {
    rig: {
      title: "Rig",
      summary: "a structured grid for a typed harness, with quiet glows",
      dark: { pattern: "grid", glow: 0.7, drift: 0.4 },
      tokens: { "--ui-accent": "#5fed83" },
      sound: { wave: "triangle", echo: 0.5, volume: 0.8 },
    },
    night: { title: "Night", summary: "deep canvas, drifting glows and a grid" },
    projector: {
      title: "Projector",
      summary: "quiet dots and still glows for washed-out rooms",
      dark: { pattern: "dots", glow: 0.5, drift: 0, cell: 36 },
      tokens: { "--ui-accent": "#79c0ff" },
      type: { weight: 500 },
      sound: { wave: "sine", echo: 0.4 },
    },
    studio: {
      title: "Studio",
      summary: "plain charcoal with no pattern, glow or background music",
      dark: { base: [13, 17, 23], pattern: "none", glow: 0, drift: 0, accent: ["#79c0ff", "#4493f8", "#cae8ff", "#0d419d"] },
      tokens: { "--ui-accent": "#79c0ff" },
      sound: { music: false, echo: 0, volume: 0.7 },
    },
  };
  window.CracktroDeck.create({
    width: W,
    height: H,
    css,
    kit,
    themes: THEME,
    bands: BANDS,
    solo: SOLO,
    tours: TOURS,
    last: "finale",
    sound,
    type: TYPE,
    skins: SKINS,
    captions: window.CracktroCaptions,
    voice: window.CracktroVoice,
  });

  // Band-header tiles use the canonical slides.md heading: a chapter's live h2 can be mid-reveal.
  const chapterHeading = chapter => {
    const meta = window.CracktroCaptions?.reading?.[chapter?.id]?.heading;
    if (meta) return meta;
    const h2 = chapter?.el.querySelector("h2")?.cloneNode(true);
    h2?.querySelectorAll("br").forEach(br => br.replaceWith(" "));
    return h2?.textContent.replace(/\s+/g, " ").trim();
  };

  // #the-setting: preserve the generated header and chapter navigation; add only its evidence frame and real steps.
  {
    const { h, evidence } = window.CracktroDeck;
    const deck = window.CracktroDeck.deck();
    const slide = deck.slides.find(s => s.id === BANDS.intro[2]);
    if (slide) {
      const head = slide.el;
      const repair = DATA.wf.repair;
      const proof = evidence({
        kind: "markdown",
        title: "Downloaded runs and the repair subset",
        file: "cracktro/refresh/aw-fleet.md",
        first: 69,
        lines: [
          "| Figure | Value |",
          "|---|---|",
          "| runs / successful | 506 / 209 |",
          "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |",
          "| outage runs (Install GitHub Copilot CLI) | 90 |",
          "| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |",
          "| Task Generator tokens | 28,082,202 in 12 runs |",
          "| Action Failure Repair runs / successful | 150 / 21 |",
        ],
        mark: [71, 76],
        href: "https://github.com/githubnext/rig/blob/dd686b5eb4f83bbd8761e360858202bfba7842c3/cracktro/refresh/aw-fleet.md?plain=1#L69-L76",
        note: `Measured: gh aw logs, ${DATA.window.join(" to ")} UTC; snapshot ${DATA.snapshot}. The denominator is downloaded runs with artifacts, not every Actions run. Repair's successful runs are run conclusions, not verified repairs. The outage chapter locates CLI-install failures before the agent; the inventory chapter checks all sixteen workflow triggers and the manual-only Gemini test with no runs. These are separate questions, not sequential stages or a conversion funnel.`,
      });
      proof.setAttribute("aria-label", "Show evidence: downloaded run denominator and repair subset");
      const total = DATA.totals.runs, outage = DATA.outage;
      const missing = DATA.totals.defined - DATA.totals.ran;
      const outageWorkflows = Object.values(DATA.wf).filter(w => w.outage > 0).length;
      const others = total - repair.runs - outage.runs, otherWorkflows = DATA.totals.ran - 1;
      const share = n => `${Math.round(n / total * 100)}% of ${total}`;
      const bar = (n, at = 0) => h("span", { class: "ct-settingbh-bar", style: `--n:${n};--at:${at};--of:${total}` });
      const row = (name, track, value, unit, limit, cls = "") => h("div", { class: `ct-settingbh-row ${cls}` },
        h("div", { class: "ct-settingbh-name" }, name),
        h("div", { class: "ct-settingbh-track" }, h("div", { class: "ct-settingbh-rail" }, track), h("span", { class: "ct-settingbh-limit" }, limit)),
        h("div", { class: "ct-settingbh-val" }, h("strong", {}, String(value)), h("span", {}, unit)));
      const figure = h("figure", { class: "ct-settingbh-figure", role: "img" },
        h("div", { class: "ct-settingbh-rows" },
          row("All downloaded runs", bar(total), total, "runs", "runs with artifacts, not every Actions run"),
          row("Action Failure Repair", [bar(repair.runs), h("span", { class: "ct-settingbh-ok", style: `--n:${repair.ok};--of:${total}` })], repair.runs, share(repair.runs), `${repair.ok} ok · run conclusions, not verified repairs`),
          row(`${otherWorkflows} other workflows`, bar(others, repair.runs), others, share(others), "rest of their runs, incl. other CLI-step failures"),
          row("Copilot CLI install failed", bar(outage.runs, repair.runs + others), outage.runs, share(outage.runs), `no agent · ${outageWorkflows} workflows, none Repair · first ${outage.days} days`, "peak")),
        h("p", { class: "ct-settingbh-release" }, `${total} runs hide `, h("b", {}, `at least ${outage.runs} that never reached an agent`), ` and ${repair.runs - repair.ok} repair runs without a success.`),
        h("p", { class: "ct-settingbh-coda" }, `Not in the ${total}: Gemini integration test · manual dispatch only · 0 runs · ${missing} of ${DATA.totals.defined} workflows`));
      const tiles = head.querySelector(".bh-row");
      for (const tile of tiles.children) {
        const label = tile.querySelector(".bh-t");
        const name = chapterHeading(deck.slides[+tile.dataset.go]);
        if (!label || !name) continue;
        tile.title = tile.title.replace(label.textContent, name);
        label.textContent = name;
      }
      head.classList.add("ct-settingbh");
      head.querySelector(".bh-head").after(figure);
      head.append(h("p", { class: "ct-settingbh-source" },
        `Measured · gh aw logs + workflow triggers · Nov 8–Dec 7, 2026 UTC · snapshot ${DATA.snapshot}`, proof));
      const last = 4;
      let step = 0;
      const show = next => {
        step = next;
        head.dataset.rs = String(step);
        figure.setAttribute("aria-label", [
          `Bars on one scale of ${total} downloaded workflow runs with artifacts.`,
          step >= 1 ? `Action Failure Repair: ${repair.runs} runs, ${share(repair.runs)}; ${repair.ok} of ${repair.runs} had a successful run conclusion, which is not a verified repair.` : "",
          step >= 2 ? `The ${otherWorkflows} other workflows that ran: ${others} runs, ${share(others)}, excluding the Copilot CLI install failures; their other CLI-step failures stay in this part.` : "",
          step >= 3 ? `Accented: ${outage.runs} runs, ${share(outage.runs)}, failed at the step ${outage.step} across ${outageWorkflows} workflows in the first ${outage.days} days, before any agent started; none were Repair runs. The three parts sum to ${total}.` : "",
          step >= 4 ? `${total} runs hide at least ${outage.runs} that never reached an agent and ${repair.runs - repair.ok} repair runs without a success. Not in the count: the manual-only Gemini integration test with 0 runs.` : "",
        ].filter(Boolean).join(" "));
      };
      Object.assign(slide, {
        notes: `What: One scale of ${total} downloaded runs, split into three disjoint parts that sum to it: Repair ${repair.runs} (${repair.ok} successful conclusions), ${others} runs of the ${otherWorkflows} other workflows, and the accented ${outage.runs} that failed at "${outage.step}" before any agent started. The release names what the total hides; a muted coda adds the manual-only Gemini test, which is outside the count.\nWhy: The tally counts ${outage.runs} runs with no agent and ${repair.runs - repair.ok} repair runs without success as activity. Repair had 0 outage runs, so the parts are disjoint; this is a decomposition, not a funnel.\nWhen: Steps 1 to 3 add one part each, offset so they end at ${total}; step 4 releases the finding and the chapter cards, each level with the part it opens: inventory beside the total, context beside Repair, outage beside the 90. "At least": other CLI-step failures in the 266 may also have stopped before an agent. Measured: gh aw logs and workflow frontmatter, ${DATA.window.join(" to ")} UTC, snapshot ${DATA.snapshot}; chapter slides carry the detailed evidence.`,
        enter(dir = 1) { show(dir < 0 ? last : 0); },
        steps: () => [step, last],
        onNext() { if (step >= last) return false; show(step + 1); return true; },
        onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      });
      show(0);
    }
  }

  // #what-is-rig header: accent the claim, then step from a prompt-only reply to a checked value (illustrative shapes)
  // and release to the chapter tiles.
  {
    const head = [...document.querySelectorAll("section.slide.bh")].find(s => s.querySelector(".bh-mrow.on .bh-ml")?.textContent === BANDS.harness[0]);
    if (head) {
      const el = (tag, cls, ...kids) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        n.append(...kids);
        return n;
      };
      const arr = () => el("span", "arr", "→");
      const sub = head.querySelector(".bh-sub"),
        key = "checked value",
        at = sub.textContent.indexOf(key);
      if (at >= 0) sub.replaceChildren(sub.textContent.slice(0, at), el("em", "", key), sub.textContent.slice(at + key.length));
      const call = el(
        "div",
        "ct-rigbh-call",
        el("div", "loose", el("span", "tag", "Prompt only"), el("b", "", '"triage issue #42"'), arr(), el("b", "", "model"), arr(), el("b", "out", '"Sure! Looks like a bug…"'), el("span", "note", "free text, you parse it")),
        el("div", "typed", el("span", "tag", "Rig agent"), el("b", "", "Issue #42"), arr(), el("b", "", "agent"), arr(), el("b", "out", "Triage { label, reason }"), el("span", "note", el("i", "", "✓"), "checked")),
        el("div", "fail", el("span", "tag", ""), el("span", "fork", "↳ ✗"), el("b", "", "still invalid after repair"), arr(), el("b", "", "error"), el("span", "note", "never a guess"))
      );
      call.setAttribute("role", "img");
      call.setAttribute("aria-label", "Illustrative contrast: a prompt-only call returns free text you parse; a Rig agent takes the same issue as a typed Issue and returns a schema-checked Triage value; a reply still invalid after repair becomes an error.");
      const chapters = window.CracktroDeck.deck()?.slides ?? [];
      for (const li of head.querySelectorAll(".bh-row li")) {
        const t = li.querySelector(".bh-t"),
          name = chapterHeading(chapters[+li.dataset.go]);
        if (!t || !name) continue;
        li.title = li.title.replace(t.textContent, name);
        t.textContent = name;
      }
      head.classList.add("ct-rigbh");
      head.querySelector(".bh-head").after(el("p", "ct-rigbh-label", el("span", "", "Illustrative mechanism · not a measured run")), call);
      const agent = call.querySelector(".typed b:nth-of-type(2)"),
        failTag = call.querySelector(".fail .tag");
      head.append(el("p", "ct-rigbh-next", "Illustrative shapes, not recorded output · measured evidence lives in each chapter"));
      const N = 2;
      let i = 0;
      const paint = () => {
        head.dataset.rs = String(i);
        failTag.style.width = `${agent.offsetLeft + 8}px`;
      };
      const slide = window.CracktroDeck.deck()?.slides.find(s => s.el === head);
      if (slide)
        Object.assign(slide, {
          enter(dir = 1) { i = dir < 0 ? N : 0; paint(); },
          steps: () => [i, N],
          onNext() { if (i >= N) return false; i++; paint(); return true; },
          onPrev() { if (i <= 0) return false; i--; paint(); return true; },
        });
      else i = N;
      paint();
    }
  }

  // #rig-samples header: sort each sample's declarations into what the program guarantees and what it only requests;
  // the peak puts the same specialists in both columns. Release keeps the ledger and adds the chapter headings.
  {
    const { h, evidence } = window.CracktroDeck;
    const deck = window.CracktroDeck.deck();
    const slide = deck.slides.find(s => s.id === BANDS.samples[2]);
    if (slide) {
      const head = slide.el;
      const revision = "b20ffe70c26e85c285cdf5fa764464accb2fc60b";
      const rig = "skills/rig/rig.ts";
      const link = (file, first, last) => `https://github.com/githubnext/rig/blob/${revision}/${file}?plain=1#L${first}-L${last}`;
      const checkProof = evidence({
        kind: "markdown",
        title: "A reply that misses the schema throws",
        file: rig,
        first: 2165,
        lines: [
          "        if (context.response !== undefined) {",
          "          const analysis = analyzeResponse(context.response, context.outputSchema, context.spec.name, context.turn);",
          "          if (analysis.ok) {",
          "            debugAgentComplete({ agent: normalizedSpec.name, turn, output: analysis.output });",
          "            return analysis.output;",
          "          }",
          "          debugAgentError({ agent: normalizedSpec.name, turn, error: analysis.error });",
          "          throw analysis.error;",
          "        }",
        ],
        mark: [2166, 2169, 2172],
        href: link(rig, 2165, 2173),
        note: "The agent returns the parsed value only when it matches the declared output schema; otherwise the call throws. A matching shape does not make the review correct.",
      });
      checkProof.setAttribute("aria-label", "Show evidence: a reply that misses the schema throws");
      const intentProof = evidence({
        kind: "markdown",
        title: "p.bash becomes a prompt instruction",
        file: rig,
        first: 3126,
        lines: [
          "function renderPromptIntentInstruction(intent: PromptIntent): string {",
          "  const options = formatPromptIntentOptions(intent.options);",
          "  switch (intent.mode) {",
          '    case "prompt.text":',
          "      return `Run bash command and return stdout as text: ${intent.command}${promptExecutionContext()}${options}`;",
        ],
        mark: [3130],
        href: link(rig, 3126, 3130),
        note: "Rig renders the intent as text in the prompt; whether the command runs depends on the engine's tools and permissions.",
      });
      intentProof.setAttribute("aria-label", "Show evidence: p.bash becomes a prompt instruction");
      const sample = "src/samples/36-subagent-delegation.ts";
      const composeProof = evidence({
        kind: "markdown",
        title: "Sample 36: awaited calls and registered specialists",
        file: sample,
        first: 32,
        lines: [
          "const research = await researcher({",
          "  topic: \"Explain runtime-visible schemas in one paragraph.\",",
          "});",
          "",
          "await planner(research);",
          "",
          "// Agent role: orchestrate research and planning as the runnable root for delegation.",
          "const delegateTask = agent({",
          "  model: \"mini\",",
          "  instructions: \"Use the provided subagents to research a topic and produce practical next steps.\",",
          "  output: s.object({",
          "    decision: s.string,",
          "    nextSteps: s.array(s.string),",
          "  }),",
          "  agents: { researcher, planner },",
          "});",
        ],
        mark: [32, 36, 46],
        href: link(sample, 32, 47),
        note: `Explicit awaits make research a prerequisite of planning. The agents field lists both specialists in the prompt (${rig} lines 2788-2798) for the model to call or skip.`,
      });
      composeProof.setAttribute("aria-label", "Show evidence: awaited calls and registered specialists in sample 36");
      const cell = (kind, at, code, text, extra = "") => h("div", { class: `ct-smpbh-cell ${kind} ${extra}`.trim(), "data-at": String(at) }, h("code", {}, code), h("span", {}, text));
      const row = (at, title, label) => h("div", { class: "ct-smpbh-step", "data-at": String(at) }, h("strong", {}, title), h("span", {}, label));
      const twist = h("p", { class: "ct-smpbh-twist" }, "Same specialists, both columns: listed is a request, awaited is a guarantee.");
      const ledger = h("figure", { class: "ct-smpbh-ledger", role: "img" },
        h("b", {}, "Sample"), h("b", {}, "Guaranteed"), h("b", {}, "Only requested"),
        row(0, "Declare a shape", "sample 02 · TS"),
        cell("ok", 0, "output: s.object(…)", "matching value or error"),
        cell("ask", 0, "", "a correct review"),
        row(1, "Add context", "sample 02 · Markdown"),
        cell("ok", 1, 'p.bash("git diff --stat")', "a prompt instruction"),
        cell("ask", 1, "", "git diff runs, if tools allow"),
        row(2, "Add a specialist", "sample 36 · TS"),
        cell("ok", 3, "await researcher(…)", "research before planner", "peak"),
        cell("ask", 2, "agents: { researcher, planner }", "model may call them"),
        twist);
      ledger.querySelectorAll(".ct-smpbh-cell code:empty").forEach(code => code.remove());
      const tiles = head.querySelector(".bh-row");
      for (const tile of tiles.children) {
        const label = tile.querySelector(".bh-t");
        const heading = deck.slides[+tile.dataset.go]?.el.querySelector("h2")?.cloneNode(true);
        heading?.querySelectorAll("br").forEach(br => br.replaceWith(" "));
        const name = heading?.textContent.replace(/\s+/g, " ").trim();
        if (!label || !name) continue;
        tile.title = tile.title.replace(label.textContent, name);
        label.textContent = name;
      }
      head.classList.add("ct-smpbh");
      head.querySelector(".bh-head").after(ledger);
      head.append(h("p", { class: "ct-smpbh-source" },
        "Sources · 02-review-git-diff.{ts,md}, 36-subagent-delegation.ts, skills/rig/rig.ts · mechanism, not a measured run", checkProof, intentProof, composeProof));
      const last = 4;
      let step = 0;
      const show = next => {
        step = next;
        head.dataset.rs = String(step);
        ledger.setAttribute("aria-label", [
          "Ledger with columns Guaranteed and Only requested.",
          "Declare a shape: an output schema guarantees a matching value or an error; a correct review is only requested.",
          step >= 1 ? "Add context: p.bash guarantees an instruction in the prompt; git diff running is only requested and depends on the engine's tools." : "",
          step >= 2 ? "Add a specialist: listing researcher and planner under agents only lets the model call them." : "",
          step >= 3 ? "Accented: awaiting researcher before planner guarantees research comes first. The same specialists sit in both columns." : "",
        ].filter(Boolean).join(" "));
      };
      Object.assign(slide, {
        notes: "What: A ledger sorts each sample's declaration into Guaranteed or Only requested. The peak is the third row: the same researcher and planner appear in both columns, requested when listed under agents, guaranteed in order when awaited.\nWhy: The output schema check returns a matching value or throws (skills/rig/rig.ts, the agent loop); it does not judge whether the review is right. p.bash renders an instruction; the engine's tools and permissions decide whether git runs. The agents field lists specialists in the prompt; only explicit awaits make research a prerequisite. The samples declare different schemas, and the Markdown prompt-only form declares none, so this band is not one unchanged contract.\nWhen: Four forward steps add one row each, then accent the awaited call; the release keeps the ledger and adds the three chapter headings. Sources: catalog samples 02 and 36 and skills/rig/rig.ts; illustrative mechanism, not a measured run.",
        enter(dir = 1) { show(dir < 0 ? last : 0); },
        steps: () => [step, last],
        onNext() { if (step >= last) return false; show(step + 1); return true; },
        onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      });
      show(0);
    }
  }

  // #rig-tests-itself header: place each chapter at the highest signal its evidence substantiates.
  {
    const { h } = window.CracktroDeck;
    const deck = window.CracktroDeck.deck();
    const slide = deck.slides.find(s => s.id === BANDS.selftest[2]);
    if (slide) {
      const head = slide.el;
      const row = head.querySelector(".bh-row");
      const { bench, sampler } = DATA.wf;
      const benchIssues = [[896, "11-22"], [901, "11-23"]];
      const ladder = [
        ["Check", "Plain Node checks one fixture across engines.", ["run-flow", "engine-race"]],
        ["Output", "Issues get filed, read or not.", ["decomp-bench", "summaries"]],
        ["Human action", "A maintainer marked reports completed.", ["sample-report"]],
      ];
      const level = new Map(ladder.flatMap(([, , ids], n) => ids.map(id => [id, n])));
      const rungs = ladder.map(([title, text], n) =>
        h("div", { class: "ct-testbh-rung", "--tb-level": n }, h("h3", {}, title), h("p", {}, text))
      );
      const chips = rungs.map(() => h("ol", { class: "ct-testbh-chips" }));
      for (const tile of [...row.children]) {
        const chapter = deck.slides[+tile.dataset.go];
        const n = level.get(chapter?.id);
        const label = tile.querySelector(".bh-t");
        const name = chapterHeading(chapter);
        if (n === undefined || !label || !name) continue;
        tile.title = tile.title.replace(label.textContent, name);
        label.textContent = name;
        tile.removeAttribute("style");
        chips[n].append(tile);
      }
      const strip = (n, marked) => h("div", { class: "ct-testbh-units", "--tb-n": n, "aria-hidden": "true" },
        Array.from({ length: n }, (_, i) => h("i", { class: marked(i) ? "marked" : "" })));
      const benchProof = window.CracktroDeck.evidence({
        kind: "run", title: "Decomposition benchmark: runs and filed issues",
        file: "cracktro/deck.js DATA.wf.bench", first: 1,
        lines: [
          "Figure | Value",
          `Workflow runs | ${bench.runs}`,
          `Failed at CLI install, before the agent | ${bench.outage}`,
          `Benchmark issues filed | ${bench.issues} (${benchIssues.map(([n, d]) => `#${n} on ${d}`).join(", ")})`,
          `Issues containing a comparison | 0`,
          `Runs without a benchmark issue | ${bench.incomplete}`,
          `Last successful run | ${bench.lastOk}`,
        ],
        href: "https://github.com/githubnext/rig/issues/901",
        note: `Source: gh aw logs, Actions runs and GitHub issues, ${DATA.window.join(" to ")} UTC; snapshot ${DATA.snapshot}. Each strip mark is one workflow run in date order; the two marked runs filed an issue. Neither issue contains a comparison (see the benchmark chapter). Filing proves delivery, not that anyone read or acted on the issue.`,
      });
      benchProof.setAttribute("aria-label", "Show evidence: benchmark runs and filed issues");
      benchProof.title = "Show evidence: benchmark runs and filed issues";
      // Runs in date order: 14 CLI-install failures, then the two filing runs on Nov 22 and 23, then 16 without an issue.
      rungs[1].append(
        h("div", { class: "ct-testbh-measure", role: "img", "aria-label": `${bench.issues} of ${bench.runs} benchmark runs filed an issue; neither issue contains a comparison` },
          h("b", {}, `${bench.issues} of ${bench.runs} runs filed an issue`),
          strip(bench.runs, i => i >= bench.outage && i < bench.outage + bench.issues)),
        h("p", { class: "ct-testbh-source" }, "gh aw logs + issues #896, #901", benchProof),
        chips[1]
      );
      const evidence = window.CracktroDeck.evidence({
        kind: "run", title: "Sample reports: historical adoption tracking",
        file: "cracktro/deck.js DATA.wf.sampler.reports", first: 1,
        lines: ["Issue | Day (2026) | Adoption status", ...sampler.reports.map(([issue, day, status]) => `#${issue} | ${day} | ${status}`)],
        href: "https://github.com/githubnext/rig/issues/930",
        note: `Source: gh aw logs adoption; snapshot ${DATA.snapshot}. Tracking covers November 24 to December 7, 2026 UTC, within the fleet window ${DATA.window.join(" to ")}. Accepted means closed as completed by a maintainer (${sampler.completed} of ${sampler.reports.length}); rejected means closed as not planned by the next report (${sampler.notPlanned}); pending means still open (${sampler.open}). Earlier reports are outside this denominator. These are closure outcomes, not read receipts. The staircase height orders signal types; it is not a numeric scale.`,
      });
      evidence.setAttribute("aria-label", "Show evidence: sample report completion tracking");
      evidence.title = "Show evidence: sample report completion tracking";
      rungs[2].classList.add("peak");
      rungs[2].append(
        h("div", { class: "ct-testbh-measure", role: "img", "aria-label": `${sampler.completed} of ${sampler.reports.length} tracked reports marked completed by a maintainer` },
          h("b", {}, `${sampler.completed} of ${sampler.reports.length} tracked reports`),
          strip(sampler.reports.length, i => sampler.reports[i][2] === "accepted")),
        h("p", { class: "ct-testbh-source" }, "gh aw logs adoption · Nov 24–Dec 7, 2026", evidence),
        chips[2]
      );
      rungs[0].append(chips[0]);
      const dates = DATA.window.map(date => new Date(date));
      const period = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).formatRange(...dates);
      const key = h("p", { class: "ct-testbh-key" }, `Strongest evidence shown by chapter · gh aw logs, Actions and issues · ${period} UTC`);
      const limit = h("p", { class: "ct-testbh-limit" }, "Closing an issue, by bot or by hand, doesn't prove it was read.");
      head.classList.add("ct-testbh");
      const title = head.querySelector(".bh-head");
      title.append(key);
      title.after(h("div", { class: "ct-testbh-ladder" }, rungs));
      head.append(limit);
      const last = rungs.length;
      let step;
      const show = next => {
        step = next;
        rungs.forEach((rung, level) => {
          rung.hidden = level > step;
          rung.classList.toggle("on", level === step);
        });
        limit.hidden = step !== last;
      };
      Object.assign(slide, {
        notes: "What: Each chapter sits at the strongest signal its slide documents. The integration chapters show the same checked fixture across engines. The benchmark and digests show delivery, not who acted. Sample report tracking starts November 24 and records a maintainer's action.\nWhy: A workflow check, a filed issue and a human action answer different questions. Neither automatic nor human closure establishes readership.\nWhen: Open a chapter to see the run data and its limits.",
        enter(dir) { show(dir < 0 ? last : 0); },
        steps: () => [step, last],
        onNext() { if (step >= last) return false; show(step + 1); return true; },
        onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      });
      show(0);
    }
  }

  // #rig-improves-itself header: show how far each agent's changes get, then accent where each loop is limited (tools,
  // its own change gate, review) as a staircase, with token cost marked off the stage axis, and release to the chapter tiles. Stage positions are
  // qualitative; each chapter slide carries the measured runs.
  {
    const head = [...document.querySelectorAll("section.slide.bh")].find(s => s.querySelector(".bh-mrow.on .bh-ml")?.textContent === BANDS.improve[0]);
    if (head) {
      const el = (tag, cls, ...kids) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        n.append(...kids);
        return n;
      };
      const sub = head.querySelector(".bh-sub"),
        key = "somewhere different",
        at = sub.textContent.indexOf(key);
      if (at >= 0) sub.replaceChildren(sub.textContent.slice(0, at), el("em", "", key), sub.textContent.slice(at + key.length));
      const X = [90, 300, 510, 720];
      const map = el("div", "ct-impbh-map");
      ["Tools", "Change gate", "Review", "Merge"].forEach((t, k) => {
        const ax = el("span", "ax", t),
          col = el("span", "col");
        ax.style.left = col.style.left = `${300 + X[k]}px`;
        map.append(col, ax);
      });
      map.append(el("span", "ax lt", "What limits it"));
      [
        ["Rule miner", 0, 0, "never opens a PR", "reports missing tools"],
        ["Header updater", 3, 1, "its PRs merge", "its own gate: most runs open no PR"],
        ["Claude compat fixer", 3, 2, "its PRs merge", "one open PR pauses the loop"],
        ["Task generator", 3, -1, "its samples merge", "token cost: most of the fleet's tokens"],
      ].forEach(([who, reach, limit, got, why], r) => {
        const row = el("div", "row", el("span", "who", who), el("i", "trk"), el("i", "end"), el("i", "lim"), el("span", "note reach", got), el("span", "note limit", why));
        row.style.top = `${44 + r * 56}px`;
        row.style.setProperty("--to", `${X[reach]}px`);
        if (limit < 0) row.classList.add("cost");
        else row.style.setProperty("--at", `${X[limit]}px`);
        row.style.setProperty("--i", r);
        map.append(row);
      });
      map.append(el("p", "key", "Qualitative stages. Each chapter slide shows the measured runs."));
      map.setAttribute("role", "img");
      map.setAttribute("aria-label", "Qualitative stage map. The rule miner never opens a PR; it reports missing tools. The header updater's PRs merge, but its own change gate means most runs open no PR. The Claude compatibility fixer's PRs merge, but one open PR pauses its loop at review. The task generator's samples reach merge; its limit is token cost, most of the fleet's tokens, which is not a stage.");
      const slides = window.CracktroDeck.deck()?.slides;
      // tiles show each chapter's settled heading: a slide whose heading changes per step is read at its last step, then reset
      const heading = s => {
        const h2 = s?.el.querySelector("h2")?.cloneNode(true);
        h2?.querySelectorAll("br").forEach(br => br.replaceWith(" "));
        return h2?.textContent.replace(/\s+/g, " ").trim();
      };
      const settled = s => {
        if (typeof s?.still !== "function" || typeof s.enter !== "function") return heading(s);
        s.still();
        const t = heading(s);
        s.enter(1);
        return t;
      };
      for (const li of head.querySelectorAll(".bh-row li")) {
        const t = li.querySelector(".bh-t"),
          h2 = settled(slides?.[+li.dataset.go]);
        if (!t || !h2) continue;
        li.title = li.title.replace(t.textContent, h2);
        t.textContent = h2;
      }
      head.classList.add("ct-impbh");
      head.querySelector(".bh-head").after(map);
      head.append(el("p", "ct-impbh-next", "Next: the fixer whose one open PR paused the loop."));
      const N = 3;
      let i = 0;
      const paint = () => (head.dataset.rs = String(i));
      const slide = slides?.find(s => s.el === head);
      if (slide)
        Object.assign(slide, {
          enter(dir = 1) { i = dir < 0 ? N : 0; paint(); },
          steps: () => [i, N],
          onNext() { if (i >= N) return false; i++; paint(); return true; },
          onPrev() { if (i <= 0) return false; i--; paint(); return true; },
        });
      else i = N;
      paint();
    }
  }

  // #rig-keeps-itself-running header: what each ops agent did, what came of it, then (accent) the setup around the agent
  // that decided it, and release to the chapter tiles. Every number comes from DATA, the same source as the chapter slides.
  {
    const head = [...document.querySelectorAll("section.slide.bh")].find(s => s.querySelector(".bh-mrow.on .bh-ml")?.textContent === BANDS.ops[0]);
    if (head) {
      const el = (tag, cls, ...kids) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        n.append(...kids);
        return n;
      };
      const sub = head.querySelector(".bh-sub"),
        key = "Permissions, triggers, feedback and scope",
        at = sub.textContent.indexOf(key);
      if (at >= 0) sub.replaceChildren(sub.textContent.slice(0, at), el("em", "", key), sub.textContent.slice(at + key.length));
      const { repair, reviewer, clusters, release } = DATA.wf;
      const [fix, refused] = repair.rejected.reduce((a, b) => (b[1] > a[1] ? b : a));
      const week = clusters.runsByDay.filter(r => r[1] === 49).map(r => r[3]);
      const verdicts = clusters.runsByDay.filter(r => r[1] === 49).filter(r => (clusters.reports.find(x => x[1] === r[0]) || [])[2] !== "pending").length;
      const bills = release.perRun.filter(r => r[2]).map(r => r[2]);
      const spread = Math.max(...bills) - Math.min(...bills);
      const rows = [
        ["Repair loop", "pushes a fix", `one fix refused ${refused} times`, "Permission", ": no workflows permission"],
        ["Reviewer", `writes a ${Math.round(reviewer.reviewMinutes)}-minute review`, `${reviewer.skipped} of ${reviewer.ran} reviews dropped`, "Trigger", ": on ready, but PRs merge in seconds"],
        ["PR clusters", "tries a new strategy daily", `${week.length} strategies, no winner`, "Feedback", `: ${verdicts ? `${verdicts} of ${week.length}` : "no"} report got a verdict`],
        ["Release train", "picks the next version", `${bills.length} releases within ${spread.toLocaleString("en-US")} tokens`, "Scope", ": one turn, one string"],
      ];
      const map = el("div", "ct-opsbh-map", el("span", "ax", ""), el("span", "ax", "The agent"), el("span", "ax c3", "Outcome"), el("span", "ax c4", "Set by"));
      rows.forEach(([who, did, got, lim, why], r) => {
        const g = el("span", "got", got),
          s = el("span", "set", el("b", "", lim), why);
        g.style.setProperty("--i", r);
        s.style.setProperty("--i", r);
        map.append(el("span", "who", who), el("span", "did", did), g, s);
      });
      map.append(el("p", "key", "gh aw logs, Nov 8 – Dec 7, 2026. Headers summarise; each chapter shows its measured runs."));
      map.setAttribute("role", "img");
      map.setAttribute(
        "aria-label",
        `Four operations loops. The repair loop pushes fixes; one fix was refused ${refused} times because its token lacks the workflows permission. The reviewer writes a ${Math.round(reviewer.reviewMinutes)}-minute review; ${reviewer.skipped} of ${reviewer.ran} reviews were dropped because it triggers on ready for review and most pull requests merged seconds later. PR clusters tries a new strategy each day; ${verdicts ? `${verdicts} of ${week.length}` : "none"} of its ${week.length} December reports got a verdict, so no strategy wins. The release train picks the next version; ${bills.length} releases within ${spread.toLocaleString("en-US")} tokens, because its scope is one turn and one string.`
      );
      const slides = window.CracktroDeck.deck()?.slides;
      // tiles name the loop only; the chapter's heading carries its numbers
      const names = { "repair-loop": "Repair loop", reviewer: "Reviewer", "pr-clusters": "PR clusters", "release-train": "Release train" };
      const list = window.CracktroDeck.deck()?.list();
      for (const li of head.querySelectorAll(".bh-row li")) {
        const t = li.querySelector(".bh-t"),
          name = names[list?.[+li.dataset.go]?.id];
        if (!t || !name) continue;
        li.title = li.title.replace(t.textContent, name);
        t.textContent = name;
      }
      head.classList.add("ct-opsbh");
      head.querySelector(".bh-head").after(map);
      const N = 3;
      let i = 0;
      const paint = () => (head.dataset.rs = String(i));
      const slide = slides?.find(s => s.el === head);
      if (slide)
        Object.assign(slide, {
          enter(dir = 1) { i = dir < 0 ? N : 0; paint(); },
          steps: () => [i, N],
          onNext() { if (i >= N) return false; i++; paint(); return true; },
          onPrev() { if (i <= 0) return false; i--; paint(); return true; },
        });
      else i = N;
      paint();
    }
  }
  // #the-fleet: a run receipt cannot stand in for the evidence of what happened to its output.
  {
    const { h, evidence } = window.CracktroDeck;
    const deck = window.CracktroDeck.deck();
    const slide = deck.slides.find(s => s.id === BANDS.fleet[2]);
    if (slide) {
      const head = slide.el;
      const { accepted, items } = DATA.adoption;
      const proof = evidence({
        kind: "markdown",
        title: "Fleet adoption baseline",
        file: "cracktro/refresh/aw-fleet.md",
        first: 67,
        lines: ["Baseline (snapshot 2026-12-08):", "", "| Figure | Value |", "|---|---|", "| runs / successful | 506 / 209 |", "| tokens / Actions minutes / run time | 40,473,487 / 3,608 / 55.8 h |", "| outage runs (Install GitHub Copilot CLI) | 90 |", "| adoption items / accepted / human-verified / rejected / pending | 85 / 31 / 21 / 33 / 15 |", "| Task Generator tokens | 28,082,202 in 12 runs |"],
        mark: [74],
        href: "https://github.com/githubnext/rig/blob/6f33177b09f705a1a0dbe47bf098d2c4588f378d/cracktro/refresh/aw-fleet.md?plain=1#L67-L75",
        note: `Measured: gh aw logs --adoption. ${items} tracked outputs, ${accepted} accepted; tracking began November 24 and ends December 7, 2026 UTC; snapshot ${DATA.snapshot}. Kept means accepted in adoption tracking, not proof of readership or usefulness. Other chapters use different populations: hand-offs follows four report-to-release chains; guardrails counts publish-time checks. The receipts compare questions, not sequential stages or a shared denominator.`,
      });
      proof.setAttribute("aria-label", "Show evidence: fleet adoption baseline");
      const questions = [
        h("div", { class: "ct-fleetbh-question" }, h("b", {}, "Someone to act?"), h("span", {}, "Ownership and timing")),
        h("div", { class: "ct-fleetbh-question" }, h("b", {}, "Allowed to publish?"), h("span", {}, "Authority and freshness")),
      ];
      const yieldRow = h("div", { class: "ct-fleetbh-yield" },
        h("strong", {}, `${accepted} of ${items}`, h("span", {}, " outputs kept")),
        h("div", { class: "ct-fleetbh-share", role: "img", "aria-label": `Proportional bar: ${accepted} kept outputs out of ${items} tracked outputs; full width represents all ${items}.` },
          h("span", { style: `width: ${100 * accepted / items}%` })),
        h("p", {}, "Measured · gh aw logs --adoption · Nov 24 - Dec 7, 2026 UTC", proof)
      );
      const receipts = h("div", { class: "ct-fleetbh-receipts" },
        h("article", { class: "ct-fleetbh-receipt" },
          h("h3", {}, "Run receipt"), h("div", { class: "ct-fleetbh-stamp" }, "FINISHED"),
          h("p", {}, "The execution ended.")
        ),
        h("article", { class: "ct-fleetbh-receipt" },
          h("h3", {}, "After the run"), questions, yieldRow)
      );
      const limit = h("p", { class: "ct-fleetbh-limit" });
      const row = head.querySelector(".bh-row");
      const names = {
        handoffs: "Agents worked minutes; hand-offs waited hours for a person",
        guardrails: "Guardrails checked authority, not usefulness",
        results: `${accepted} of ${items} outputs were kept; most rejections were yesterday's reports`,
      };
      for (const tile of row.children) {
        const label = tile.querySelector(".bh-t");
        const name = names[deck.slides[+tile.dataset.go]?.id];
        if (!label || !name) continue;
        tile.title = tile.title.replace(label.textContent, name);
        label.textContent = name;
      }
      head.classList.add("ct-fleetbh");
      head.querySelector(".bh-head").after(receipts);
      head.append(limit);
      const last = 3;
      let step = 0;
      const show = next => {
        step = next;
        head.dataset.rs = String(step);
        questions.forEach(question => { question.hidden = step < 1; });
        yieldRow.hidden = step !== 2;
        receipts.hidden = step === last;
        row.hidden = step !== last;
        limit.textContent = step === last
          ? "Actions, issues, gh aw logs: fleet Nov 8-Dec 7; adoption Nov 24-Dec 7, 2026 UTC. Kept is not proof of use."
          : step === 2
            ? "Different questions, not a funnel. Kept records acceptance, not proof of use."
            : "Different questions, not a funnel. Each chapter follows its own population.";
      };
      Object.assign(slide, {
        notes: `What: Compare a run receipt with evidence about its output. Ask about ownership and timing, then publishing authority and freshness, in chapter order. The peak is ${accepted} of ${items} tracked outputs kept, measured by gh aw logs --adoption, November 24 to December 7, 2026 UTC, snapshot ${DATA.snapshot}. The bar's full width is all ${items} tracked outputs; the accent length is the ${accepted} accepted outputs, not the share of successful runs.\nWhy: Hand-offs waited on a person; authority and freshness gates did not judge usefulness; acceptance is not proof of use. These are separate chapter populations, not a measured funnel.\nWhen: Release to the three chapter headings to inspect their evidence. The finale synthesizes the same distinction without claiming an untested fix.`,
        enter(dir) { show(dir < 0 ? last : 0); },
        steps: () => [step, last],
        onNext() { if (step >= last) return false; show(step + 1); return true; },
        onPrev() { if (step <= 0) return false; show(step - 1); return true; },
      });
      show(0);
    }
  }
})();
