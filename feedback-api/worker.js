const OWNER = 'vietbe04';
const REPO = 'khcn';
const ISSUE_MARKER = '<!-- BA_FEEDBACK:';
const MAX_TEXT_LENGTH = 5000;
const PAGE_FILES = new Set([
  'index.html', 'Danh-muc-dung-chung.html', 'Dashboard.html', 'Viec-cua-toi.html',
  'Quan-ly-nhiem-vu.html', 'Quan-ly-ho-so.html', 'Quan-ly-cong-viec-chung.html',
  'Quan-ly-chi-tieu-ky-thuat.html', 'Quan-ly-san-pham-chung.html', 'Cau-hinh-vai-tro.html'
]);

// Best-effort per-isolate throttling to reduce accidental duplicate submissions.
const recentPosts = new Map();

function corsHeaders(origin, allowedOrigin) {
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function response(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers });
}

function parseIssue(issue) {
  const match = issue.body?.match(/<!-- BA_FEEDBACK:([\s\S]*?) -->/);
  if (!match) return null;
  let meta = {};
  try { meta = JSON.parse(match[1]); } catch { return null; }
  return {
    number: issue.number,
    title: issue.title,
    body: issue.body,
    text: issue.body.replace(/<!-- BA_FEEDBACK:[\s\S]*? -->/, '').trim(),
    meta,
    pageFile: meta.pageFile || '',
    pageTitle: meta.pageTitle || '',
    target: meta.target || '',
    anchorId: meta.anchorId || '',
    x: meta.x ?? 50,
    y: meta.y ?? 50,
    url: issue.html_url,
    state: issue.state,
    author: issue.user?.login || 'BA',
    createdAt: issue.created_at,
    updatedAt: issue.updated_at
  };
}

async function githubRequest(path, env, options = {}) {
  return fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'KHCN-BA-Feedback-Proxy',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
}

async function listFeedback(env) {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const res = await githubRequest(`/repos/${OWNER}/${REPO}/issues?state=all&per_page=100&page=${page}`, env);
    if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
    const rows = await res.json();
    all.push(...rows.filter(row => !row.pull_request));
    if (rows.length < 100) break;
  }
  return all.map(parseIssue).filter(Boolean).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

async function verifyTurnstile(token, request, env) {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const body = new FormData();
  body.set('secret', env.TURNSTILE_SECRET);
  body.set('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  if (!res.ok) return false;
  const result = await res.json();
  return result.success === true && result.hostname === 'vietbe04.github.io';
}

async function createFeedback(input, env) {
  const text = String(input.text || '').trim();
  const target = String(input.target || '').trim().slice(0, 180);
  const pageFile = String(input.pageFile || '');
  if (!text || text.length > MAX_TEXT_LENGTH) return { error: 'Nội dung góp ý không hợp lệ (tối đa 5.000 ký tự).' };
  if (!target || !PAGE_FILES.has(pageFile)) return { error: 'Màn hình hoặc thành phần góp ý không hợp lệ.' };

  const meta = {
    pageFile,
    pageTitle: String(input.pageTitle || '').slice(0, 180),
    pageUrl: String(input.pageUrl || '').slice(0, 500),
    target,
    anchorId: String(input.anchorId || '').slice(0, 160),
    x: Math.max(0, Math.min(100, Number(input.x ?? 50))),
    y: Math.max(0, Math.min(100, Number(input.y ?? 50))),
    createdAt: new Date().toISOString()
  };
  const body = `${ISSUE_MARKER}${JSON.stringify(meta)} -->\n\n${text}`;
  const title = `[BA feedback] ${meta.pageTitle || pageFile} — ${target}`.slice(0, 240);
  const res = await githubRequest(`/repos/${OWNER}/${REPO}/issues`, env, {
    method: 'POST',
    body: JSON.stringify({ title, body })
  });
  if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
  return parseIssue(await res.json());
}

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || 'https://vietbe04.github.io';
    const origin = request.headers.get('Origin') || '';
    if (origin !== allowedOrigin) return new Response('Origin not allowed', { status: 403 });

    const headers = corsHeaders(origin, allowedOrigin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (!env.GITHUB_TOKEN) return response({ error: 'Feedback service is not configured.' }, 503, headers);

    const url = new URL(request.url);
    if (url.pathname !== '/api/comments') return response({ error: 'Not found' }, 404, headers);

    try {
      if (request.method === 'GET') return response({ comments: await listFeedback(env) }, 200, headers);
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const now = Date.now();
        const previous = recentPosts.get(ip) || 0;
        if (now - previous < 15000) return response({ error: 'Vui lòng đợi một chút trước khi gửi góp ý tiếp theo.' }, 429, headers);
        if (recentPosts.size > 5000) recentPosts.clear();
        recentPosts.set(ip, now);
        const input = await request.json();
        if (!await verifyTurnstile(String(input.turnstileToken || ''), request, env)) {
          return response({ error: 'Xác thực không hợp lệ. Vui lòng tải lại trang và thử lại.' }, 403, headers);
        }
        const result = await createFeedback(input, env);
        if (result?.error) return response(result, 400, headers);
        return response({ comment: result }, 201, headers);
      }
      return response({ error: 'Method not allowed' }, 405, headers);
    } catch (error) {
      return response({ error: error.message || 'Feedback service failed.' }, 502, headers);
    }
  }
};
