#!/usr/bin/env node
'use strict';

/* lilingbo 的个人空间 · 零依赖静态构建脚本
 * 读取 content/posts/*.md，生成 dist/ 全部可部署产物，并同步根页面。
 * 用法：node build.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const BASE = 'https://lilingbo721.github.io/';
const SITE = 'lilingbo 的个人空间';
const AUTHOR = 'lilingbo';
const YEAR = '2026';

const CATEGORIES = {
  '专业技术': ['电子技术', '单片机与嵌入式', '仿真与计算', '编程语言', '建站与网页'],
  '业余爱好': ['旅行游记', '摄影与近摄', '读书与观影', '科技史与历史']
};
const ALL_SECTIONS = Object.keys(CATEGORIES).reduce(function (acc, cat) {
  return acc.concat(CATEGORIES[cat]);
}, []);

const SEO = {
  index: {
    title: SITE,
    description: '电子技术、单片机与嵌入式、仿真计算、编程与建站的技术笔记，也记录旅行、摄影与读书；附电阻色环、RC 截止频率等纯本地计算工具，文章以 Markdown 推送后自动上线。',
    canonical: BASE
  },
  posts: {
    title: '全部文章 · ' + SITE,
    description: '按专业技术（电子技术、单片机与嵌入式、仿真与计算、编程语言、建站与网页）与业余爱好两大类浏览全部文章，支持按栏目、标签与关键词筛选。',
    canonical: BASE + 'posts.html'
  },
  archive: {
    title: '归档 · ' + SITE,
    description: '按年份浏览 lilingbo 的个人空间全部文章，包含电子技术、嵌入式、仿真计算与编程等技术笔记及业余观察记录。',
    canonical: BASE + 'archive.html'
  },
  tools: {
    title: '工具与计算 · ' + SITE,
    description: '纯本地运行的电子计算小工具，包含电阻色环读数与误差、RC 低通截止频率，以及分压、LED 限流等常用计算，打开即用，不上传任何数据。',
    canonical: BASE + 'tools.html'
  },
  about: {
    title: '关于 · ' + SITE,
    description: '关于本站的定位、栏目结构、Markdown 自动发布流程与 RSS 订阅方式：纯静态文件托管于 GitHub Pages，无服务器与数据库。',
    canonical: BASE + 'about.html'
  }
};

const TOOLS = [
  {
    slug: 'resistor', name: '电阻色环计算器', homeDesc: '五环读数与误差范围', cardDesc: '五环读数与误差范围',
    title: '电阻色环计算器 · ' + SITE,
    description: '按五环或四环颜色计算电阻阻值、倍率与标准误差档，附标准色码对照与手算示例，纯本地计算。'
  },
  {
    slug: 'rc-filter', name: 'RC 截止频率计算器', homeDesc: '低通滤波 f = 1/(2πRC)', cardDesc: '低通滤波 f = 1/(2πRC)',
    title: 'RC 截止频率计算器 · ' + SITE,
    description: '按电阻 R 与电容 C 计算一阶 RC 低通截止频率 f_c = 1/(2πRC)，支持 kΩ 与 µF 单位，附手算核对示例。'
  },
  {
    slug: 'voltage-divider', name: '分压电阻计算器', homeDesc: '输入电压与上下拉电阻分压', cardDesc: '求分压输出与分压比',
    title: '分压电阻计算器 · ' + SITE,
    description: '按输入电压与上下拉电阻计算分压输出、分压比与功率，附两组手算核对示例，纯本地计算，不上传数据。'
  },
  {
    slug: 'led-resistor', name: 'LED 限流电阻', homeDesc: '由 Vs、Vf 与电流求限流阻值', cardDesc: '求限流阻值与耗散功率',
    title: 'LED 限流电阻计算器 · ' + SITE,
    description: '由供电电压、LED 正向压降与目标电流计算串联限流电阻及耗散功率，附手算示例，纯本地计算，不上传数据。'
  },
  {
    slug: 'ohm-law', name: '欧姆定律与功率', homeDesc: 'V = IR，任意两项求第三项', cardDesc: '电压、电流、电阻与功率换算',
    title: '欧姆定律与功率计算器 · ' + SITE,
    description: '在电压、电流、电阻任意两项之间换算第三项并计算功率 V = IR、P = VI，附手算示例，纯本地计算，不上传数据。'
  },
  {
    slug: 'capacitor-code', name: '电容标称读数', homeDesc: '三位数字码与误差字母换算', cardDesc: '数字码换算 pF/nF/µF',
    title: '电容标称读数计算器 · ' + SITE,
    description: '按 IEC 60062 常见三位数字码与误差字母换算电容标称容值、pF/nF/µF 单位与允许范围，纯本地计算，不上传数据。'
  }
];

/* ---------- 通用工具 ---------- */
function e(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function u(p) { return BASE + p; }
function q(s) { return encodeURIComponent(s); }
function write(rel, content) {
  const full = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  // 同步到工程根目录，保证本地直接打开根页面也可见最新内容
  const rootFull = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(rootFull), { recursive: true });
  fs.writeFileSync(rootFull, content, 'utf8');
}
function copyToDist(rel) {
  const src = path.join(ROOT, rel);
  const dest = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
function copyDirToDist(rel) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) return;
  const dest = path.join(DIST, rel);
  fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src).forEach(function (name) {
    const s = path.join(src, name), d = path.join(dest, name);
    if (fs.statSync(s).isDirectory()) {
      fs.mkdirSync(d, { recursive: true });
      fs.readdirSync(s).forEach(function (n) { fs.copyFileSync(path.join(s, n), path.join(d, n)); });
    } else {
      fs.copyFileSync(s, d);
    }
  });
}
function fail(msg) {
  console.error('[build.js] 错误：' + msg);
  process.exit(1);
}

