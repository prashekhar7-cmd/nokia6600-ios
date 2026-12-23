(function () {
  var q = new URLSearchParams(location.search);
  var isEmbed = q.get('embed') === '1';

  if (isEmbed) {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.classList.add('embed-6600');
      var st = document.createElement('style');
      st.textContent = [
        'body.embed-6600 { margin:0!important; padding:0!important; overflow:hidden!important; }',
        // Embedded player (run.html): full-bleed Symbian screen inside the Nokia 6600 LCD bezel
        'body.embed-6600.player-body { background:#000!important; height:100vh!important; width:100vw!important; }',
        'body.embed-6600.player-body .player-bar { display:none!important; }',
        'body.embed-6600.player-body #keypad { display:none!important; }',
        'body.embed-6600.player-body .player-stage { position:fixed!important; inset:0!important; width:100vw!important; height:100vh!important; padding:0!important; margin:0!important; display:flex!important; align-items:center!important; justify-content:center!important; background:#000!important; }',
        'body.embed-6600.player-body #canvas { width:100%!important; height:100%!important; max-width:100vw!important; max-height:100vh!important; object-fit:contain!important; image-rendering:pixelated!important; }',
        // Embedded library/installer (index.html): compact phone-width layout (270x319)
        'body.embed-6600 .desktop-rail, body.embed-6600 .tab-bar { display:none!important; }',
        'body.embed-6600 .top-app-bar { padding:4px 8px!important; min-height:34px!important; gap:6px!important; }',
        'body.embed-6600 .top-bar-status { font-size:10px!important; padding:2px 6px!important; max-width:170px!important; white-space:nowrap!important; overflow:hidden!important; text-overflow:ellipsis!important; }',
        'body.embed-6600 .top-bar-large-title { font-size:17px!important; }',
        'body.embed-6600 .main-content, body.embed-6600 main { padding:6px!important; margin:0!important; max-width:100%!important; height:100vh!important; overflow-y:auto!important; box-sizing:border-box!important; }',
        'body.embed-6600 .section-card { border-radius:10px!important; margin-bottom:8px!important; padding:10px!important; }',
        'body.embed-6600 .empty-state { padding:14px 8px!important; font-size:11px!important; }',
        'body.embed-6600 .empty-state .big { font-size:24px!important; margin-bottom:6px!important; }',
        'body.embed-6600 .btn { padding:7px 10px!important; font-size:12px!important; }',
        // Bottom action/firmware sheets: compact & scrollable inside the 176:208 LCD
        'body.embed-6600 .sheet-overlay { padding:6px!important; align-items:flex-end!important; }',
        'body.embed-6600 .sheet { width:100%!important; max-height:calc(100vh - 12px)!important; overflow-y:auto!important; -webkit-overflow-scrolling:touch!important; padding:8px 10px 10px!important; border-radius:14px!important; box-sizing:border-box!important; }',
        'body.embed-6600 .sheet-handle { width:28px!important; height:3px!important; margin:0 auto 6px!important; }',
        'body.embed-6600 .sheet-title { font-size:14px!important; margin:0 0 4px!important; }',
        'body.embed-6600 .sheet-desc { font-size:10.5px!important; line-height:1.35!important; margin:0 0 8px!important; }',
        'body.embed-6600 .sheet-item { padding:8px 6px!important; font-size:11.5px!important; }',
        'body.embed-6600 .drop-zone { padding:8px 6px!important; margin:6px 0!important; font-size:11px!important; border-radius:9px!important; }',
        'body.embed-6600 .sheet-cancel { margin-top:6px!important; padding:8px!important; font-size:12px!important; }'
      ].join('\n');
      document.head.appendChild(st);
    });
  }

  // Forward physical/SVG Nokia 6600 keypad, soft keys, wing keys & chrome joystick to EKA2L1
  var KEY_TO_EKA = {
    UP: 'UP', DOWN: 'DOWN', LEFT: 'LEFT', RIGHT: 'RIGHT',
    OK: 'OK', SOFT1: 'LSK', SOFT2: 'RSK',
    CALL: 'CALL', END: 'END', CLEAR: 'CLEAR', MENU: 'MENU',
    STAR: 'STAR', HASH: 'HASH',
    '0': 'D0', '1': 'D1', '2': 'D2', '3': 'D3', '4': 'D4',
    '5': 'D5', '6': 'D6', '7': 'D7', '8': 'D8', '9': 'D9'
  };
  var FALLBACK_SCANS = {
    EDIT: 18 // EStdKeyLeftShift (Nokia pencil/edit key)
  };

  function resolveScan(key) {
    if (FALLBACK_SCANS[key]) return FALLBACK_SCANS[key];
    var kname = KEY_TO_EKA[key];
    if (!kname || typeof window.EKA2L1 === 'undefined' || !window.EKA2L1.keys) return 0;
    return window.EKA2L1.keys[kname] || 0;
  }

  window.addEventListener('message', function (ev) {
    var msg = ev && ev.data;
    if (!msg || msg.type !== 'n6600-key') return;
    if (typeof window.EKA2L1 === 'undefined' || !window.EKA2L1.ready || !window.EKA2L1.sendKey) return;
    var scan = resolveScan(msg.key);
    if (!scan) return;
    window.EKA2L1.sendKey(scan, msg.down ? 1 : 0);
  });
})();
