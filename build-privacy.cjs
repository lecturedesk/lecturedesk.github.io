// Builds privacy.html from the privacy notice packaged in the released app, so the hosted
// notice always matches what ships. Usage: node build-privacy.cjs <path to PRIVACY.md>
const fs = require('fs'), path = require('path');
// Pass the released privacy file. Its four sibling documents are required.
const root=path.dirname(path.resolve(process.argv[2] || '../source/store/PRIVACY.md'));
const documents=[
  ['privacy','PRIVACY','Privacy','How Lecture Desk handles recordings, notes, accounts and website data.'],
  ['terms','TERMS','Terms of service','Your rights and responsibilities when using Lecture Desk Cloud.'],
  ['billing','BILLING','Billing and refunds','Free trials, renewals, cancellation and refund requests on Windows.'],
  ['acceptable-use','ACCEPTABLE-USE','Acceptable use','Recording permission, course rules and reporting a concern.'],
  ['licenses','NOTICES','Licenses','Third-party software notices and source information.'],
];
for(const [slug,file,label,description] of documents){
const source=fs.readFileSync(path.join(root,file+'.md'),'utf8').replace(/\r\n/g,'\n');
const nav=documents.map(([id,,name])=>'<a '+(id===slug?'aria-current="page" ':'')+'href="'+id+'.html">'+name+'</a>').join('');
const toc=[];
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = text => escape(text)
  .replace(/https:\/\/[^\s<>]+[a-zA-Z0-9/]/g, url=>'<a href="'+url+'">'+url+'</a>')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\b([\w.+-]+@[\w-]+\.[\w.]+\w)\b/g, '<a href="mailto:$1">$1</a>');
const blocks = source.trim().split(/\n{2,}/), out = [];
let title = 'Privacy notice', updated = '';
for (const block of blocks) {
  if (block.startsWith('# ')) { title = block.slice(2).trim(); continue; }
  if (/^Updated /.test(block)) { updated = block.trim(); continue; }
  if (block.startsWith('## ')) { const section=inline(block.slice(3).trim()),id='section-'+(toc.length+1);
    toc.push('<a href="#'+id+'">'+section+'</a>');
    out.push('<h2 id="'+id+'">'+section+'</h2>'); continue; }
  if (/^- /m.test(block) && block.split('\n').every(line => /^- |^\s+\S/.test(line))) {
    const items = block.split(/\n(?=- )/).map(item => `<li>${inline(item.replace(/^- /, '').replace(/\n\s+/g, ' '))}</li>`);
    out.push(`<ul>${items.join('')}</ul>`); continue;
  }
  out.push(`<p>${inline(block.replace(/\n/g, ' '))}</p>`);
}
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${label} · Lecture Desk</title>
<meta name="description" content="${description}">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v=${process.env.ASSET_VERSION || '0718'}">
</head>
<body class="doc">
<header class="nav scrolled"><div class="wrap nav-inner"><a class="brand" href="index.html"><picture><source srcset="img/icon-light-512.png" media="(prefers-color-scheme: dark)"><img src="img/icon-512.png" alt="" width="30" height="30"></picture>Lecture Desk</a><a class="btn btn-sm btn-ink" href="index.html#download">Download</a></div></header>
<main class="wrap legal-page">
<aside><nav aria-label="Policies">${nav}<a href="mac-privacy.html">Mac privacy</a></nav></aside>
<article class="prose">
<h1>${inline(title)}</h1>
${updated ? `<p class="updated">${inline(updated)}</p>` : ''}
<details class="on-this-page"><summary>On this page</summary><nav aria-label="On this page">${toc.join('')}</nav></details>
${out.join('\n')}
<p class="policy-contact">Questions? <a href="mailto:support@lecturedesk.app">support@lecturedesk.app</a></p>
</article>
</main>
<footer class="footer"><div class="wrap footer-inner"><a class="brand" href="index.html"><picture><source srcset="img/icon-light-512.png" media="(prefers-color-scheme: dark)"><img src="img/icon-512.png" alt="" width="24" height="24"></picture>Lecture Desk</a><nav aria-label="Footer"><a href="index.html">Home</a><a href="index.html#download">Download</a></nav></div></footer>
<!-- Cloudflare Web Analytics -->
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "921ff24a50234cefb9988601a2157764"}'></script>
<!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, slug+'.html'), html);
console.log(JSON.stringify({ title, updated, blocks: out.length }));

}