/* ---------- front matter 解析与校验 ---------- */
function parseFrontMatter(raw, file) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  if (lines[0].trim() !== '---') fail(file + '：缺少 front matter 起始分隔符 ---');
  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') { end = i; break; }
  }
  if (end === -1) fail(file + '：缺少 front matter 结束分隔符 ---');
  const meta = {};
  for (let i = 1; i < end; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (!m) fail(file + '：front matter 第 ' + (i + 1) + ' 行格式非法：' + line);
    const key = m[1];
    let val = m[2].trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      const inner = val.slice(1, -1).trim();
      meta[key] = inner === '' ? [] : inner.split(',').map(function (x) {
        return x.trim().replace(/^["']|["']$/g, '');
      }).filter(Boolean);
    } else if (val === 'true' || val === '"true"') {
      meta[key] = true;
    } else if (val === 'false' || val === '"false"') {
      meta[key] = false;
    } else if (val === '' || val === '~' || val === 'null') {
      meta[key] = '';
    } else {
      meta[key] = val.replace(/^["']|["']$/g, '');
    }
  }
  // 兼容 PRD v1.0 别名并归一
  if (meta.subcategory !== undefined) {
    if (meta.section !== undefined && meta.section !== meta.subcategory) {
      fail(file + '：subcategory 与 section 同时出现且取值不同');
    }
    meta.section = meta.subcategory;
    delete meta.subcategory;
  }
  if (meta.summary !== undefined) {
    if (meta.excerpt !== undefined && meta.excerpt !== meta.summary) {
      fail(file + '：summary 与 excerpt 同时出现且取值不同');
    }
    meta.excerpt = meta.summary;
    delete meta.summary;
  }
  return { meta: meta, body: lines.slice(end + 1).join('\n') };
}

function loadPosts() {
  const dir = path.join(ROOT, 'content', 'posts');
  if (!fs.existsSync(dir)) fail('缺少 content/posts/ 目录');
  const files = fs.readdirSync(dir).filter(function (f) { return f.endsWith('.md'); }).sort();
  const posts = [];
  const slugs = {};
  const titles = {};
  files.forEach(function (file) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const parsed = parseFrontMatter(raw, file);
    const meta = parsed.meta;
    if (meta.draft === true) return; // draft: true 不进入任何产物
    const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    if (!/^[a-z0-9-]+$/.test(slug)) fail(file + '：文件名须为 YYYY-MM-DD-英文短名.md，当前 slug 非法：' + slug);
    ['title', 'date', 'category', 'section', 'excerpt'].forEach(function (k) {
      if (!meta[k] || typeof meta[k] !== 'string') fail(file + '：缺少必填字段 ' + k);
    });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) fail(file + '：date 须为 YYYY-MM-DD');
    if (Object.keys(CATEGORIES).indexOf(meta.category) === -1) {
      fail(file + '：非法 category「' + meta.category + '」，仅允许：' + Object.keys(CATEGORIES).join('、'));
    }
    if (ALL_SECTIONS.indexOf(meta.section) === -1 || CATEGORIES[meta.category].indexOf(meta.section) === -1) {
      fail(file + '：非法 section「' + meta.section + '」，须属于「' + meta.category + '」下的固定栏目');
    }
    if (!Array.isArray(meta.tags) || meta.tags.length === 0) fail(file + '：tags 须为非空数组');
    if (slugs[slug]) fail(file + '：slug 重复：' + slug);
    if (titles[meta.title]) fail(file + '：标题重复：' + meta.title);
    slugs[slug] = true;
    titles[meta.title] = true;
    posts.push({
      slug: slug, file: file, title: meta.title, date: meta.date,
      category: meta.category, section: meta.section,
      series: typeof meta.series === 'string' ? meta.series : '',
      tags: meta.tags, excerpt: meta.excerpt,
      body: parsed.body, url: 'posts/' + slug + '.html'
    });
  });
  posts.sort(function (a, b) {
    return a.date === b.date ? (b.file < a.file ? -1 : 1) : (a.date < b.date ? 1 : -1);
  });
  return posts;
}

