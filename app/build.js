// 교무수첩 화면(apps-script/index.html)을 Firebase 버전(app/index.html)으로 만듦
// 화면 코드는 그대로 두고, 서버를 부르는 call() 한 줄만 Firebase 쪽(backend.js)으로 바꿈
// 쓰는 법: node app/build.js   (apps-script/index.html 을 고친 뒤 다시 실행)
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "..", "..", "apps-script", "index.html"), out = path.join(__dirname, "index.html");
let s = fs.readFileSync(src, "utf8");
const swap = (a, b) => { if (!s.includes(a)) throw new Error("못 찾음: " + a.slice(0, 60)); s = s.replace(a, b); };
swap("const call = (fn, ...args) => new Promise((res, rej) => google.script.run.withSuccessHandler(res).withFailureHandler(rej)[fn](...args));",
  "const call = (fn, ...args) => window.fbCall(fn, ...args); // Firebase 버전 (backend.js)");
swap('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">\n<title>나의 교무수첩</title>\n<link rel="icon" type="image/svg+xml" href="icon.svg">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="apple-mobile-web-app-title" content="교무수첩">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="theme-color" content="#26402e">');
const V = "10.14.1", head = [
  `<script src="https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js"></script>`,
  `<script src="https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js"></script>`,
  `<script src="https://www.gstatic.com/firebasejs/${V}/firebase-firestore-compat.js"></script>`,
  // 고칠 때마다 주소가 달라져서 브라우저가 예전 backend.js 를 쓰지 않게
  `<script src="backend.js?v=${require("crypto").createHash("sha1").update(fs.readFileSync(path.join(__dirname, "backend.js"))).digest("hex").slice(0, 8)}"></script>`,
  `<style>
#fbGate{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:var(--desk)}
#fbGate .fbbox{background:var(--paper);border-radius:22px;padding:36px 32px;text-align:center;box-shadow:0 18px 40px -24px rgba(20,40,25,.35);max-width:340px}
#fbGate h1{color:var(--accent);margin:0 0 6px}#fbGate .fbmsg{color:var(--muted);margin:0 0 18px;word-break:keep-all}#fbGate .fbalt{margin:14px 0 0}
#fbImport{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:70;display:flex;gap:14px;align-items:center;max-width:min(640px,calc(100vw - 24px));
  padding:12px 14px 12px 18px;border-radius:16px;background:var(--forest);color:#fff;box-shadow:0 12px 30px -12px rgba(0,0,0,.45)}
#fbImport small{opacity:.8}#fbImport .btn{flex:none}
#fbReauth{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:80;display:flex;gap:12px;align-items:center;padding:10px 12px 10px 18px;border-radius:999px;background:var(--forest);color:#fff;box-shadow:0 12px 30px -12px rgba(0,0,0,.45);font-size:.86rem;max-width:calc(100vw - 24px)}
#fbReauth .btn{flex:none}
</style>`].join("\n");
// 새 버전 알림: 브라우저·설치한 앱이 예전 화면을 붙들고 있으면(최대 10분 넘게) 새 버전이 나온 걸 알려 주고 [새로고침]
const upd = `<script>
(() => { const MINE = "__APPVER__";
  const check = async () => { try{ const v = (await (await fetch("version.json?t=" + Date.now(), { cache:"no-store" })).json()).v;
    if(v && v !== MINE && !document.getElementById("appUpd")){ const b = document.createElement("div"); b.id = "appUpd";
      b.innerHTML = '<span>교무수첩 새 버전이 나왔어요.</span> <button class="btn" type="button">새로고침</button>';
      b.querySelector("button").onclick = () => location.reload(); document.body.append(b); } }catch{} };
  setInterval(check, 5 * 60000); document.addEventListener("visibilitychange", () => { if(!document.hidden) check(); }); setTimeout(check, 5000); })();
</script>
<style>#appUpd{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:90;display:flex;gap:12px;align-items:center;padding:8px 10px 8px 16px;border-radius:999px;background:var(--forest);color:#fff;box-shadow:0 12px 30px -12px rgba(0,0,0,.45);font-size:.88rem;max-width:calc(100vw - 24px)}#appUpd .btn{flex:none}</style>`;
swap('<script id="errTrap">', head + "\n" + upd + '\n<script id="errTrap">');
const ver = require("crypto").createHash("sha1").update(s).digest("hex").slice(0, 10);
s = s.replace("__APPVER__", ver);
fs.writeFileSync(path.join(__dirname, "version.json"), JSON.stringify({ v:ver }));
fs.writeFileSync(out, s);
console.log("만들었어요:", out, Math.round(s.length / 1024) + "KB");