/* ---------- 轻量 Markdown 解析（不执行任意代码，输出转义） ---------- */
const ALLOWED_TAGS = ['sub', 'sup', 'br'];
function renderInline(text) {
  const codes = [];
  let s = e(text.replace(/\r\n/g, '\n'));
  s = s.replace(/`([^`]+)`/g, function (_, code) {
    codes.push(code);
    return '\u0000CODE' + (codes.length - 1) + '\u0000';
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
    const clean = url.replace(/&amp;/g, '&');
    if (!/^(https?:\/\/|\.\.?\/|\/|#)/.test(clean)) return label;
    return '<a href="' + e(clean) + '">' + label + '</a>';
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  ALLOWED_TAGS.forEach(function (tag) {
    s = s.replace(new RegExp('&lt;(' + tag + ')&gt;', 'g'), '<$1>')
      .replace(new RegExp('&lt;/' + tag + '&gt;', 'g'), '</$1>');
  });
  s = s.replace(/\u0000CODE(\d+)\u0000/g, function (_, i) { return '<code>' + codes[Number(i)] + '</code>'; });
  return s;
}

/* 轻量构建期语法高亮：零依赖、先分词后转义，不执行任意代码 */
function highlightCode(raw, lang) {
  const l = (lang || '').toLowerCase();
  if (l === 'js' || l === 'javascript') {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|while|true|false|null|undefined|new|typeof|throw|try|catch)\b|\b(\d+(?:\.\d+)?)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(raw)) !== null) {
      out += e(raw.slice(last, m.index));
      const cls = m[1] ? 'tok-com' : m[2] ? 'tok-str' : m[3] ? 'tok-kw' : 'tok-num';
      out += '<span class="' + cls + '">' + e(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + e(raw.slice(last));
  }
  if (l === 'markdown' || l === 'md') {
    return raw.split('\n').map(function (line) {
      if (/^\s*#{1,6}\s/.test(line)) return '<span class="tok-kw">' + e(line) + '</span>';
      if (/^\s*(?:---+|\*\*\*+)\s*$/.test(line)) return '<span class="tok-com">' + e(line) + '</span>';
      const mm = line.match(/^(\s*(?:[-*+]|\d+\.)\s)(.*)$/);
      if (mm) return '<span class="tok-num">' + e(mm[1]) + '</span>' + e(mm[2]);
      return e(line);
    }).join('\n');
  }
  return e(raw);
}

function renderMarkdown(md) {
  const lines = md.replace(/<!--[\s\S]*?-->/g, '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const toc = [];
  let i = 0, para = [], listType = '', listItems = [], inFence = false, fenceLang = '', fenceLines = [];
  let h2Index = 0, h3Index = 0;

  function flushPara() {
    if (!para.length) return;
    out.push('<p>' + renderInline(para.join('\n')) + '</p>');
    para = [];
  }
  function flushList() {
    if (!listItems.length) return;
    out.push('<' + listType + '>' + listItems.map(function (x) { return '<li>' + renderInline(x) + '</li>'; }).join('') + '</' + listType + '>');
    listItems = []; listType = '';
  }
  function flushFence() {
    const label = fenceLang ? e(fenceLang) : '代码';
    out.push('<div class="code-block"><div class="code-bar"><span>' + label + '</span><button class="copy-btn" type="button" data-label="复制">复制</button></div><pre><code>' +
      highlightCode(fenceLines.join('\n'), fenceLang) + '</code></pre></div>');
    fenceLines = []; fenceLang = ''; inFence = false;
  }
  function isTableSep(line) { return /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(line); }
  function renderTable(header, rows) {
    const cells = function (line) {
      return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
    };
    const th = cells(header).map(function (c) { return '<th>' + renderInline(c) + '</th>'; }).join('');
    const tb = rows.map(function (r) {
      return '<tr>' + cells(r).map(function (c) { return '<td>' + renderInline(c) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<div class="table-wrap"><table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table></div>';
  }

  for (; i < lines.length; i++) {
    const line = lines[i];
    if (inFence) {
      if (/^\s*```/.test(line)) flushFence();
      else fenceLines.push(line);
      continue;
    }
    if (/^\s*```/.test(line)) {
      flushPara(); flushList();
      inFence = true;
      fenceLang = line.trim().replace(/^```/, '').trim();
      continue;
    }
    if (!line.trim()) { flushPara(); flushList(); continue; }
    let m;
    if ((m = line.match(/^(#{1,6})\s+(.+)$/))) {
      flushPara(); flushList();
      const level = m[1].length;
      const text = m[2].trim();
      let id = '';
      if (level === 2) { h2Index++; h3Index = 0; id = 'sec-' + h2Index; toc.push({ level: 2, id: id, text: text }); }
      else if (level === 3) { h3Index++; id = 'sec-' + h2Index + '-' + h3Index; toc.push({ level: 3, id: id, text: text }); }
      out.push('<h' + level + (id ? ' id="' + id + '"' : '') + '>' + renderInline(text) + '</h' + level + '>');
      continue;
    }
    if (/^\s*\|/.test(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      flushPara(); flushList();
      const header = line;
      const rows = [];
      i += 2;
      while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
      i--;
      out.push(renderTable(header, rows));
      continue;
    }
    if ((m = line.match(/^\s*([-*])\s+(.+)$/))) {
      flushPara();
      if (listType && listType !== 'ul') flushList();
      listType = 'ul'; listItems.push(m[2]); continue;
    }
    if ((m = line.match(/^\s*\d+\.\s+(.+)$/))) {
      flushPara();
      if (listType && listType !== 'ol') flushList();
      listType = 'ol'; listItems.push(m[1]); continue;
    }
    if (listType) flushList();
    if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      flushPara();
      const cap = m[1].trim(), src = m[2].trim();
      const safe = /^\.\.\/assets\/images\/[a-z0-9-]+\.(svg|png|jpe?g|webp)$/.test(src) || /^https:\/\/[^\s"']+$/.test(src);
      if (safe) {
        out.push('<figure class="post-figure"><img src="' + e(src) + '" alt="' + e(cap || '配图') + '" loading="lazy">' +
          (cap ? '<figcaption>' + e(cap) + '</figcaption>' : '') + '</figure>');
      } else {
        out.push('<p>' + e(cap || src) + '</p>');
      }
      continue;
    }
    if ((m = line.match(/^\s*>\s?(.*)$/))) {
      flushPara();
      out.push('<blockquote><p>' + renderInline(m[1]) + '</p></blockquote>');
      continue;
    }
    if (/^\s*(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
      flushPara(); out.push('<hr>'); continue;
    }
    para.push(line.trim());
  }
  flushPara(); flushList();
  if (inFence) flushFence();
  return { html: out.join('\n'), toc: toc };
}

/* ---------- 页面外壳 ---------- */
function head(meta, opts) {
  const prefix = opts.prefix || '';
  const ld = JSON.stringify(meta.jsonLd || {}, null, 2).replace(/</g, '\\u003c');
  const ogType = meta.ogType || 'website';
  let s = '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n';
  s += '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n';
  s += '<title>' + e(meta.title) + '</title>\n';
  s += '<meta name="description" content="' + e(meta.description) + '">\n';
  s += '<link rel="canonical" href="' + e(meta.canonical) + '">\n';
  s += '<meta property="og:site_name" content="' + e(SITE) + '">\n';
  s += '<meta property="og:locale" content="zh_CN">\n';
  s += '<meta property="og:type" content="' + ogType + '">\n';
  s += '<meta property="og:title" content="' + e(meta.title) + '">\n';
  s += '<meta property="og:description" content="' + e(meta.description) + '">\n';
  s += '<meta property="og:url" content="' + e(meta.canonical) + '">\n';
  if (meta.jsonLd) s += '<script type="application/ld+json">\n' + ld + '\n</script>\n';
  s += '<link rel="icon" href="' + prefix + 'favicon.svg" type="image/svg+xml">\n';
  s += '<link rel="alternate" type="application/rss+xml" title="' + e(SITE) + '" href="' + prefix + 'rss.xml">\n';
  s += '<link rel="stylesheet" href="' + prefix + 'assets/style.css">\n';
  s += '</head>\n<body id="top">\n';
  return s;
}

function header(active, prefix) {
  const nav = [
    { key: 'index', label: '首页', href: 'index.html' },
    { key: 'posts', label: '文章', href: 'posts.html' },
    { key: 'archive', label: '归档', href: 'archive.html' },
    { key: 'tools', label: '工具', href: 'tools.html' },
    { key: 'about', label: '关于', href: 'about.html' }
  ];
  return '<header class="site-header"><div class="wrap header-inner">\n' +
    '  <a class="brand" href="' + prefix + 'index.html"><span class="brand-mark"></span>' + e(SITE) + '</a>\n' +
    '  <nav class="nav" aria-label="主导航">' + nav.map(function (n) {
      return '<a href="' + prefix + n.href + '"' + (n.key === active ? ' class="active" aria-current="page"' : '') + '>' + n.label + '</a>';
    }).join('') + '</nav>\n</div></header>\n<main class="wrap">\n';
}

function footer(toolMode, prefix) {
  const left = toolMode ? '纯静态小工具 · 本地计算，不上传任何数据'
    : '用纯静态文件搭建 · 无需服务器 · 支持 RSS · © ' + YEAR + ' lilingbo';
  return '</main>\n<footer class="site-footer"><div class="wrap footer-inner">\n' +
    '  <span>' + e(left) + '</span>\n' +
    '  <div class="footer-links"><a href="' + prefix + 'rss.xml">RSS</a>' +
    (toolMode ? '' : '<a href="' + prefix + 'posts.html">全部文章</a>') +
    '<a href="' + prefix + 'tools.html">工具索引</a><a href="' + prefix + 'index.html">返回首页</a></div>\n' +
    '</div></footer>\n<script src="' + prefix + 'assets/app.js"></script>\n</body>\n</html>\n';
}

function shell(opts) {
  return head(opts.meta, opts) + header(opts.active, opts.prefix || '') + opts.body + footer(opts.toolMode, opts.prefix || '');
}

/* ---------- 列表行 ---------- */
function postRow(post) {
  const search = [post.title, post.excerpt, post.category, post.section].concat(post.tags).join(' ');
  return '<article class="post-row" data-post-row data-category="' + e(post.category) + '" data-section="' + e(post.section) +
    '" data-series="' + e(post.series) + '" data-tags="' + e(post.tags.join('|')) + '" data-search="' + e(search) + '">\n' +
    '  <div class="post-date">' + e(post.date) + '</div>\n' +
    '  <div class="post-main">\n' +
    '    <h2><a href="' + e(post.url) + '">' + e(post.title) + '</a></h2>\n' +
    '    <p class="post-excerpt">' + e(post.excerpt) + '</p>\n' +
    '    <div class="meta"><span class="cat' + (post.category === '业余爱好' ? ' warm' : '') + '">' + e(post.category) + '</span>' +
    '<span class="section-label">' + e(post.section) + '</span>' +
    (post.series ? '<span class="series-label">' + e(post.series) + '</span>' : '') +
    post.tags.map(function (t) { return '<span class="tag">' + e(t) + '</span>'; }).join('') + '</div>\n' +
    '  </div>\n</article>';
}

/* ---------- 首页 ---------- */
function homeHtml(posts) {
  const count = posts.length;
  const sectionsHtml = Object.keys(CATEGORIES).map(function (cat, idx) {
    const secCount = CATEGORIES[cat].reduce(function (n, s) {
      return n + posts.filter(function (p) { return p.category === cat && p.section === s; }).length;
    }, 0);
    const desc = cat === '专业技术' ? '电子技术、嵌入式、仿真、编程与建站笔记' : '旅行、摄影、读书与科技史记录';
    const links = CATEGORIES[cat].map(function (s) {
      const c = posts.filter(function (p) { return p.category === cat && p.section === s; }).length;
      return '<a href="posts.html?category=' + q(cat) + '&section=' + q(s) + '">' + e(s) + '<span>' + c + '</span></a>';
    }).join('');
    return '  <div class="card">\n' +
      '    <span class="card-tag' + (idx === 1 ? ' warm' : '') + '">0' + (idx + 1) + '</span>\n' +
      '    <h3><a href="posts.html?category=' + q(cat) + '">' + e(cat) + '</a></h3><p>' + e(desc) + '</p>\n' +
      '    <div class="section-list">' + links + '</div>\n' +
      '    <a class="card-foot" href="posts.html?category=' + q(cat) + '">共 ' + secCount + ' 篇 · 进入分类 →</a>\n  </div>';
  }).join('');

  const toolChips = TOOLS.map(function (t) {
    return '<a class="tool-chip" href="tools/' + t.slug + '.html">\n    <strong>' + e(t.name) + '</strong><span>' + e(t.homeDesc) + '</span><i aria-hidden="true">→</i>\n  </a>';
  }).join('');

  const body =
    '    <section class="hero">\n' +
    '      <div class="hero-main">\n' +
    '        <p class="hero-eyebrow">写技术笔记，也记业余观察</p>\n' +
    '        <h1>电子技术 · 旅行摄影 · 顺手做的工具</h1>\n' +
    '        <p class="hero-sub">技术笔记、业余观察与顺手做的小工具</p>\n' +
    '        <p class="hero-bio">这里存放电子技术、编程与建站方面的笔记，也记录旅行、摄影和读书。文章用 Markdown 写，推送后自动更新上线。</p>\n' +
    '        <div class="hero-actions">\n' +
    '          <a class="btn btn-primary" href="posts.html">阅读文章</a>\n' +
    '          <a class="btn" href="tools.html">打开小工具</a>\n' +
    '        </div>\n' +
    '      </div>\n' +
    '      <aside class="hero-side">\n' +
    '        <div class="hero-side-title">站点速览</div>\n' +
    '        <div class="hero-side-stats"><strong>' + count + '</strong> 篇文章 · <strong>' + TOOLS.length + '</strong> 个小工具 · <strong>2</strong> 个大类</div>\n' +
    '        <div class="epigram">Experience is something you don\'t get until just after you need it.</div>\n' +
    '      </aside>\n' +
    '    </section>\n' +
    '    <div class="wrap"><div class="notice"><span class="notice-tag">公告</span><span>文章已改用 Markdown 管理，推送到 main 后自动更新列表、归档与 RSS；页面里的小工具在浏览器本地计算，不上传数据。</span></div></div>\n' +
    '    <section class="section">\n' +
    '      <div class="section-head"><h2>分区导航</h2><a class="more" href="posts.html">全部文章 →</a></div>\n' +
    '      <div class="cards">\n' + sectionsHtml + '\n      </div>\n' +
    '    </section>\n' +
    '    <section class="section">\n' +
    '      <div class="section-head"><h2>在线工具</h2><a class="more" href="tools.html">工具索引 →</a></div>\n' +
    '      <div class="tool-strip">' + toolChips + '</div>\n' +
    '    </section>\n' +
    '    <section class="section">\n' +
    '      <div class="section-head"><h2>最新文章</h2><a class="more" href="archive.html">按年归档 →</a></div>\n' +
    '      <div class="filter-row home-cat-row" role="group" aria-label="按大类筛选">' +
    '<button type="button" class="home-cat-btn active" data-home-category="" aria-pressed="true">全部</button>' +
    '<button type="button" class="home-cat-btn" data-home-category="专业技术" aria-pressed="false">专业技术</button>' +
    '<button type="button" class="home-cat-btn" data-home-category="业余爱好" aria-pressed="false">业余爱好</button></div>\n' +
    // 首页「最新文章」最多展示 12 篇，完整列表见 posts.html
    '      <div class="post-list" data-home-list>' + (count ? posts.slice(0, 12).map(postRow).join('\n') : '<p class="empty">还没有文章，第一篇写完就会出现在这里。</p>') + '</div>\n' +
    '      <p class="empty" id="home-empty" style="display:none">没有匹配的文章。</p>\n' +
    '    </section>\n' +
    '    <section class="section">\n' +
    '      <div class="section-head"><h2>资料名录</h2></div>\n' +
    '      <ul class="info-list"><li><a href="https://github.com/lilingbo721">我的 GitHub</a><span>源码与仓库</span></li>' +
    '<li><a href="https://commonmark.org/help/">Markdown 语法速查</a><span>写作参考</span></li>' +
    '<li><a href="rss.xml">RSS 订阅</a><span>按 feed 获取更新</span></li>' +
    '<li><a href="about.html">发布手册</a><span>如何新增一篇文章</span></li></ul>\n' +
    '    </section>\n' +
    '  <section class="quotes"><div class="wrap"><div class="quotes-label">名言警句</div><ul><li>人之道，为而弗争</li><li>读万卷书，行万里路</li><li>宁静以致远，淡泊以明志</li></ul></div></section>\n';
  return shell({
    meta: Object.assign({}, SEO.index, { jsonLd: {
      '@context': 'https://schema.org', '@type': 'WebSite',
      name: SITE, url: u(''), inLanguage: 'zh-CN',
      publisher: { '@type': 'Person', name: AUTHOR }
    } }),
    active: 'index', prefix: '', body: body
  });
}

/* ---------- 文章列表页 ---------- */
function postsHtml(posts) {
  const tags = [];
  posts.forEach(function (p) { p.tags.forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); }); });
  const catBtns = ['', '专业技术', '业余爱好'].map(function (c) {
    return '<button type="button" class="cat-tab' + (c === '' ? ' active' : '') + '" data-category="' + e(c) + '" aria-pressed="' + (c === '' ? 'true' : 'false') + '">' + (c || '全部') + '</button>';
  }).join('');
  const sectionBtns = ['',].concat(ALL_SECTIONS).map(function (s) {
    let parent = '';
    Object.keys(CATEGORIES).forEach(function (c) { if (CATEGORIES[c].indexOf(s) !== -1) parent = c; });
    return '<button type="button" class="section-btn' + (s === '' ? ' active' : '') + '" data-section="' + e(s) + '" data-parent="' + e(parent) + '" aria-pressed="' + (s === '' ? 'true' : 'false') + '">' + (s || '全部栏目') + '</button>';
  }).join('');
  const tagBtns = '<button class="tag-btn active" data-tag-filter="" aria-pressed="true">全部标签</button>' +
    tags.map(function (t) { return '<button class="tag-btn" data-tag-filter="' + e(t) + '" aria-pressed="false">' + e(t) + '</button>'; }).join('');
  const body =
    '    <div class="page-head"><h1>全部文章</h1><p>共 ' + posts.length + ' 篇 · 按大类、栏目、标签或关键词筛选</p></div>\n' +
    '    <div class="filters">\n' +
    '      <div class="filter-row" id="cat-tabs" role="group" aria-label="按大类筛选">' + catBtns + '</div>\n' +
    '      <div class="filter-row" id="section-tabs" role="group" aria-label="按栏目筛选">' + sectionBtns + '</div>\n' +
    '      <label class="field" for="post-search">关键词筛选<input class="search-input" id="post-search" type="search" placeholder="搜索标题、摘要或标签…"></label>\n' +
    '      <div class="tag-filters" role="group" aria-label="按标签筛选">' + tagBtns + '</div>\n' +
    '    </div>\n' +
    '    <div class="post-list" id="all-post-list">' + (posts.length ? posts.map(postRow).join('\n') : '<p class="empty">还没有文章，等第一篇吧。</p>') + '</div>\n' +
    '    <p class="empty" id="filter-empty" style="display:none">没有符合条件的文章，试试放宽筛选条件。</p>\n';
  return shell({ meta: SEO.posts, active: 'posts', prefix: '', body: body });
}

/* ---------- 归档页 ---------- */
function archiveHtml(posts) {
  const years = [];
  posts.forEach(function (p) { const y = p.date.slice(0, 4); if (years.indexOf(y) === -1) years.push(y); });
  years.sort().reverse();
  const body = '    <div class="page-head"><h1>归档</h1><p>按年份浏览全部文章</p></div>\n' +
    (years.length ? years.map(function (y) {
      const items = posts.filter(function (p) { return p.date.slice(0, 4) === y; });
      return '    <section class="archive-year"><h2>' + y + '</h2><ul class="archive-list">' +
        items.map(function (p) {
          return '<li><span class="d">' + e(p.date) + '</span><a href="' + e(p.url) + '">' + e(p.title) + '</a><span class="archive-sec">' + e(p.section) + '</span></li>';
        }).join('') + '</ul></section>';
    }).join('\n') : '    <p class="empty">还没有归档文章。</p>\n');
  return shell({ meta: SEO.archive, active: 'archive', prefix: '', body: body });
}

/* ---------- 工具索引页 ---------- */
function toolsIndexHtml() {
  const cards = TOOLS.map(function (t) {
    return '<a class="tool-card" href="tools/' + t.slug + '.html"><strong>' + e(t.name) + '</strong><span>' + e(t.cardDesc) + '</span><i aria-hidden="true">打开 →</i></a>';
  }).join('');
  const body =
    '    <div class="page-head"><h1>工具与计算</h1><p>纯本地计算，打开即用，不上传任何数据</p></div>\n' +
    '    <div class="tool-grid">' + cards + '</div>\n' +
    '    <section class="section"><div class="section-head"><h2>资料名录</h2></div>\n' +
    '      <ul class="info-list">' +
    '<li><a href="posts/resistor-color-code.html">电阻色环识读与标准色码表</a><span>公式参考</span></li>' +
    '<li><a href="posts/rc-lowpass-cutoff.html">RC 低通截止频率推导</a><span>公式参考</span></li>' +
    '<li><a href="posts/rc-step-response.html">一阶 RC 阶跃响应与数值计算</a><span>公式参考</span></li>' +
    '<li><a href="rss.xml">RSS 订阅</a><span>按 feed 获取更新</span></li>' +
    '</ul></section>\n';
  return shell({ meta: SEO.tools, active: 'tools', prefix: '', body: body });
}

/* ---------- 关于页 ---------- */
function aboutHtml() {
  const body = fs.readFileSync(path.join(ROOT, 'src', 'about-body.html'), 'utf8');
  return shell({ meta: SEO.about, active: 'about', prefix: '', body: body });
}

/* ---------- 文章独立页 ---------- */
function articleHtml(post, prev, next) {
  const parsed = renderMarkdown(post.body);
  const toc = parsed.toc.map(function (t) {
    return '<li class="' + (t.level === 3 ? 'toc-l3' : '') + '"><a href="#' + t.id + '">' + e(t.text) + '</a></li>';
  }).join('');
  const crumbs = [
    '<a href="../index.html">首页</a>',
    '<a href="../posts.html?category=' + q(post.category) + '">' + e(post.category) + '</a>',
    '<a href="../posts.html?category=' + q(post.category) + '&section=' + q(post.section) + '">' + e(post.section) + '</a>',
    '<span>' + e(post.title) + '</span>'
  ].join(' / ');
  const body =
    '    <div class="read-progress" aria-hidden="true"><span id="read-progress-bar"></span></div>\n' +
    '    <article class="article">\n' +
    '      <nav class="breadcrumb" aria-label="面包屑">' + crumbs + '</nav>\n' +
    '      <h1>' + e(post.title) + '</h1>\n' +
    '      <div class="article-meta"><div class="meta"><time datetime="' + e(post.date) + '">' + e(post.date) + '</time>' +
    '<span class="cat' + (post.category === '业余爱好' ? ' warm' : '') + '">' + e(post.category) + '</span>' +
    '<span class="section-label">' + e(post.section) + '</span>' +
    (post.series ? '<span class="series-label">' + e(post.series) + '</span>' : '') +
    post.tags.map(function (t) { return '<span class="tag">' + e(t) + '</span>'; }).join('') + '</div></div>\n' +
    '      <div class="article-layout">\n' +
    '        <div class="prose">' + parsed.html + '\n' +
    '          <div class="post-nav">' +
    (prev ? '<a href="' + e(prev.url.replace('posts/', '../posts/')) + '">← 上一篇：' + e(prev.title) + '</a>' : '<span></span>') +
    (next ? '<a href="' + e(next.url.replace('posts/', '../posts/')) + '">下一篇：' + e(next.title) + ' →</a>' : '<span></span>') +
    '</div>\n' +
    '          <a class="back-top" href="#top">返回顶部 ↑</a>\n' +
    '        </div>\n' +
    '        <aside class="toc" aria-label="文章目录"><div class="toc-title">目录</div><ol>' + toc + '</ol></aside>\n' +
    '      </div>\n' +
    '    </article>\n';
  const canonical = u(post.url);
  return shell({
    meta: {
      title: post.title + ' · ' + SITE,
      description: post.excerpt,
      canonical: canonical,
      ogType: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org', '@type': 'BlogPosting',
          headline: post.title, description: post.excerpt,
          datePublished: post.date, dateModified: post.date,
          author: { '@type': 'Person', name: AUTHOR },
          mainEntityOfPage: canonical, inLanguage: 'zh-CN',
          articleSection: post.section, keywords: post.tags.join(',')
        },
        {
          '@context': 'https://schema.org', '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: '首页', item: u('') },
            { '@type': 'ListItem', position: 2, name: post.category, item: u('posts.html?category=' + q(post.category)) },
            { '@type': 'ListItem', position: 3, name: post.title, item: canonical }
          ]
        }
      ]
    },
    active: 'posts', prefix: '../', body: body
  });
}

/* ---------- 工具独立页 ---------- */
function toolPageHtml(tool, idx) {
  const bodyFile = path.join(ROOT, 'src', 'tools', tool.slug + '.html');
  if (!fs.existsSync(bodyFile)) fail('缺少工具页模板：' + bodyFile);
  const body = fs.readFileSync(bodyFile, 'utf8');
  const prev = TOOLS[(idx - 1 + TOOLS.length) % TOOLS.length];
  const next = TOOLS[(idx + 1) % TOOLS.length];
  const canonical = u('tools/' + tool.slug + '.html');
  const full = shell({
    meta: {
      title: tool.title, description: tool.description, canonical: canonical,
      jsonLd: {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: u('') },
          { '@type': 'ListItem', position: 2, name: '工具与计算', item: u('tools.html') },
          { '@type': 'ListItem', position: 3, name: tool.name, item: canonical }
        ]
      }
    },
    active: 'tools', prefix: '../', toolMode: true, body: body
  });
  // 补齐工具互链与相邻工具
  return full.replace(
    '<div class="footer-links"><a href="../rss.xml">RSS</a><a href="../tools.html">工具索引</a><a href="../index.html">返回首页</a></div>',
    '<div class="footer-links"><a href="../tools.html">工具索引</a><a href="' + prev.slug + '.html">' + e(prev.name) + '</a><a href="' + next.slug + '.html">' + e(next.name) + '</a><a href="../index.html">返回首页</a></div>'
  );
}

/* ---------- RSS / sitemap / robots ---------- */
function rfc822(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z');
  return d.toUTCString();
}
function rssXml(posts) {
  const items = posts.map(function (p) {
    const link = u(p.url);
    return '    <item>\n' +
      '      <title>' + e(p.title) + '</title>\n' +
      '      <link>' + e(link) + '</link>\n' +
      '      <guid isPermaLink="true">' + e(link) + '</guid>\n' +
      '      <pubDate>' + rfc822(p.date) + '</pubDate>\n' +
      '      <category>' + e(p.category) + '</category>\n' +
      '      <category>' + e(p.section) + '</category>\n' +
      '      <description>' + e(p.excerpt) + '</description>\n' +
      '    </item>';
  }).join('\n');
  const last = posts.length ? rfc822(posts[0].date) : rfc822('2026-12-26');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0"><channel>\n' +
    '  <title>' + e(SITE) + '</title><link>' + e(u('')) + '</link>\n' +
    '  <description>技术笔记、业余观察与顺手做的小工具</description><language>zh-CN</language>\n' +
    '  <lastBuildDate>' + last + '</lastBuildDate>\n' +
    (items ? items + '\n' : '') +
    '</channel></rss>\n';
}
function sitemapXml(posts) {
  const lastmod = posts.length ? posts[0].date : '2026-12-26';
  const entries = [
    { loc: u(''), lastmod: lastmod },
    { loc: u('posts.html'), lastmod: lastmod },
    { loc: u('archive.html'), lastmod: lastmod },
    { loc: u('tools.html'), lastmod: lastmod },
    { loc: u('about.html'), lastmod: lastmod }
  ];
  posts.forEach(function (p) { entries.push({ loc: u(p.url), lastmod: p.date }); });
  TOOLS.forEach(function (t) { entries.push({ loc: u('tools/' + t.slug + '.html'), lastmod: lastmod }); });
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(function (x) {
      return '  <url><loc>' + e(x.loc) + '</loc><lastmod>' + e(x.lastmod) + '</lastmod></url>';
    }).join('\n') + '\n</urlset>\n';
}
function robotsTxt() {
  return 'User-agent: *\nAllow: /\nSitemap: ' + u('sitemap.xml') + '\n';
}

/* ---------- 主流程 ---------- */
function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  const posts = loadPosts();

  write('index.html', homeHtml(posts));
  write('posts.html', postsHtml(posts));
  write('archive.html', archiveHtml(posts));
  write('tools.html', toolsIndexHtml());
  write('about.html', aboutHtml());
  write('rss.xml', rssXml(posts));
  write('sitemap.xml', sitemapXml(posts));
  write('robots.txt', robotsTxt());

  posts.forEach(function (p, i) {
    write('posts/' + p.slug + '.html', articleHtml(p, posts[i + 1] || null, posts[i - 1] || null));
  });
  TOOLS.forEach(function (t, i) {
    write('tools/' + t.slug + '.html', toolPageHtml(t, i));
  });

  ['assets/style.css', 'assets/app.js', 'favicon.svg', 'README.md', '.nojekyll'].forEach(copyToDist);
  copyDirToDist('assets/images');
  console.log('[build.js] 构建完成：' + posts.length + ' 篇文章、' + TOOLS.length + ' 个工具页，产物位于 dist/');
}
main();
