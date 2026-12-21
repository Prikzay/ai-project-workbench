/* ============================================================
 * AI 项目工作台 · 前端预览应用
 * 纯前端实现，数据存于 localStorage，覆盖 V2 需求 7 大模块
 * ============================================================ */

/* ---------------- 常量 ---------------- */
const STATUS = ['未开始', '产品制作中', '开发中', '测试中', '待部署', '已上线', '已归档'];
const STATUS_CLASS = {
  '未开始': 'st-start', '产品制作中': 'st-product', '开发中': 'st-dev',
  '测试中': 'st-test', '待部署': 'st-deploy', '已上线': 'st-online', '已归档': 'st-archive'
};
// 流转主线：产品制作 → 移交开发 → 开发完成 → 移交测试 → 测试通过 → 移交运维部署 → 部署完成 → 发布上线
const NEXT_STATUS = {
  '未开始': '产品制作中',
  '产品制作中': '开发中',
  '开发中': '测试中',
  '测试中': '待部署',
  '待部署': '已上线',
  '已上线': '已归档'
};
const ROLES = ['产品负责人', '开发', '测试', '运维', '查看者', '管理员'];
const DEFAULT_FOLDERS = ['PRD 文档', '原型文件', '需求变更', '测试用例', '上线资料'];

const MEMBERS = [
  { id: 'u1', name: '林小满', role: '产品负责人' },
  { id: 'u2', name: '陈志远', role: '开发' },
  { id: 'u3', name: '周雨后', role: '测试' },
  { id: 'u4', name: '吴建国', role: '运维' },
  { id: 'u5', name: '苏晴', role: '查看者' },
  { id: 'u6', name: '系统管理员', role: '管理员' }
];

/* ---------------- 工具函数 ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9).toUpperCase();
const flowId = () => 'FLOW-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
const now = () => new Date().toISOString();
const fmt = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const statusTag = (s) => `<span class="tag tag-${STATUS_CLASS[s] || 'st-start'}">${esc(s)}</span>`;
const roleTag = (r) => `<span class="tag tag-role">${esc(r)}</span>`;

function toast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = (type === 'success' ? '✓ ' : type === 'error' ? '✕ ' : 'ℹ ') + esc(msg);
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, 2600);
}

/* ---------------- 数据层 ---------------- */
const DB_KEY = 'ai_project_workbench_v2';

function defaultDB() {
  const t = now();
  const mkFolder = (name, isDefault = true) => ({ id: uid('f'), name, isDefault, resources: [] });
  const mkFolders = () => DEFAULT_FOLDERS.map(n => mkFolder(n, true));
  return {
    projects: [
      {
        id: 'p1', name: '星云社区平台', desc: '面向年轻用户的兴趣社区产品，涵盖主题、评论、本地圈等核心场景。',
        domain: 'https://nebula.example.com', status: '测试中', creator: '林小满', owner: '林小满',
        currentOwner: '周雨后', createdAt: t, archived: false, deleted: false, mode: 'independent',
        subProjects: [
          { id: 'sp1', name: 'V2.1 审核助手迭代', desc: '新增 AI 模拟审核与交接责任人记录', domain: '', version: 'v2.1.0', owner: '林小满', status: '开发中', currentOwner: '陈志远', mode: 'grey', createdAt: t,
            folders: (() => {
              const fs = mkFolders();
              fs[0].resources.push({ id: uid('r'), type: 'file', name: '星云社区_PRD_v2.3.pdf', meta: 'PDF 文档 · 2.4 MB', versions: [
                { v: 'v2.3', time: t, op: '林小满', note: '补充本地圈审核规则' },
                { v: 'v2.2', time: t, op: '林小满', note: '调整评论交互' }
              ], logs: [{ time: t, op: '林小满', act: '上传新版本 v2.3' }] });
              fs[1].resources.push({ id: uid('r'), type: 'link', name: '高保真原型（Figma）', url: 'https://figma.com/file/nebula-community', meta: '外部链接', versions: [], logs: [{ time: t, op: '林小满', act: '录入链接' }] });
              return fs;
            })(),
            handovers: [], deployTickets: [], publishRecords: [] }
        ],
        handovers: [
          { id: uid('h'), flowId: flowId(), time: t, fromStatus: '产品制作中', toStatus: '开发中', from: '林小满', to: '陈志远', note: 'PRD 与原型已完成，移交开发。重点实现社区主题与评论模块。', attachments: ['星云社区_PRD_v2.3.pdf'], direction: 'forward' },
          { id: uid('h'), flowId: flowId(), time: t, fromStatus: '开发中', toStatus: '测试中', from: '陈志远', to: '周雨后', note: '开发完成，提测。附自测清单。', attachments: ['自测清单.md'], direction: 'forward' }
        ],
        deployTickets: [], publishRecords: [],
        perms: { inherit: true, overrides: {} }
      },
      {
        id: 'p2', name: '企业支付网关', desc: '统一支付接入平台，支持多通道路由与对账。',
        domain: 'https://pay.example.com', status: '待部署', creator: '林小满', owner: '林小满',
        currentOwner: '吴建国', createdAt: t, archived: false, deleted: false, mode: 'independent',
        subProjects: [],
        handovers: [
          { id: uid('h'), flowId: flowId(), time: t, fromStatus: '测试中', toStatus: '待部署', from: '周雨后', to: '吴建国', note: '测试通过，Bug 全部关闭，可部署预发。', attachments: ['测试报告.pdf'], direction: 'forward' }
        ],
        deployTickets: [], publishRecords: [],
        perms: { inherit: true, overrides: {} }
      },
      {
        id: 'p3', name: '内容审核中台', desc: '统一的内容安全审核与处置平台。',
        domain: '', status: '已上线', creator: '林小满', owner: '林小满',
        currentOwner: '吴建国', createdAt: t, archived: false, deleted: false, mode: 'independent',
        subProjects: [],
        handovers: [
          { id: uid('h'), flowId: flowId(), time: t, fromStatus: '待部署', toStatus: '已上线', from: '吴建国', to: '吴建国', note: '生产部署成功并全量发布。', attachments: [], direction: 'forward' }
        ],
        deployTickets: [{ id: uid('d'), env: '生产', deployTime: t, result: '部署成功', reason: '' }],
        publishRecords: [{ id: uid('pb'), time: t, operator: '吴建国', version: 'v1.0.0', domain: '', type: '全量发布', result: '成功', approval: '无需审批' }],
        perms: { inherit: true, overrides: {} }
      },
      {
        id: 'p4', name: '旧版官网改版（归档）', desc: '历史官网重构项目，已归档。',
        domain: 'https://www.example.com', status: '已归档', creator: '林小满', owner: '林小满',
        currentOwner: '林小满', createdAt: t, archived: true, deleted: false, mode: 'independent',
        subProjects: [], handovers: [], deployTickets: [], publishRecords: [],
        perms: { inherit: true, overrides: {} }
      }
    ],
    logs: [
      { id: uid('l'), time: t, type: '状态流转', detail: '「星云社区平台」由 测试中 → 待部署 需测试通过', op: '系统' },
      { id: uid('l'), time: t, type: '新建项目', detail: '创建主项目「星云社区平台」', op: '林小满' },
      { id: uid('l'), time: t, type: '上传文件', detail: '上传「星云社区_PRD_v2.3.pdf」至 PRD 文档', op: '林小满' }
    ],
    messages: [],
    currentUser: 'u1'
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('读取本地数据失败', e); }
  const db = defaultDB();
  saveDB(db);
  return db;
}
function saveDB(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { console.warn('保存失败', e); }
}
let DB = loadDB();

function persist() { saveDB(DB); }

function addLog(type, detail, op) {
  DB.logs.unshift({ id: uid('l'), time: now(), type, detail, op: op || currentUser().name });
  if (DB.logs.length > 500) DB.logs.length = 500;
}
function addMessage(title, text, type, to) {
  DB.messages.unshift({ id: uid('m'), time: now(), title, text, type, to, read: false });
}

/* ---------------- 当前用户与权限 ---------------- */
function currentUser() { return MEMBERS.find(m => m.id === DB.currentUser) || MEMBERS[0]; }
function userByName(name) { return MEMBERS.find(m => m.name === name); }
function isAdmin() { return currentUser().role === '管理员'; }
function isOwner(project) { return project.owner === currentUser().name || project.creator === currentUser().name; }
function canForceTransfer() { return isAdmin(); }

/* 节点权限：只有当前节点负责人（或管理员/总负责人兜底）可发起下一环节交接 */
function canHandover(project) {
  const me = currentUser().name;
  if (isAdmin()) return true;
  if (project.owner === me) return true; // 项目总负责人兜底
  return project.currentOwner === me;
}
function isViewer() { return currentUser().role === '查看者'; }
function canEditBasic(project) {
  if (isViewer()) return false;
  return currentUser().role === '产品负责人' || isOwner(project) || isAdmin();
}

/* ---------------- 视图路由 ---------------- */
const state = { view: 'dashboard', projectId: null, tab: 'overview', folderId: null, subId: null, filter: '', statusFilter: '', archivedView: false, expandedSubs: null, subsPanelOpen: false };

function go(view, opts = {}) {
  state.view = view;
  Object.assign(state, opts);
  render();
  window.scrollTo({ top: 0 });
}

function getProject(id) { return DB.projects.find(p => p.id === id); }

/* ============================================================
 * 渲染层
 * ============================================================ */
const VIEW_TITLES = {
  dashboard: '仪表盘', projects: '项目列表', messages: '消息中心',
  handover: '交接中心', deploy: '部署与发布', permissions: '权限管理', logs: '操作日志',
  detail: '项目详情'
};

function render() {
  // 侧边栏激活态
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.view === state.view));
  $('#topbarTitle').textContent = VIEW_TITLES[state.view] || '项目工作台';
  // 角色选择与用户信息
  const sel = $('#roleSelect');
  if (sel.options.length === 0) {
    MEMBERS.forEach(m => { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name + ' · ' + m.role; sel.appendChild(o); });
  }
  sel.value = DB.currentUser;
  const me = currentUser();
  $('#userName').textContent = me.name;
  $('#userRole').textContent = me.role;
  $('#userAvatar').textContent = me.name.slice(0, 1);
  // 徽标
  const unread = DB.messages.filter(m => !m.read && m.to === me.name).length;
  $('#msgBadge').textContent = unread;
  $('#msgBadge').style.display = unread ? 'flex' : 'none';
  const pending = pendingHandovers().filter(h => h.to === me.name).length;
  $('#notifyDot').classList.toggle('show', pending > 0 || unread > 0);

  const map = {
    dashboard: renderDashboard, projects: renderProjects, messages: renderMessages,
    handover: renderHandoverCenter, deploy: renderDeploy, permissions: renderPermissions,
    logs: renderLogs, detail: renderDetail
  };
  (map[state.view] || renderDashboard)();
}

/* ---------- 仪表盘 ---------- */
function renderDashboard() {
  const live = DB.projects.filter(p => !p.deleted);
  const countBy = s => live.filter(p => p.status === s).length;
  const me = currentUser().name;
  const myPending = pendingHandovers().filter(h => h.to === me);
  const recentHandovers = live.flatMap(p => p.handovers.map(h => ({ ...h, pname: p.name })))
    .sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 5);
  const onlinePlans = live.filter(p => ['待部署', '已上线'].includes(p.status));

  const statCards = [
    { label: '项目总数', value: live.length, foot: `含 ${countBy('已归档')} 个已归档`, cls: 'stat-primary', ico: '▤' },
    { label: '进行中项目', value: live.filter(p => ['产品制作中', '开发中', '测试中'].includes(p.status)).length, foot: '产品 / 开发 / 测试阶段', cls: 'stat-amber', ico: '⚙' },
    { label: '待我接收交接', value: myPending.length, foot: '需你承接的节点任务', cls: 'stat-teal', ico: '⇄' },
    { label: '已上线项目', value: countBy('已上线'), foot: '累计上线', cls: 'stat-green', ico: '✓' }
  ];

  $('#content').innerHTML = `
    <div class="page-head">
      <div>
        <div class="page-title">仪表盘</div>
        <div class="page-desc">项目全景概览、待办交接与近期上线计划</div>
      </div>
      <button class="btn btn-primary" data-action="new-project">＋ 新建主项目</button>
    </div>

    <div class="grid grid-4" style="margin-bottom:18px">
      ${statCards.map(c => `
        <div class="card stat-card ${c.cls}">
          <div class="stat-label">${c.label}</div>
          <div class="stat-value">${c.value}</div>
          <div class="stat-foot">${c.statFoot || ''}${c.foot}</div>
          <div class="stat-icon">${c.ico}</div>
        </div>`).join('')}
    </div>

    <div class="grid grid-2" style="margin-bottom:18px">
      <div class="card">
        <div class="card-head"><span class="card-title">各状态项目数量</span><span class="muted" style="font-size:12px">实时统计</span></div>
        <div class="card-body">
          <div class="status-bars">
            ${STATUS.map(s => {
              const n = DB.projects.filter(p => !p.deleted && p.status === s).length;
              return `<div class="stbar-row">
                <span class="stbar-label">${statusTag(s)}</span>
                <div class="stbar-track"><div class="stbar-fill" style="width:${Math.min(100, n * 16)}%;background:${statusColor(s)}"></div></div>
                <span class="stbar-num">${n}</span>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><span class="card-title">待我接收的交接</span><span class="hl" style="font-size:12px;cursor:pointer" data-nav="handover">查看全部 →</span></div>
        <div class="card-body" id="dashPending"></div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-head"><span class="card-title">近期上线计划</span></div>
        <div class="card-body" id="dashOnline"></div>
      </div>
      <div class="card">
        <div class="card-head"><span class="card-title">交接记录汇总</span><span class="muted" style="font-size:12px">永久留存 · 不可删除</span></div>
        <div class="card-body" id="dashHandovers"></div>
      </div>
    </div>`;

  renderDashboardParts();
}

function statusColor(s) {
  return { '未开始': '#94a3b8', '产品制作中': '#8b5cf6', '开发中': '#3b82f6', '测试中': '#f59e0b', '待部署': '#06b6d4', '已上线': '#10b981', '已归档': '#6b7280' }[s] || '#94a3b8';
}

function renderDashboardParts() {
  const me = currentUser().name;
  const pending = pendingHandovers().filter(h => h.to === me);
  $('#dashPending').innerHTML = pending.length ? pending.slice(0, 4).map(h => {
    const p = findProjectByHandover(h);
    return `<div class="notice-item" style="padding:10px 0">
      <div class="notice-ico" style="width:30px;height:30px">⇄</div>
      <div class="notice-main">
        <div class="notice-title">${esc(p ? p.name : '项目')}：${esc(h.fromStatus)} → ${esc(h.toStatus)}</div>
        <div class="notice-text">交接人 ${esc(h.from)} · ${fmt(h.time)}</div>
      </div>
      <div class="notice-actions"><span class="tag tag-warn">待接收</span></div>
    </div>`;
  }).join('') : `<div class="empty" style="padding:26px"><div class="empty-icon">✓</div><div class="empty-title">暂无待接收交接</div></div>`;

  const online = DB.projects.filter(p => !p.deleted && (p.status === '待部署' || p.status === '已上线')).slice(0, 4);
  $('#dashOnline').innerHTML = online.length ? online.map(p => `
    <div class="notice-item" style="padding:10px 0">
      <div class="notice-main">
        <div class="notice-title" data-openproject="${p.id}" style="cursor:pointer">${esc(p.name)}</div>
        <div class="notice-text">${esc(p.domain || '未配置域名')} · 负责人 ${esc(p.currentOwner)}</div>
      </div>
      ${statusTag(p.status)}
    </div>`).join('') : `<div class="empty" style="padding:26px">暂无上线计划</div>`;

  const allH = [];
  DB.projects.forEach(p => p.handovers.forEach(h => allH.push({ ...h, pname: p.name })));
  allH.sort((a, b) => new Date(b.time) - new Date(a.time));
  $('#dashHandovers').innerHTML = allH.length ? allH.slice(0, 5).map(h => `
    <div class="notice-item" style="padding:9px 0">
      <div class="notice-main">
        <div class="notice-text"><span class="hl">${esc(h.pname)}</span> · ${esc(h.from)} → ${esc(h.to)} ${h.direction === 'rollback' ? '<span class="tag tag-danger">回退</span>' : ''}</div>
        <div class="notice-time">${fmt(h.time)}</div>
      </div>
    </div>`).join('') : `<div class="empty" style="padding:26px">暂无交接记录</div>`;
}

function findProjectByHandover(h) { return DB.projects.find(p => p.handovers.some(x => x.id === h.id)); }

/* ============================================================
 * 模块1：项目列表 / 项目管理
 * ============================================================ */
function renderProjects() {
  const f = state.filter.toLowerCase();
  const sf = state.statusFilter;
  let list = DB.projects.filter(p => !p.deleted && (state.archivedView ? p.archived : !p.archived));
  if (f) list = list.filter(p => p.name.toLowerCase().includes(f) || (p.domain || '').toLowerCase().includes(f));
  if (sf) list = list.filter(p => p.status === sf);

  // 全局汇总所有子项目，供头部下拉「全部展示」
  const allSubs = [];
  DB.projects.filter(p => !p.deleted).forEach(p => p.subProjects.forEach(sp => allSubs.push({ p, sp })));

  $('#content').innerHTML = `
    <div class="page-head">
      <div>
        <div class="page-title">项目管理</div>
        <div class="page-desc">管理所有主项目，支持新建、搜索、筛选、归档与软删除。</div>
      </div>
      <button class="btn btn-primary" data-action="new-project">＋ 新建主项目</button>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="filter-bar">
          <input class="search-input" id="projSearch" placeholder="搜索项目名称 / 域名…" value="${esc(state.filter)}">
          <select id="projStatus">
            <option value="">全部状态</option>
            ${STATUS.map(s => `<option value="${s}" ${sf === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <div class="seg">
            <button class="${!state.archivedView ? 'active' : ''}" data-arch="0">进行中</button>
            <button class="${state.archivedView ? 'active' : ''}" data-arch="1">已归档</button>
          </div>
          <div class="subs-dropdown" id="subsDropdownWrap">
            <button class="btn" id="subsDropdownBtn">全部子项目 (${allSubs.length}) ▾</button>
            <div class="subs-dropdown-menu ${state.subsPanelOpen ? 'show' : ''}" id="subsDropdownMenu">
              <div class="sdm-head">全部子项目 · 共 ${allSubs.length} 个</div>
              ${allSubs.length ? allSubs.map(({ p, sp }) => `
                <div class="sdm-item" data-gosub="${p.id}|${sp.id}">
                  <div class="sdm-main">
                    <div class="sdm-name">${esc(sp.name)}</div>
                    <div class="sdm-sub">${esc(p.name)} · ${esc(sp.version)} · 负责人 ${esc(sp.currentOwner)}</div>
                  </div>
                  <div>${statusTag(sp.status)}</div>
                </div>`).join('') : '<div class="search-empty" style="padding:16px">暂无子项目</div>'}
            </div>
          </div>
          <div class="spacer"></div>
          <span class="muted" style="font-size:12px">共 ${list.length} 个项目</span>
        </div>
        <div class="table-wrap">
          ${list.length ? `<table>
            <thead><tr>
              <th style="width:26px"></th><th>项目名称</th><th>状态</th><th>总负责人</th><th>当前节点负责人</th>
              <th>子项目</th><th>创建时间</th><th style="text-align:right">操作</th>
            </tr></thead>
            <tbody>${list.map(p => `
              <tr class="proj-row ${state.expandedSubs === p.id ? 'expanded' : ''}">
                <td class="expand-cell"><button class="expand-btn" data-expand-subs="${p.id}" title="展开/收起子项目">${state.expandedSubs === p.id ? '▾' : '▸'}</button></td>
                <td>
                  <div class="cell-title" data-openproject="${p.id}" style="cursor:pointer">${esc(p.name)}</div>
                  <div class="cell-sub">${esc(p.domain || '未配置域名')}</div>
                </td>
                <td>${statusTag(p.status)}</td>
                <td>${esc(p.owner)}</td>
                <td><span class="hl">${esc(p.currentOwner)}</span></td>
                <td>
                  <button class="sub-count-btn" data-expand-subs="${p.id}">
                    ${p.subProjects.length ? p.subProjects.length + ' 个子项目' : '暂无子项目'} ${p.subProjects.length ? '▾' : '＋'}
                  </button>
                </td>
                <td class="muted">${fmt(p.createdAt)}</td>
                <td><div class="row-actions" style="justify-content:flex-end">
                  <button class="text-btn" data-openproject="${p.id}">详情</button>
                  <button class="text-btn" data-edit-project="${p.id}">编辑</button>
                  ${p.archived
                    ? `<button class="text-btn" data-unarchive-project="${p.id}">取消归档</button>`
                    : `<button class="text-btn" data-archive-project="${p.id}">归档</button>`
                  }
                  <button class="text-btn danger" data-delete-project="${p.id}">删除</button>
                </div></td>
              </tr>
              ${state.expandedSubs === p.id ? `<tr class="sub-expand-row"><td colspan="8">
                <div class="sub-inline">
                  <div class="sub-inline-head">
                    <span class="sub-inline-title">「${esc(p.name)}」的子项目 · ${p.subProjects.length} 个</span>
                    <button class="btn btn-sm btn-primary" data-addsub="${p.id}">＋ 新建子项目</button>
                  </div>
                  ${p.subProjects.length ? `<div class="grid grid-2">${p.subProjects.map(sp => `
                    <div class="sub-inline-card">
                      <div class="sic-top"><span class="sic-name">${esc(sp.name)}</span>${statusTag(sp.status)}</div>
                      <div class="sic-desc">${esc(sp.desc || '暂无介绍')}</div>
                      <div class="sic-meta">
                        <span>版本 <b>${esc(sp.version)}</b></span>
                        <span>总负责人 ${esc(sp.owner)}</span>
                        <span>当前节点 <span class="hl">${esc(sp.currentOwner)}</span></span>
                      </div>
                      <div class="sic-meta">
                        ${sp.mode === 'grey' ? '<span class="tag tag-warn">依附主项目灰度迭代</span>' : '<span class="tag tag-info">独立交付流程</span>'}
                        <span>${sp.folders.length} 文件夹 · ${sp.handovers.length} 交接</span>
                      </div>
                      <div class="sic-foot">
                        <button class="text-btn" data-gosub="${p.id}|${sp.id}">进入子项目</button>
                        <button class="text-btn" data-editsub="${p.id}|${sp.id}">编辑</button>
                        <button class="text-btn" data-handoversub="${p.id}|${sp.id}">发起交接</button>
                        <button class="text-btn danger" data-delsup="${p.id}|${sp.id}">删除</button>
                      </div>
                    </div>`).join('')}</div>` : `<div class="empty" style="padding:22px"><div class="empty-title">该项目暂无子项目</div><div class="empty-desc">点击右上角「新建子项目」添加</div></div>`}
                </div>
              </td></tr>` : ''}
            `).join('')}</tbody>
          </table>` : emptyState('暂无项目', '点击右上角「新建主项目」开始创建')}
        </div>
      </div>
    </div>`;

  $('#projSearch').oninput = e => { state.filter = e.target.value; renderProjects(); $('#projSearch').focus(); };
  $('#projStatus').onchange = e => { state.statusFilter = e.target.value; renderProjects(); };

  // 头部「全部子项目」下拉
  $('#subsDropdownBtn').onclick = e => { e.stopPropagation(); state.subsPanelOpen = !state.subsPanelOpen; renderProjects(); };
  document.addEventListener('click', e => {
    if (state.subsPanelOpen && !e.target.closest('#subsDropdownWrap')) { state.subsPanelOpen = false; const m = $('#subsDropdownMenu'); if (m) m.classList.remove('show'); }
  }, { once: true });

  // 行内展开/收起子项目
  $$('[data-expand-subs]').forEach(b => b.onclick = () => {
    state.expandedSubs = state.expandedSubs === b.dataset.expandSubs ? null : b.dataset.expandSubs;
    renderProjects();
  });

  // 下拉与行内的子项目操作
  $$('[data-gosub]').forEach(b => b.onclick = () => {
    const [pid, sid] = b.dataset.gosub.split('|');
    state.subsPanelOpen = false;
    go('detail', { projectId: pid, subId: sid, tab: 'folders', folderId: null });
  });
  $$('[data-addsub]').forEach(b => b.onclick = () => openSubProjectModal(getProject(b.dataset.addsub)));
  $$('[data-editsub]').forEach(b => b.onclick = () => {
    const [pid, sid] = b.dataset.editsub.split('|'); const pr = getProject(pid);
    openSubProjectModal(pr, pr.subProjects.find(s => s.id === sid));
  });
  $$('[data-handoversub]').forEach(b => b.onclick = () => {
    const [pid, sid] = b.dataset.handoversub.split('|'); const pr = getProject(pid);
    openHandoverModal(pr, pr.subProjects.find(s => s.id === sid));
  });
  $$('[data-delsup]').forEach(b => b.onclick = () => {
    const [pid, sid] = b.dataset.delsup.split('|'); const pr = getProject(pid);
    const sp = pr.subProjects.find(s => s.id === sid);
    confirmModal(`确定删除子项目「${sp.name}」？其资源与记录将一并删除。`, () => {
      pr.subProjects = pr.subProjects.filter(s => s.id !== sid);
      addLog('删除子项目', `删除子项目「${sp.name}」`); persist(); renderProjects(); toast('已删除', 'success');
    });
  });
}

function emptyState(title, desc) {
  return `<div class="empty"><div class="empty-icon">▤</div><div class="empty-title">${esc(title)}</div><div class="empty-desc">${esc(desc)}</div></div>`;
}

/* ---------- 新建 / 编辑主项目 ---------- */
function openProjectModal(project) {
  const edit = !!project;
  const can = edit ? canEditBasic(project) : (currentUser().role === '产品负责人' || isAdmin());
  if (!can) { toast('当前角色无权创建或编辑项目', 'error'); return; }
  const v = project || {};
  openModal(edit ? '编辑项目基础信息' : '新建主项目', `
    <div class="form-row">
      <label>项目名称 <span class="req">*</span></label>
      <input class="form-control" id="f_name" value="${esc(v.name || '')}" placeholder="例如：星云社区平台">
    </div>
    <div class="form-row">
      <label>项目简介</label>
      <textarea class="form-control" id="f_desc" placeholder="简要描述项目目标与范围">${esc(v.desc || '')}</textarea>
    </div>
    <div class="form-row">
      <label>项目域名（主域名，可选）</label>
      <input class="form-control" id="f_domain" value="${esc(v.domain || '')}" placeholder="https://example.com">
      <div class="form-hint">非必填；发布上线时关联</div>
    </div>
    <div class="form-grid-2">
      <div class="form-row">
        <label>项目总负责人 <span class="req">*</span></label>
        <select class="form-control" id="f_owner">
          ${MEMBERS.filter(m => m.role !== '查看者').map(m => `<option value="${m.name}" ${v.owner === m.name ? 'selected' : ''}>${m.name}（${m.role}）</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <label>项目状态</label>
        <select class="form-control" id="f_status">
          ${STATUS.map(s => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
    </div>
    ${edit ? '' : `<div class="info-banner">创建后即进入「未开始」状态；创建人默认为当前操作人。项目创建时间将自动记录。</div>`}
  `, [
    { text: '取消', cls: '', fn: closeModal },
    { text: edit ? '保存修改' : '创建项目', cls: 'btn-primary', fn: () => {
      const name = $('#f_name').value.trim();
      if (!name) { toast('请填写项目名称', 'error'); return; }
      const data = {
        name, desc: $('#f_desc').value.trim(), domain: $('#f_domain').value.trim(),
        owner: $('#f_owner').value, status: $('#f_status').value
      };
      if (edit) {
        Object.assign(project, data);
        addLog('编辑项目', `修改项目「${name}」基础信息`);
        toast('已保存修改', 'success');
      } else {
        DB.projects.push({
          id: uid('p'), ...data, creator: currentUser().name, currentOwner: data.owner,
          createdAt: now(), archived: false, deleted: false, mode: 'independent',
          subProjects: [], handovers: [], deployTickets: [], publishRecords: [],
          perms: { inherit: true, overrides: {} }
        });
        addLog('新建项目', `创建主项目「${name}」`);
        toast('项目创建成功', 'success');
      }
      persist(); closeModal(); render();
    }}
  ], 'wide');
}

/* ============================================================
 * 项目详情首页 + Tabs
 * ============================================================ */
function renderDetail() {
  const p = getProject(state.projectId);
  if (!p || p.deleted) { go('projects'); return; }
  const sp = state.subId ? p.subProjects.find(s => s.id === state.subId) : null;
  if (state.subId && !sp) { state.subId = null; state.folderId = null; }
  const tabs = [
    ['overview', '概览'], ['folders', sp ? '文件夹与资源' : '资源总览'], ['subs', `子项目 (${p.subProjects.length})`],
    ['flow', `流转交接 (${p.handovers.length})`], ['deploy', '部署与发布'],
    ['perms', '项目权限'], ['logs', '操作日志']
  ];
  const lastHO = p.handovers.slice().sort((a, b) => new Date(b.time) - new Date(a.time))[0];

  $('#content').innerHTML = `
    <div class="crumb"><a data-nav="projects">项目管理</a><span>›</span><a data-back-main style="cursor:pointer">${esc(p.name)}</a>${sp ? `<span>›</span><span>${esc(sp.name)}</span>` : ''}</div>
    ${sp ? `<div class="info-banner">正在查看子项目「${esc(sp.name)}」的文件夹与资源（与主项目及其他子项目隔离）。<a class="hl" data-back-main style="cursor:pointer;margin-left:6px">← 返回主项目</a></div>` : ''}
    <div class="detail-head">
      <div class="dh-top">
        <div>
          <h2>${esc(p.name)} ${p.archived ? '<span class="tag tag-gray">已归档</span>' : ''}</h2>
          <div class="dh-desc">${esc(p.desc || '暂无项目简介')}</div>
          <div class="dh-domain">🌐 ${esc(p.domain || '未配置主域名')} &nbsp;·&nbsp; 创建人 ${esc(p.creator)} &nbsp;·&nbsp; ${fmt(p.createdAt)}</div>
        </div>
        <button class="btn" data-edit-project="${p.id}">✎ 编辑基础信息</button>
      </div>
    </div>

    <div class="overview-grid">
      <div class="card ov-card"><div class="ov-label">项目状态</div><div class="ov-value">${statusTag(p.status)}</div></div>
      <div class="card ov-card"><div class="ov-label">项目总负责人</div><div class="ov-value small">${esc(p.owner)}</div></div>
      <div class="card ov-card"><div class="ov-label">当前节点负责人</div><div class="ov-value small hl">${esc(p.currentOwner)}</div></div>
      <div class="card ov-card"><div class="ov-label">子项目数量</div><div class="ov-value">${p.subProjects.length}</div></div>
      <div class="card ov-card"><div class="ov-label">最近交接记录</div><div class="ov-value small">${lastHO ? esc(lastHO.toStatus) : '—'}</div></div>
    </div>

    <div class="tabs">
      ${tabs.map(([k, label]) => `<div class="tab ${state.tab === k ? 'active' : ''}" data-tab="${k}">${label}</div>`).join('')}
    </div>
    <div id="tabContent"></div>`;

  renderTab();
}

function renderTab() {
  const p = getProject(state.projectId);
  const box = $('#tabContent');
  switch (state.tab) {
    case 'overview': box.innerHTML = renderOverviewTab(p); bindOverview(p); break;
    case 'folders': renderFoldersTab(p, box); break;
    case 'subs': renderSubsTab(p, box); break;
    case 'flow': renderFlowTab(p, box); break;
    case 'deploy': renderDeployTab(p, box); break;
    case 'perms': renderPermsTab(p, box); break;
    case 'logs': box.innerHTML = renderLogsList(DB.logs.filter(l => l.detail.includes(p.name)), '项目相关操作日志'); break;
  }
}

function renderOverviewTab(p) {
  const doneSteps = STATUS.indexOf(p.status);
  return `
    <div class="card card-body" style="margin-bottom:16px">
      <div class="card-title mb4">交付流程主线</div>
      <div class="subtle" style="font-size:12px;margin-bottom:14px">产品制作 → 移交开发 → 开发完成 → 移交测试 → 测试通过 → 移交运维部署 → 部署完成 → 发布上线</div>
      <div class="flow-steps">
        ${STATUS.slice(1).map((s, i) => {
          const idx = STATUS.indexOf(s);
          const cur = idx === doneSteps;
          const done = idx < doneSteps;
          return `${i > 0 ? '<span class="flow-arrow">→</span>' : ''}<span class="flow-step ${cur ? 'current' : done ? 'done' : ''}">${cur ? '●' : done ? '✓' : '○'} ${s}</span>`;
        }).join('')}
      </div>
    </div>
    <div class="grid-2">
      <div class="card card-body">
        <div class="card-title" style="margin-bottom:12px">快速操作</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary" data-quick="handover">发起交接流转</button>
          <button class="btn" data-quick="sub">新建子项目</button>
          <button class="btn" data-tab="folders">资源总览</button>
          <button class="btn" data-nav="deploy">前往部署发布</button>
        </div>
        <div class="divider"></div>
        <div class="subtle" style="font-size:12px">
          当前节点负责人：<span class="hl">${esc(p.currentOwner)}</span><br>
          ${canHandover(p) ? '✓ 你是当前节点负责人（或拥有兜底权限），可发起交接。' : 'ℹ 仅当前节点负责人可发起下一环节交接。'}
        </div>
      </div>
      <div class="card card-body">
        <div class="card-title" style="margin-bottom:12px">最近交接</div>
        ${p.handovers.length ? p.handovers.slice().sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 3).map(h => `
          <div class="notice-item" style="padding:8px 0">
            <div class="notice-main">
              <div class="notice-text">${esc(h.from)} → ${esc(h.to)}（${esc(h.fromStatus)} → ${esc(h.toStatus)}）</div>
              <div class="notice-time">${fmt(h.time)}</div>
            </div>
          </div>`).join('') : '<div class="muted" style="font-size:12px">暂无交接记录</div>'}
      </div>
    </div>`;
}

function bindOverview(p) {
  $$('[data-quick]').forEach(btn => btn.onclick = () => {
    const q = btn.dataset.quick;
    if (q === 'handover') openHandoverModal(p);
    if (q === 'sub') openSubProjectModal(p);
  });
}

/* ============================================================
 * 模块2：文件夹 & 资源管理（主/子项目通用）
 * ============================================================ */
function getFolderHost() {
  const p = getProject(state.projectId);
  if (state.subId) {
    const sp = p.subProjects.find(s => s.id === state.subId);
    return sp;
  }
  return p;
}

/* ---------- 一级项目：子项目资源汇总（只读统计 + 跳转入口） ---------- */
function renderResourceSummary(p, box) {
  const subs = p.subProjects;
  let folderTotal = 0, fileTotal = 0, linkTotal = 0, latest = null;
  subs.forEach(sp => sp.folders.forEach(f => {
    folderTotal++;
    f.resources.forEach(r => {
      if (r.type === 'link') linkTotal++; else fileTotal++;
      (r.logs || []).forEach(l => { if (!latest || new Date(l.time) > new Date(latest)) latest = l.time; });
    });
  }));
  const resTotal = fileTotal + linkTotal;

  box.innerHTML = `
    <div class="info-banner">一级项目不直接管理文件夹与资源，由各子项目独立维护；此处汇总展示「${esc(p.name)}」全部子项目的资源情况，点击卡片可进入对应子项目管理。</div>
    <div class="grid grid-4" style="margin-bottom:18px">
      <div class="card stat-card"><div class="stat-label">子项目数</div><div class="stat-value">${subs.length}</div></div>
      <div class="card stat-card"><div class="stat-label">文件夹总数</div><div class="stat-value">${folderTotal}</div></div>
      <div class="card stat-card"><div class="stat-label">资源总数</div><div class="stat-value">${resTotal}</div><div class="stat-foot">文件 ${fileTotal} · 链接 ${linkTotal}</div></div>
      <div class="card stat-card"><div class="stat-label">最近资源更新</div><div class="stat-value" style="font-size:15px;letter-spacing:0;line-height:38px">${latest ? fmt(latest) : '—'}</div></div>
    </div>
    ${subs.length ? `<div class="grid grid-2">${subs.map(sp => {
      const fCnt = sp.folders.length;
      const rCnt = sp.folders.reduce((n, f) => n + f.resources.length, 0);
      return `
      <div class="card sub-card">
        <div class="sc-top"><span class="sc-name">${esc(sp.name)}</span>${statusTag(sp.status)}</div>
        <div class="sc-desc">${esc(sp.desc || '暂无介绍')}</div>
        <div class="sic-meta">
          <span>版本 <b>${esc(sp.version)}</b></span>
          <span>${fCnt} 个文件夹 · ${rCnt} 项资源</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${sp.folders.map(f => `<span class="tag tag-gray">${esc(f.name)} · ${f.resources.length}</span>`).join('') || '<span class="muted" style="font-size:12px">暂无文件夹</span>'}
        </div>
        <div class="sc-foot">
          <button class="btn btn-sm btn-primary" data-enter-sub="${sp.id}">进入资源管理 →</button>
        </div>
      </div>`;
    }).join('')}</div>` : emptyState('暂无子项目', '先在「子项目」页签下创建子项目，才能维护文件夹与资源')}`;

  $$('[data-enter-sub]').forEach(b => b.onclick = () => {
    go('detail', { projectId: p.id, subId: b.dataset.enterSub, tab: 'folders', folderId: null });
  });
}

function renderFoldersTab(p, box) {
  // 一级项目不再直接管理文件夹与资源，改为汇总展示所有子项目的资源情况
  if (!state.subId) { renderResourceSummary(p, box); return; }
  const host = getFolderHost();
  if (!state.folderId || !host.folders.find(f => f.id === state.folderId)) {
    state.folderId = host.folders[0] ? host.folders[0].id : null;
  }
  const folder = host.folders.find(f => f.id === state.folderId);
  box.innerHTML = `
    <div class="folder-layout">
      <div class="card folder-list">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px 10px">
          <span class="subtle" style="font-size:12px;font-weight:600">文件夹</span>
          <button class="text-btn" data-add-folder>＋ 新建</button>
        </div>
        ${host.folders.map(f => `
          <div class="folder-item ${folder && f.id === folder.id ? 'active' : ''}" data-folder="${f.id}">
            <span class="folder-ico">📁</span><span>${esc(f.name)}</span>
            <span class="fcount">${f.resources.length}</span>
          </div>`).join('')}
      </div>
      <div class="card card-body">
        ${folder ? `
          <div class="page-head" style="margin-bottom:14px">
            <div>
              <div style="font-size:16px;font-weight:700">📂 ${esc(folder.name)}</div>
              <div class="muted" style="font-size:12px;margin-top:3px">共 ${folder.resources.length} 项资源 · 覆盖上传保留历史版本</div>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-sm" data-upload-file>⬆ 上传文件</button>
              <button class="btn btn-sm" data-add-link>↗ 录入链接</button>
            </div>
          </div>
          <div id="resList">${renderResourceList(folder)}</div>
        ` : `<div class="empty"><div class="empty-icon">📁</div><div class="empty-title">暂无文件夹</div><div class="empty-desc">点击左侧「新建」创建文件夹</div></div>`}
      </div>
    </div>`;

  $$('[data-folder]').forEach(el => el.onclick = () => { state.folderId = el.dataset.folder; renderFoldersTab(p, box); });
  $('[data-add-folder]').onclick = () => openFolderModal(p);
  const uf = $('[data-upload-file]'); if (uf) uf.onclick = () => openUploadModal();
  const al = $('[data-add-link]'); if (al) al.onclick = () => openLinkModal();
  bindResourceActions();
}

function renderResourceList(folder) {
  if (!folder.resources.length) return `<div class="empty" style="padding:34px"><div class="empty-icon">📄</div><div class="empty-title">该文件夹暂无资源</div><div class="empty-desc">上传文件或录入外部链接</div></div>`;
  return folder.resources.map(r => `
    <div class="res-item">
      <div class="res-ico">${r.type === 'link' ? '🔗' : '📄'}</div>
      <div class="res-main">
        <div class="res-name">${esc(r.name)} ${r.versions && r.versions.length > 1 ? `<span class="tag tag-info">${r.versions.length} 个版本</span>` : ''}</div>
        <div class="res-meta">${esc(r.meta || '')} · ${r.versions && r.versions.length ? '当前 ' + esc(r.versions[0].v) : ''}</div>
        ${r.type === 'link' ? `<div class="res-url">${esc(r.url)}</div>` : ''}
      </div>
      <div class="row-actions">
        <button class="text-btn" data-res-view="${r.id}">查看</button>
        ${r.type === 'file' ? `<button class="text-btn" data-res-ver="${r.id}">版本</button>` : ''}
        <button class="text-btn" data-res-rename="${r.id}">重命名</button>
        <button class="text-btn" data-res-move="${r.id}">移动</button>
        <button class="text-btn danger" data-res-del="${r.id}">删除</button>
      </div>
    </div>`).join('');
}

function currentFolder() { return getFolderHost().folders.find(f => f.id === state.folderId); }

function bindResourceActions() {
  $$('[data-res-view]').forEach(b => b.onclick = () => {
    const f = currentFolder(); const r = f.resources.find(x => x.id === b.dataset.resView);
    openModal('资源详情', `
      <div class="form-row"><label>名称</label><div class="form-control" style="background:#f9fafb">${esc(r.name)}</div></div>
      <div class="form-row"><label>类型</label><div class="form-control" style="background:#f9fafb">${r.type === 'link' ? '外部链接' : '文件'}</div></div>
      ${r.type === 'link' ? `<div class="form-row"><label>链接地址</label><div class="form-control" style="background:#f9fafb;word-break:break-all">${esc(r.url)}</div></div>` : ''}
      <div class="form-row"><label>信息</label><div class="form-control" style="background:#f9fafb">${esc(r.meta || '')}</div></div>
      <div class="section-label">操作日志（记录操作人）</div>
      ${(r.logs || []).map(l => `<div class="log-row"><div class="log-time">${fmt(l.time)}</div><div class="log-detail">${esc(l.act)} · <span class="hl">${esc(l.op)}</span></div></div>`).join('') || '<div class="muted">暂无日志</div>'}
    `, [{ text: '关闭', cls: 'btn-primary', fn: closeModal }]);
  });
  $$('[data-res-ver]').forEach(b => b.onclick = () => {
    const f = currentFolder(); const r = f.resources.find(x => x.id === b.dataset.resVer);
    openModal('版本记录 · ' + r.name, `
      <div class="info-banner">覆盖上传会保留历史版本，可回查任意历史版本。</div>
      ${r.versions.map((v, i) => `
        <div class="res-item">
          <div class="res-ico">${i === 0 ? '⭐' : '🕘'}</div>
          <div class="res-main"><div class="res-name">${esc(v.v)} ${i === 0 ? '<span class="tag tag-success">当前版本</span>' : ''}</div>
          <div class="res-meta">${fmt(v.time)} · 操作人 ${esc(v.op)} · ${esc(v.note || '')}</div></div>
          ${i > 0 ? `<button class="btn btn-sm" data-restore-ver="${i}">恢复此版本</button>` : ''}
        </div>`).join('')}
      <div class="divider"></div>
      <button class="btn btn-primary" id="newVersionBtn">⬆ 覆盖上传新版本</button>
    `, [{ text: '关闭', cls: '', fn: closeModal }], 'wide');
    $$('[data-restore-ver]').forEach(rb => rb.onclick = () => {
      const idx = +rb.dataset.restoreVer;
      const [v] = r.versions.splice(idx, 1);
      r.versions.unshift({ ...v, note: '由历史版本恢复', op: currentUser().name, time: now() });
      r.logs.unshift({ time: now(), op: currentUser().name, act: `恢复版本至 ${v.v}` });
      addLog('文件版本', `恢复「${r.name}」至 ${v.v}`);
      persist(); closeModal(); renderTab(); toast('版本已恢复', 'success');
    });
    $('#newVersionBtn').onclick = () => openUploadModal(r);
  });
  $$('[data-res-rename]').forEach(b => b.onclick = () => {
    const f = currentFolder(); const r = f.resources.find(x => x.id === b.dataset.resRename);
    openModal('重命名', `<div class="form-row"><label>资源名称</label><input class="form-control" id="rn" value="${esc(r.name)}"></div>`, [
      { text: '取消', fn: closeModal }, { text: '保存', cls: 'btn-primary', fn: () => {
        const n = $('#rn').value.trim(); if (!n) return;
        r.name = n; r.logs.unshift({ time: now(), op: currentUser().name, act: `重命名为 ${n}` });
        addLog('重命名资源', `将资源重命名为「${n}」`); persist(); closeModal(); renderTab(); toast('已重命名', 'success');
      }}
    ]);
  });
  $$('[data-res-move]').forEach(b => b.onclick = () => {
    const host = getFolderHost(); const f = currentFolder(); const r = f.resources.find(x => x.id === b.dataset.resMove);
    openModal('移动资源', `<div class="form-row"><label>目标文件夹</label><select class="form-control" id="mv">${host.folders.filter(x => x.id !== f.id).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div>`, [
      { text: '取消', fn: closeModal }, { text: '移动', cls: 'btn-primary', fn: () => {
        const tid = $('#mv').value; const tf = host.folders.find(x => x.id === tid);
        f.resources = f.resources.filter(x => x.id !== r.id); tf.resources.push(r);
        r.logs.unshift({ time: now(), op: currentUser().name, act: `移动至 ${tf.name}` });
        addLog('移动资源', `将「${r.name}」移动至「${tf.name}」`);
        persist(); closeModal(); renderTab(); toast('已移动', 'success');
      }}
    ]);
  });
  $$('[data-res-del]').forEach(b => b.onclick = () => {
    const f = currentFolder(); const r = f.resources.find(x => x.id === b.dataset.resDel);
    confirmModal(`确定删除「${r.name}」？`, () => {
      f.resources = f.resources.filter(x => x.id !== r.id);
      addLog('删除资源', `删除资源「${r.name}」`); persist(); renderTab(); toast('已删除', 'success');
    });
  });
}

function openFolderModal(p, isSub) {
  openModal('新建文件夹', `
    <div class="form-row"><label>文件夹名称</label><input class="form-control" id="fn" placeholder="自定义文件夹名称"></div>
    <div class="form-hint" style="margin-bottom:10px">默认推荐文件夹：${DEFAULT_FOLDERS.join('、')}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${DEFAULT_FOLDERS.map(n => `<button class="btn btn-sm" data-preset="${n}">${n}</button>`).join('')}</div>
  `, [{ text: '取消', fn: closeModal }, { text: '创建', cls: 'btn-primary', fn: () => {
    const n = $('#fn').value.trim(); if (!n) { toast('请输入文件夹名称', 'error'); return; }
    const host = getFolderHost(); host.folders.push({ id: uid('f'), name: n, isDefault: false, resources: [] });
    addLog('新建文件夹', `在「${host.name}」下新建文件夹「${n}」`);
    persist(); closeModal(); renderTab(); toast('文件夹已创建', 'success');
  }}]);
  $$('[data-preset]').forEach(b => b.onclick = () => { $('#fn').value = b.dataset.preset; });
}

function openUploadModal(existing) {
  openModal(existing ? '覆盖上传新版本' : '上传文件', `
    <div class="form-row"><label>文件名称 <span class="req">*</span></label><input class="form-control" id="upName" value="${esc(existing ? existing.name : '')}" placeholder="例如：需求说明.pdf"></div>
    <div class="form-row"><label>选择本地文件</label><input type="file" class="form-control" id="upFile"></div>
    ${existing ? `<div class="form-row"><label>版本说明</label><input class="form-control" id="upNote" placeholder="本次修改说明"></div>` : `<div class="form-hint">预览环境仅记录文件信息，不会真实存储文件内容。</div>`}
  `, [{ text: '取消', fn: closeModal }, { text: existing ? '上传新版本' : '确认上传', cls: 'btn-primary', fn: () => {
    const n = $('#upName').value.trim() || ($('#upFile').files[0] ? $('#upFile').files[0].name : '');
    if (!n) { toast('请填写文件名或选择文件', 'error'); return; }
    const f = currentFolder(); const op = currentUser().name; const t = now();
    if (existing) {
      const vNum = 'v' + (existing.versions.length + 1) + '.0';
      existing.versions.unshift({ v: vNum, time: t, op, note: $('#upNote').value.trim() });
      existing.meta = '文件 · 本次上传';
      existing.logs.unshift({ time: t, op, act: '覆盖上传 ' + vNum });
      addLog('上传文件', `覆盖上传「${n}」新版本 ${vNum}`);
    } else {
      f.resources.push({ id: uid('r'), type: 'file', name: n, meta: '文件 · 本地上传', versions: [{ v: 'v1.0', time: t, op, note: '初始上传' }], logs: [{ time: t, op, act: '上传文件' }] });
      addLog('上传文件', `上传「${n}」至「${f.name}」`);
    }
    persist(); closeModal(); renderTab(); toast(existing ? '新版本已上传' : '上传成功', 'success');
  }}]);
}

function openLinkModal() {
  openModal('录入外部链接', `
    <div class="form-row"><label>链接名称 <span class="req">*</span></label><input class="form-control" id="lkName" placeholder="例如：高保真原型（Figma）"></div>
    <div class="form-row"><label>链接地址 <span class="req">*</span></label><input class="form-control" id="lkUrl" placeholder="https://…"></div>
  `, [{ text: '取消', fn: closeModal }, { text: '录入', cls: 'btn-primary', fn: () => {
    const n = $('#lkName').value.trim(), u = $('#lkUrl').value.trim();
    if (!n || !u) { toast('请填写链接名称和地址', 'error'); return; }
    const f = currentFolder(); const t = now(); const op = currentUser().name;
    f.resources.push({ id: uid('r'), type: 'link', name: n, url: u, meta: '外部链接', versions: [], logs: [{ time: t, op, act: '录入链接' }] });
    addLog('录入链接', `录入外部链接「${n}」`); persist(); closeModal(); renderTab(); toast('链接已录入', 'success');
  }}]);
}

/* ============================================================
 * 模块3：子项目管理
 * ============================================================ */
function renderSubsTab(p, box) {
  const f = (state.subFilter || '').toLowerCase();
  let list = p.subProjects;
  if (f) list = list.filter(s => s.name.toLowerCase().includes(f));
  if (state.subStatusFilter) list = list.filter(s => s.status === state.subStatusFilter);
  box.innerHTML = `
    <div class="filter-bar">
      <input class="search-input" id="subSearch" placeholder="搜索子项目…" value="${esc(state.subFilter || '')}">
      <select id="subStatusSel"><option value="">全部状态</option>${STATUS.map(s => `<option value="${s}" ${state.subStatusFilter === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <div class="spacer"></div>
      <button class="btn btn-primary" data-new-sub>＋ 新建子项目</button>
    </div>
    <div class="info-banner">子项目用于版本迭代与独立功能更新，拥有独立字段、独立状态、独立文件夹体系（资源隔离），支持独立走完整交付流程，也可标记为「依附主项目灰度迭代」。</div>
    ${list.length ? `<div class="grid grid-2">${list.map(sp => `
      <div class="card sub-card">
        <div class="sc-top"><span class="sc-name">${esc(sp.name)}</span>${statusTag(sp.status)}</div>
        <div class="sc-desc">${esc(sp.desc || '暂无介绍')}</div>
        <div class="sc-meta">
          <span>版本 <b>${esc(sp.version)}</b></span>
          <span>总负责人 ${esc(sp.owner)}</span>
          <span>当前节点 <span class="hl">${esc(sp.currentOwner)}</span></span>
        </div>
        <div class="sc-meta">
          <span>${sp.mode === 'grey' ? '<span class="tag tag-warn">依附主项目灰度迭代</span>' : '<span class="tag tag-info">独立交付流程</span>'}</span>
          <span>${sp.folders.length} 个文件夹 · ${sp.handovers.length} 条交接</span>
        </div>
        <div class="sc-foot">
          <button class="btn btn-sm" data-sub-open="${sp.id}">进入详情</button>
          <button class="btn btn-sm" data-sub-edit="${sp.id}">编辑</button>
          <button class="btn btn-sm" data-sub-handover="${sp.id}">发起交接</button>
          <button class="btn btn-sm btn-danger" data-sub-del="${sp.id}">删除</button>
        </div>
      </div>`).join('')}</div>` : emptyState('暂无子项目', '点击「新建子项目」创建版本迭代或功能更新')}`;

  $('#subSearch').oninput = e => { state.subFilter = e.target.value; renderSubsTab(p, box); $('#subSearch').focus(); };
  $('#subStatusSel').onchange = e => { state.subStatusFilter = e.target.value; renderSubsTab(p, box); };
  $('[data-new-sub]').onclick = () => openSubProjectModal(p);
  $$('[data-sub-open]').forEach(b => b.onclick = () => go('detail', { projectId: p.id, subId: b.dataset.subOpen, tab: 'folders', folderId: null }));
  $$('[data-sub-edit]').forEach(b => b.onclick = () => openSubProjectModal(p, p.subProjects.find(s => s.id === b.dataset.subEdit)));
  $$('[data-sub-handover]').forEach(b => b.onclick = () => openHandoverModal(p, p.subProjects.find(s => s.id === b.dataset.subHandover)));
  $$('[data-sub-del]').forEach(b => b.onclick = () => {
    const sp = p.subProjects.find(s => s.id === b.dataset.subDel);
    confirmModal(`确定删除子项目「${sp.name}」？其资源与记录将一并删除。`, () => {
      p.subProjects = p.subProjects.filter(s => s.id !== sp.id);
      addLog('删除子项目', `删除子项目「${sp.name}」`); persist(); renderTab(); toast('已删除', 'success');
    });
  });
}

function openSubProjectModal(p, sp) {
  const edit = !!sp;
  const v = sp || {};
  openModal(edit ? '编辑子项目' : '新建子项目', `
    <div class="form-row"><label>子项目名称 <span class="req">*</span></label><input class="form-control" id="s_name" value="${esc(v.name || '')}" placeholder="例如：V2.1 审核助手迭代"></div>
    <div class="form-row"><label>子项目介绍</label><textarea class="form-control" id="s_desc">${esc(v.desc || '')}</textarea></div>
    <div class="form-grid-2">
      <div class="form-row"><label>子项目域名（可选）</label><input class="form-control" id="s_domain" value="${esc(v.domain || '')}" placeholder="https://…（非必填）"></div>
      <div class="form-row"><label>版本号</label><input class="form-control" id="s_ver" value="${esc(v.version || 'v1.0.0')}"></div>
    </div>
    <div class="form-grid-2">
      <div class="form-row"><label>子项目总负责人 <span class="req">*</span></label><select class="form-control" id="s_owner">${MEMBERS.filter(m => m.role !== '查看者').map(m => `<option value="${m.name}" ${v.owner === m.name ? 'selected' : ''}>${m.name}（${m.role}）</option>`).join('')}</select></div>
      <div class="form-row"><label>子项目状态</label><select class="form-control" id="s_status">${STATUS.map(s => `<option value="${s}" ${v.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
    </div>
    <div class="form-row"><label>交付模式</label>
      <select class="form-control" id="s_mode">
        <option value="independent" ${v.mode === 'independent' ? 'selected' : ''}>独立走完整交付流程</option>
        <option value="grey" ${v.mode === 'grey' ? 'selected' : ''}>依附主项目灰度迭代</option>
      </select>
    </div>
  `, [{ text: '取消', fn: closeModal }, { text: edit ? '保存' : '创建', cls: 'btn-primary', fn: () => {
    const name = $('#s_name').value.trim(); if (!name) { toast('请填写子项目名称', 'error'); return; }
    const data = { name, desc: $('#s_desc').value.trim(), domain: $('#s_domain').value.trim(), version: $('#s_ver').value.trim() || 'v1.0.0', owner: $('#s_owner').value, status: $('#s_status').value, mode: $('#s_mode').value };
    if (edit) { Object.assign(sp, data); addLog('编辑子项目', `修改子项目「${name}」`); toast('已保存', 'success'); }
    else {
      p.subProjects.push({ id: uid('sp'), ...data, currentOwner: data.owner, createdAt: now(),
        folders: DEFAULT_FOLDERS.map(n => ({ id: uid('f'), name: n, isDefault: true, resources: [] })),
        handovers: [], deployTickets: [], publishRecords: [] });
      addLog('新建子项目', `在主项目「${p.name}」下创建子项目「${name}」`); toast('子项目创建成功', 'success');
    }
    persist(); closeModal(); renderTab();
  }}], 'wide');
}

/* ============================================================
 * 模块4：项目流转 & 交接流程（核心）
 * ============================================================ */
function allHandoverTargets(host, p) {
  // 依据主线推断下一阶段及默认接收角色
  const cur = host.status;
  const map = {
    '未开始': { next: '产品制作中', role: '产品负责人' },
    '产品制作中': { next: '开发中', role: '开发' },
    '开发中': { next: '测试中', role: '测试' },
    '测试中': { next: '待部署', role: '运维' },
    '待部署': { next: '已上线', role: '运维' },
    '已上线': { next: '已归档', role: '产品负责人' }
  };
  return map[cur] || null;
}

function openHandoverModal(p, sp) {
  const host = sp || p;
  const label = sp ? `子项目「${sp.name}」` : `项目「${p.name}」`;
  if (!canHandover(p)) {
    toast('只有当前节点负责人（或项目总负责人/管理员兜底）可发起交接', 'error');
    return;
  }
  const targetInfo = allHandoverTargets(host, p);
  const isTesting = host.status === '测试中';
  const isDeploy = host.status === '待部署';
  openModal('发起交接流转 · ' + label, `
    <div class="info-banner">
      流程：产品制作 → 移交开发 → 开发完成 → 移交测试 → 测试通过 → 移交运维部署 → 部署完成 → 发布上线
    </div>
    <div class="form-row">
      <label>当前节点 / 交接前状态</label>
      <div class="form-control" style="background:#f9fafb">${statusTag(host.status)} · 当前负责人 <span class="hl">${esc(host.currentOwner)}</span></div>
    </div>
    ${isTesting ? `<div class="form-row"><label>测试结果 <span class="req">*</span></label>
      <select class="form-control" id="h_testResult">
        <option value="pass">通过 → 交接给运维部署</option>
        <option value="fail">不通过 → 回退交接给开发</option>
      </select></div>` : ''}
    <div class="form-row">
      <label>接收人（下一阶段负责人） <span class="req">*</span></label>
      <select class="form-control" id="h_receiver">
        ${MEMBERS.filter(m => m.role !== '查看者').map(m => `<option value="${m.name}" ${targetInfo && m.role === targetInfo.role ? 'selected' : ''}>${m.name}（${m.role}）</option>`).join('')}
      </select>
      <div class="form-hint" id="h_hint">${targetInfo ? `建议接收角色：${targetInfo.role}，交接后状态自动切换为「${targetInfo.next}」` : '当前状态不可继续流转'}</div>
    </div>
    <div class="form-row"><label>交接备注</label><textarea class="form-control" id="h_note" placeholder="说明本阶段成果、注意事项、bug 清单等"></textarea></div>
    <div class="form-row"><label>附带附件</label><input class="form-control" id="h_attach" placeholder="多个附件用逗号分隔，例如：需求说明.pdf, bug清单.xlsx"></div>
    ${isDeploy ? `<div class="info-banner warn">待部署节点：请先在「部署与发布」中记录部署工单与部署结果，部署成功后方可发布上线。</div>` : ''}
  `, [{ text: '取消', fn: closeModal }, { text: '确认交接', cls: 'btn-primary', fn: () => {
    const receiver = $('#h_receiver').value;
    if (!receiver) { toast('请选择接收人', 'error'); return; }
    let toStatus = targetInfo ? targetInfo.next : null;
    let direction = 'forward';
    let note = $('#h_note').value.trim();
    if (isTesting && $('#h_testResult').value === 'fail') {
      toStatus = '开发中'; direction = 'rollback';
      note = '【测试不通过 · 回退】' + (note || '缺陷未修复，退回开发');
    }
    if (!toStatus) { toast('当前状态不支持继续流转', 'error'); return; }
    const attach = $('#h_attach').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    const fromStatus = host.status;
    const me = currentUser().name;
    const rec = { id: uid('h'), flowId: flowId(), time: now(), fromStatus, toStatus, from: me, to: receiver, note, attachments: attach, direction, received: false };
    host.handovers.push(rec);
    host.status = toStatus;
    host.currentOwner = receiver;
    addLog('状态流转交接', `${label} 由 ${fromStatus} → ${toStatus}，交接人 ${me} → 接收人 ${receiver}`);
    addMessage('交接任务待接收', `${label} 已交接给你：${fromStatus} → ${toStatus}。备注：${note || '无'}`, 'handover', receiver);
    persist(); closeModal(); render(); toast('交接成功，状态已更新为「' + toStatus + '」', 'success');
  }}], 'wide');
}

function renderFlowTab(p, box) {
  const sp = state.subId ? p.subProjects.find(s => s.id === state.subId) : null;
  const host = sp || p;
  const label = sp ? `子项目「${sp.name}」` : '项目';
  const hs = host.handovers.slice().sort((a, b) => new Date(b.time) - new Date(a.time));
  box.innerHTML = `
    <div class="card card-body" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div>
        <div style="font-size:15px;font-weight:700">${label} · 流转交接</div>
        <div class="subtle" style="font-size:12px;margin-top:3px">当前状态 ${statusTag(host.status)} · 当前节点负责人 <span class="hl">${esc(host.currentOwner)}</span></div>
      </div>
      <button class="btn btn-primary" data-flow-handover>发起交接流转</button>
    </div>
    <div class="card card-body">
      <div class="card-title" style="margin-bottom:6px">交接记录台账</div>
      <div class="subtle" style="font-size:12px;margin-bottom:18px">所有交接记录永久留存，不可删除。每条记录含操作流水 ID 用于追溯。</div>
      ${hs.length ? `<div class="timeline">${hs.map(h => `
        <div class="tl-item">
          <div class="tl-dot ${h.direction === 'rollback' ? 'rollback' : ''}">${h.direction === 'rollback' ? '↩' : '·'}</div>
          <div class="tl-head">
            <span class="tl-title">${h.direction === 'rollback' ? '回退交接' : '阶段交接'}</span>
            ${statusTag(h.fromStatus)}<span class="muted">→</span>${statusTag(h.toStatus)}
            ${h.direction === 'rollback' ? '<span class="tag tag-danger">回退</span>' : ''}
            <span class="tl-time">${fmt(h.time)}</span>
          </div>
          <div class="tl-body">
            <div class="tl-flow"><span class="person">${esc(h.from)}</span><span class="muted">（交接人/交出）</span><span class="arrow">→</span><span class="person hl">${esc(h.to)}</span><span class="muted">（接收人/承接）</span></div>
            <div class="tl-note">备注：${esc(h.note || '无')}</div>
            ${h.attachments && h.attachments.length ? `<div class="tl-attach">📎 附件：${h.attachments.map(a => esc(a)).join('、')}</div>` : ''}
            <div class="tl-id mt16">流水 ID：${esc(h.flowId)}</div>
          </div>
        </div>`).join('')}</div>` : emptyState('暂无交接记录', '点击「发起交接流转」开始')}
    </div>`;
  $('[data-flow-handover]').onclick = () => openHandoverModal(p, sp);
}

/* ---------- 项目详情：部署与发布 Tab ---------- */
function renderDeployTab(p, box) {
  const dts = p.deployTickets;
  const prs = p.publishRecords;
  box.innerHTML = `
    <div class="card card-body" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div>
        <div style="font-size:15px;font-weight:700">部署与发布 · ${esc(p.name)}</div>
        <div class="subtle" style="font-size:12px;margin-top:3px">当前状态 ${statusTag(p.status)} · 当前节点负责人 <span class="hl">${esc(p.currentOwner)}</span></div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn" data-dt-new>记录部署工单</button>
        <button class="btn btn-primary" data-pb-new>发起发布</button>
      </div>
    </div>
    <div class="info-banner">前提：部署成功后才出现【发起发布】入口。发布类型支持灰度发布 / 全量发布，可设置发布审批。</div>
    <div class="grid grid-2">
      <div class="card card-body">
        <div class="card-title" style="margin-bottom:12px">部署工单</div>
        ${dts.length ? dts.map(d => `
          <div class="res-item">
            <div class="res-ico">🛠</div>
            <div class="res-main">
              <div class="res-name">${esc(d.env)} 环境 · ${d.result === '部署成功' ? '<span class="tag tag-success">部署成功</span>' : '<span class="tag tag-danger">部署失败</span>'}</div>
              <div class="res-meta">部署时间 ${fmt(d.deployTime)}${d.reason ? ' · 失败原因：' + esc(d.reason) : ''}</div>
            </div>
          </div>`).join('') : '<div class="muted" style="font-size:12px">暂无部署工单</div>'}
      </div>
      <div class="card card-body">
        <div class="card-title" style="margin-bottom:12px">发布记录</div>
        ${prs.length ? prs.map(r => `
          <div class="res-item">
            <div class="res-ico">🚀</div>
            <div class="res-main">
              <div class="res-name">${esc(r.type)} · ${esc(r.version)} · <span class="tag tag-success">${esc(r.result)}</span></div>
              <div class="res-meta">发布人 ${esc(r.operator)} · ${fmt(r.time)} · 域名 ${esc(r.domain || '—')} · 审批 ${esc(r.approval || '无需审批')}</div>
            </div>
          </div>`).join('') : '<div class="muted" style="font-size:12px">暂无发布记录</div>'}
      </div>
    </div>`;
  $('[data-dt-new]').onclick = () => openDeployModal(p.id, p);
  $('[data-pb-new]').onclick = () => openPublishModal(p.id, p);
}

/* ---------- 项目详情：项目权限 Tab ---------- */
function renderPermsTab(p, box) {
  box.innerHTML = `
    <div class="card card-body" style="margin-bottom:16px">
      <div class="card-title" style="margin-bottom:10px">项目级权限 · ${esc(p.name)}</div>
      <div class="info-banner">子项目默认继承主项目权限，支持单独调整；只有当前节点负责人可发起下一环节交接，管理员 / 项目总负责人可强制转交。</div>
      <label style="font-size:13px"><input type="checkbox" id="dpInherit" ${p.perms.inherit ? 'checked' : ''}> 子项目继承主项目权限</label>
    </div>
    <div class="card">
      <div class="card-head"><span class="card-title">成员权限分配</span></div>
      <div class="card-body table-wrap">
        <table><thead><tr><th>成员</th><th>预设角色</th><th>角色权限说明</th><th>本项目权限</th></tr></thead>
        <tbody>${MEMBERS.map(m => `<tr>
          <td class="cell-title">${esc(m.name)}</td>
          <td>${roleTag(m.role)}</td>
          <td class="subtle" style="font-size:12px">${ROLE_DESC[m.role]}</td>
          <td><select class="form-control" style="width:auto" data-dp-member="${m.id}">
            <option value="inherit" ${((p.perms.overrides[m.id] || '继承角色') === '继承角色') ? 'selected' : ''}>继承角色</option>
            <option value="none" ${p.perms.overrides[m.id] === '无权限' ? 'selected' : ''}>无权限</option>
            <option value="full" ${p.perms.overrides[m.id] === '全部权限' ? 'selected' : ''}>全部权限</option>
          </select></td>
        </tr>`).join('')}</tbody></table>
      </div>
    </div>`;
  $('#dpInherit').onchange = e => { p.perms.inherit = e.target.checked; persist(); toast('权限继承设置已更新', 'success'); };
  $$('[data-dp-member]').forEach(s => s.onchange = () => {
    const v = s.value;
    p.perms.overrides[s.dataset.dpMember] = v === 'none' ? '无权限' : v === 'full' ? '全部权限' : '继承角色';
    addLog('权限调整', `调整「${p.name}」成员权限`); persist(); toast('成员权限已更新', 'success');
  });
}

/* ---------- 交接中心（待我接收） ---------- */
function pendingHandovers() {
  const arr = [];
  DB.projects.forEach(p => {
    p.handovers.forEach(h => { if (h.received === false) arr.push({ ...h, pname: p.name, pid: p.id, isSub: false }); });
    p.subProjects.forEach(sp => sp.handovers.forEach(h => {
      if (h.received === false) arr.push({ ...h, pname: p.name + ' / ' + sp.name, pid: p.id, sid: sp.id, isSub: true });
    }));
  });
  return arr.sort((a, b) => new Date(b.time) - new Date(a.time));
}

function renderHandoverCenter() {
  const me = currentUser().name;
  const mine = pendingHandovers().filter(h => h.to === me);
  const all = pendingHandovers();
  $('#content').innerHTML = `
    <div class="page-head">
      <div><div class="page-title">交接中心</div><div class="page-desc">待接收的交接任务与流转通知，仅当前节点负责人可承接下一环节。</div></div>
    </div>
    <div class="card">
      <div class="card-head">
        <span class="card-title">待我接收 · ${mine.length} 项</span>
        <span class="muted" style="font-size:12px">当前视角：${esc(me)}（${currentUser().role}）</span>
      </div>
      <div class="card-body">
        ${mine.length ? mine.map(h => `
          <div class="res-item">
            <div class="res-ico">⇄</div>
            <div class="res-main">
              <div class="res-name">${esc(h.pname)} · ${esc(h.fromStatus)} → ${esc(h.toStatus)} ${h.direction === 'rollback' ? '<span class="tag tag-danger">回退</span>' : ''}</div>
              <div class="res-meta">交接人 ${esc(h.from)} → 接收人 ${esc(h.to)} · ${fmt(h.time)}</div>
              <div class="res-meta">备注：${esc(h.note || '无')}</div>
              <div class="tl-id">流水 ID：${esc(h.flowId)}</div>
            </div>
            <button class="btn btn-primary btn-sm" data-receive="${h.id}">接收任务</button>
          </div>`).join('') : emptyState('暂无待接收任务', '切换角色视角或前往项目发起交接')}
      </div>
    </div>
    <div class="card mt16">
      <div class="card-head"><span class="card-title">全部待接收交接 · ${all.length} 项</span></div>
      <div class="card-body">
        ${all.length ? all.map(h => `
          <div class="notice-item" style="padding:10px 0">
            <div class="notice-main">
              <div class="notice-title">${esc(h.pname)}：${esc(h.fromStatus)} → ${esc(h.toStatus)}</div>
              <div class="notice-text">${esc(h.from)} → ${esc(h.to)} · ${fmt(h.time)}</div>
            </div>
            ${h.to === me ? '<span class="tag tag-warn">待你接收</span>' : `<span class="tag tag-gray">待 ${esc(h.to)} 接收</span>`}
          </div>`).join('') : '<div class="muted" style="font-size:12px">暂无</div>'}
      </div>
    </div>`;
  $$('[data-receive]').forEach(b => b.onclick = () => {
    const h = pendingHandovers().find(x => x.id === b.dataset.receive);
    if (!h) return;
    const p = getProject(h.pid);
    const host = h.isSub ? p.subProjects.find(s => s.id === h.sid) : p;
    const rec = host.handovers.find(x => x.id === h.id);
    rec.received = true;
    addMessage('交接任务已接收', `你已接收「${h.pname}」的交接任务（${h.toStatus}）。`, 'received', me);
    addLog('接收交接', `${me} 接收「${h.pname}」交接，流水 ${h.flowId}`);
    persist(); render(); toast('已接收交接任务', 'success');
  });
}

/* ============================================================
 * 模块5：部署 & 发布上线
 * ============================================================ */
function renderDeploy() {
  const live = DB.projects.filter(p => !p.deleted);
  const toDeploy = live.filter(p => p.status === '待部署' || p.deployTickets.length);
  const online = live.filter(p => p.publishRecords.length);
  $('#content').innerHTML = `
    <div class="page-head">
      <div><div class="page-title">部署与发布</div><div class="page-desc">运维处理部署工单，部署成功后发起发布（灰度 / 全量），汇总上线记录台账。</div></div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head"><span class="card-title">部署工单</span><span class="muted" style="font-size:12px">运维（当前节点负责人）接收待部署项目/子项目</span></div>
      <div class="card-body">
        ${toDeploy.length ? `<div class="table-wrap"><table>
          <thead><tr><th>项目 / 子项目</th><th>当前状态</th><th>当前节点负责人</th><th>部署记录</th><th style="text-align:right">操作</th></tr></thead>
          <tbody>${toDeploy.flatMap(p => {
            const base = [{ name: p.name, id: p.id, sub: false, status: p.status, owner: p.currentOwner, tickets: p.deployTickets, records: p.publishRecords, proj: p }];
            p.subProjects.forEach(sp => { if (sp.status === '待部署' || sp.deployTickets.length) base.push({ name: p.name + ' / ' + sp.name, id: sp.id, sub: true, status: sp.status, owner: sp.currentOwner, tickets: sp.deployTickets, records: sp.publishRecords, proj: p, sp }); });
            return base;
          }).map(t => `<tr>
            <td><div class="cell-title">${esc(t.name)}</div></td>
            <td>${statusTag(t.status)}</td>
            <td>${esc(t.owner)}</td>
            <td>${t.tickets.length ? t.tickets.map(d => `<div class="cell-sub">${esc(d.env)} · ${esc(d.result)} · ${fmt(d.deployTime)}</div>`).join('') : '<span class="muted">暂无</span>'}</td>
            <td><div class="row-actions" style="justify-content:flex-end">
              <button class="text-btn" data-new-deploy="${t.sub ? 'sub:' + t.id : t.id}" data-pid="${t.id}">记录部署工单</button>
              ${t.tickets.some(d => d.result === '部署成功') ? `<button class="text-btn" data-publish="${t.sub ? 'sub:' + t.id : t.id}">发起发布</button>` : ''}
            </div></td>
          </tr>`).join('')}</tbody>
        </table></div>` : emptyState('暂无待部署项目', '项目进入「待部署」状态后在此处理')}
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">上线记录台账</span><span class="muted" style="font-size:12px">汇总所有主 / 子项目上线历史，含交接链路</span></div>
      <div class="card-body" id="onlineLedger"></div>
    </div>`;
  renderLedger(online);

  $$('[data-new-deploy]').forEach(b => b.onclick = () => openDeployModal(b.dataset.newDeploy));
  $$('[data-publish]').forEach(b => b.onclick = () => openPublishModal(b.dataset.publish));
}

function resolveHost(compound, p) {
  if (compound.startsWith('sub:')) return p.subProjects.find(s => s.id === compound.slice(4));
  return p;
}

function renderLedger(onlineList) {
  const rows = [];
  onlineList.forEach(p => {
    p.publishRecords.forEach(r => rows.push({ name: p.name, ...r }));
    p.subProjects.forEach(sp => sp.publishRecords.forEach(r => rows.push({ name: p.name + ' / ' + sp.name, ...r })));
  });
  rows.sort((a, b) => new Date(b.time) - new Date(a.time));
  $('#onlineLedger').innerHTML = rows.length ? `<div class="table-wrap"><table>
    <thead><tr><th>项目</th><th>发布类型</th><th>发布版本</th><th>关联域名</th><th>发布操作人</th><th>审批</th><th>发布时间</th><th>结果</th></tr></thead>
    <tbody>${rows.map(r => `<tr>
      <td class="cell-title">${esc(r.name)}</td>
      <td>${r.type === '灰度发布' ? '<span class="tag tag-warn">灰度发布</span>' : '<span class="tag tag-info">全量发布</span>'}</td>
      <td>${esc(r.version)}</td><td class="muted">${esc(r.domain || '—')}</td>
      <td>${esc(r.operator)}</td><td class="muted">${esc(r.approval || '无需审批')}</td>
      <td class="muted">${fmt(r.time)}</td><td><span class="tag tag-success">${esc(r.result)}</span></td>
    </tr>`).join('')}</tbody></table></div>` : '<div class="muted" style="font-size:12px">暂无上线记录</div>';
}

function openDeployModal(compound, p) {
  if (!p) p = findPByCompound(compound);
  const host = resolveHost(compound, p);
  if (!isAdmin() && currentUser().role !== '运维' && host.currentOwner !== currentUser().name) {
    toast('仅运维（当前节点负责人）可处理部署', 'error'); return;
  }
  openModal('部署工单 · ' + host.name, `
    <div class="form-row"><label>部署环境 <span class="req">*</span></label>
      <select class="form-control" id="d_env"><option>测试</option><option>预发</option><option selected>生产</option></select></div>
    <div class="form-row"><label>部署时间</label><input class="form-control" id="d_time" type="datetime-local"></div>
    <div class="form-row"><label>部署结果 <span class="req">*</span></label>
      <select class="form-control" id="d_result"><option>部署成功</option><option>部署失败</option></select></div>
    <div class="form-row" id="d_reason_row" style="display:none"><label>失败原因</label><textarea class="form-control" id="d_reason" placeholder="填写部署失败原因，可发起回退交接"></textarea></div>
  `, [{ text: '取消', fn: closeModal }, { text: '提交部署工单', cls: 'btn-primary', fn: () => {
    const result = $('#d_result').value;
    const reason = $('#d_reason') ? $('#d_reason').value.trim() : '';
    if (result === '部署失败' && !reason) { toast('部署失败需填写失败原因', 'error'); return; }
    const tv = $('#d_time').value;
    host.deployTickets.push({ id: uid('d'), env: $('#d_env').value, deployTime: tv ? new Date(tv).toISOString() : now(), result, reason });
    addLog('部署工单', `${host.name} 部署${result}（${$('#d_env').value}）`);
    if (result === '部署成功') addMessage('部署完成', `${host.name} 部署成功，可发起发布。`, 'deploy', host.owner);
    persist(); closeModal(); render(); toast(result === '部署成功' ? '部署成功，已解锁发布入口' : '部署失败，可发起回退交接', result === '部署成功' ? 'success' : 'error');
  }}]);
  $('#d_result').onchange = e => { $('#d_reason_row').style.display = e.target.value === '部署失败' ? '' : 'none'; };
}

function openPublishModal(compound, p) {
  if (!p) p = findPByCompound(compound);
  const host = resolveHost(compound, p);
  const ok = host.deployTickets.some(d => d.result === '部署成功');
  if (!ok) { toast('部署成功后才能发起发布', 'error'); return; }
  if (!isAdmin() && currentUser().role !== '运维' && host.currentOwner !== currentUser().name) {
    toast('仅运维（当前节点负责人）/管理员可发布', 'error'); return;
  }
  openModal('发起发布 · ' + host.name, `
    <div class="form-row"><label>发布类型 <span class="req">*</span></label>
      <select class="form-control" id="pb_type"><option>灰度发布</option><option>全量发布</option></select></div>
    <div class="form-grid-2">
      <div class="form-row"><label>发布版本</label><input class="form-control" id="pb_ver" value="${esc(host.version || 'v1.0.0')}"></div>
      <div class="form-row"><label>关联域名</label><input class="form-control" id="pb_domain" value="${esc(host.domain || p.domain || '')}" placeholder="可选"></div>
    </div>
    <div class="form-row"><label>发布操作人</label><div class="form-control" style="background:#f9fafb">${esc(currentUser().name)}</div></div>
    <div class="form-row"><label>发布审批</label>
      <select class="form-control" id="pb_appr"><option>无需审批</option><option>需审批人确认后执行</option></select>
      <div class="form-hint">重要项目发布可设置审批人确认后才执行发布</div></div>
  `, [{ text: '取消', fn: closeModal }, { text: '确认发布', cls: 'btn-primary', fn: () => {
    const appr = $('#pb_appr').value;
    const rec = { id: uid('pb'), time: now(), operator: currentUser().name, version: $('#pb_ver').value.trim() || 'v1.0.0', domain: $('#pb_domain').value.trim(), type: $('#pb_type').value, result: '成功', approval: appr === '无需审批' ? '无需审批' : ('已审批 · ' + currentUser().name) };
    host.publishRecords.push(rec);
    if (host.status !== '已上线') { host.status = '已上线'; host.currentOwner = rec.operator; }
    addLog('发布上线', `${host.name} ${rec.type} ${rec.version}，操作人 ${rec.operator}`);
    persist(); closeModal(); render(); toast('发布成功，项目已上线', 'success');
  }}]);
}

/* ============================================================
 * 模块6：权限管理（基础版）
 * ============================================================ */
const ROLE_DESC = {
  '产品负责人': '新建项目、维护文档原型、发起交接流转、测试验收',
  '开发': '接收交接、更新开发进度',
  '测试': '接收交接、提交测试结果、发起通过/回退交接',
  '运维': '接收交接、部署、发起发布',
  '查看者': '仅查看项目信息与交接记录，不能修改/交接',
  '管理员': '全局兜底权限，可强制转交'
};
const ROLE_ICO = { '产品负责人': '📋', '开发': '💻', '测试': '🧪', '运维': '🛠', '查看者': '👁', '管理员': '🔑' };

function renderPermissions() {
  $('#content').innerHTML = `
    <div class="page-head">
      <div><div class="page-title">权限管理</div><div class="page-desc">预设角色、项目级成员权限分配，以及节点交接权限约束。</div></div>
    </div>
    <div class="role-grid">
      ${MEMBERS.map(m => `<div class="card role-card">
        <div class="rc-ico">${ROLE_ICO[m.role]}</div>
        <div class="rc-name">${esc(m.name)}</div>
        <div>${roleTag(m.role)}</div>
        <div class="rc-desc">${ROLE_DESC[m.role]}</div>
      </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head"><span class="card-title">项目级权限分配</span><span class="muted" style="font-size:12px">子项目默认继承主项目权限，支持单独调整</span></div>
      <div class="card-body">
        <div class="filter-bar">
          <select id="permProj" style="min-width:220px">${DB.projects.filter(p => !p.deleted).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
        </div>
        <div id="permTable"></div>
      </div>
    </div>
    <div class="card mt16">
      <div class="card-body">
        <div class="card-title" style="margin-bottom:10px">节点权限约束</div>
        <div class="info-banner">只有「当前节点负责人」才有权限发起下一环节交接；项目总负责人 / 管理员可强制转交（兜底权限）。</div>
        <div class="grid grid-3">
          <div class="card card-body"><div class="subtle" style="font-weight:600">产品制作中</div><div class="rc-desc" style="margin-top:5px">当前负责人（产品）维护 PRD、原型，完成后交接给开发</div></div>
          <div class="card card-body"><div class="subtle" style="font-weight:600">开发中</div><div class="rc-desc" style="margin-top:5px">当前负责人（开发）更新开发进度，完成后交接给测试</div></div>
          <div class="card card-body"><div class="subtle" style="font-weight:600">测试中</div><div class="rc-desc" style="margin-top:5px">上传测试结果、bug 清单；通过交接运维，不通过回退开发</div></div>
          <div class="card card-body"><div class="subtle" style="font-weight:600">待部署</div><div class="rc-desc" style="margin-top:5px">当前负责人（运维）处理部署</div></div>
          <div class="card card-body"><div class="subtle" style="font-weight:600">兜底权限</div><div class="rc-desc" style="margin-top:5px">管理员 / 项目总负责人可强制转交任意节点</div></div>
          <div class="card card-body"><div class="subtle" style="font-weight:600">查看者</div><div class="rc-desc" style="margin-top:5px">仅查看，不能修改与交接流转</div></div>
        </div>
      </div>
    </div>`;
  renderPermTable();
  $('#permProj').onchange = renderPermTable;
}

function renderPermTable() {
  const pid = $('#permProj').value;
  const p = getProject(pid);
  const box = $('#permTable');
  const inherit = p.perms.inherit;
  box.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap">
      <label style="font-size:13px"><input type="checkbox" id="permInherit" ${inherit ? 'checked' : ''}> 子项目继承主项目权限</label>
      <span class="muted" style="font-size:11px">关闭后可为每个子项目单独调整成员权限</span>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>成员</th><th>角色</th><th>主项目权限</th>${inherit ? '' : '<th>子项目权限（单独调整）</th>'}</tr></thead>
      <tbody>${MEMBERS.map(m => `<tr>
        <td class="cell-title">${esc(m.name)}</td>
        <td>${roleTag(m.role)}</td>
        <td><select class="form-control" style="width:auto" data-perm-member="${m.id}" data-scope="main">
          <option value="inherit" ${((p.perms.overrides[m.id] || '继承角色') === '继承角色') ? 'selected' : ''}>继承角色</option>
          <option value="none" ${p.perms.overrides[m.id] === '无权限' ? 'selected' : ''}>无权限</option>
          <option value="full" ${p.perms.overrides[m.id] === '全部权限' ? 'selected' : ''}>全部权限</option>
        </select></td>
        ${inherit ? '' : `<td><span class="muted" style="font-size:12px">继承主项目</span></td>`}
      </tr>`).join('')}</tbody></table></div>`;
  $('#permInherit').onchange = e => { p.perms.inherit = e.target.checked; persist(); renderPermTable(); toast('权限继承设置已更新', 'success'); };
  $$('[data-perm-member]').forEach(s => s.onchange = () => {
    const v = s.value;
    p.perms.overrides[s.dataset.permMember] = v === 'none' ? '无权限' : v === 'full' ? '全部权限' : '继承角色';
    addLog('权限调整', `调整「${p.name}」成员权限`); persist(); toast('成员权限已更新', 'success');
  });
}

/* ============================================================
 * 模块7：系统通用能力（消息中心 / 操作日志 / 全局搜索）
 * ============================================================ */
function renderMessages() {
  const me = currentUser().name;
  const list = DB.messages.filter(m => m.to === me || m.to === 'all');
  $('#content').innerHTML = `
    <div class="page-head">
      <div><div class="page-title">消息中心</div><div class="page-desc">待我接收的交接任务与通知提醒。</div></div>
      ${list.some(m => !m.read) ? '<button class="btn" id="readAll">全部标为已读</button>' : ''}
    </div>
    <div class="card">
      ${list.length ? list.map(m => `
        <div class="notice-item ${m.read ? '' : 'unread'}">
          <div class="notice-ico">${m.type === 'handover' ? '⇄' : m.type === 'received' ? '✓' : m.type === 'deploy' ? '🚀' : '🔔'}</div>
          <div class="notice-main">
            <div class="notice-title">${esc(m.title)} ${!m.read ? '<span class="unread-dot"></span>' : ''}</div>
            <div class="notice-text">${esc(m.text)}</div>
            <div class="notice-time">${fmt(m.time)}</div>
          </div>
          <div class="notice-actions">${!m.read ? `<button class="btn btn-sm" data-read="${m.id}">标为已读</button>` : ''}</div>
        </div>`).join('') : emptyState('暂无消息', '交接成功后会自动通知接收人')}
    </div>`;
  const ra = $('#readAll'); if (ra) ra.onclick = () => { list.forEach(m => m.read = true); persist(); render(); toast('已全部标为已读', 'success'); };
  $$('[data-read]').forEach(b => b.onclick = () => {
    const m = DB.messages.find(x => x.id === b.dataset.read); m.read = true; persist(); render();
  });
}

function renderLogs() {
  const f = state.logFilter || '';
  let list = DB.logs;
  if (f) list = list.filter(l => l.type.includes(f) || l.detail.includes(f));
  $('#content').innerHTML = `
    <div class="page-head">
      <div><div class="page-title">操作日志</div><div class="page-desc">全平台关键操作留痕：新建项目、上传文件、状态流转交接、发布等。</div></div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="filter-bar">
          <input class="search-input" id="logSearch" placeholder="搜索日志内容 / 类型…" value="${esc(f)}">
          <div class="spacer"></div><span class="muted" style="font-size:12px">共 ${list.length} 条</span>
        </div>
        ${renderLogsList(list, null)}
      </div>
    </div>`;
  $('#logSearch').oninput = e => { state.logFilter = e.target.value; renderLogs(); $('#logSearch').focus(); };
}

function renderLogsList(list, title) {
  const inner = list.length ? list.map(l => `
    <div class="log-row">
      <div class="log-time">${fmt(l.time)}</div>
      <div class="log-type"><span class="tag tag-gray">${esc(l.type)}</span></div>
      <div class="log-detail">${esc(l.detail)}</div>
      <div class="log-op">操作人：${esc(l.op)}</div>
    </div>`).join('') : '<div class="muted" style="font-size:12px;padding:20px;text-align:center">暂无日志</div>';
  return title ? `<div class="card-title" style="margin-bottom:12px">${esc(title)}</div>${inner}` : inner;
}

/* ---------- 全局搜索 ---------- */
function globalSearch(q) {
  q = q.trim().toLowerCase();
  const out = [];
  if (!q) return out;
  DB.projects.filter(p => !p.deleted).forEach(p => {
    if (p.name.toLowerCase().includes(q) || (p.domain || '').toLowerCase().includes(q))
      out.push({ tag: '主项目', title: p.name, sub: p.domain || p.status, act: () => go('detail', { projectId: p.id, subId: null, tab: 'overview' }) });
    p.subProjects.forEach(sp => {
      if (sp.name.toLowerCase().includes(q)) out.push({ tag: '子项目', title: sp.name, sub: p.name + ' · ' + sp.version, act: () => go('detail', { projectId: p.id, subId: sp.id, tab: 'folders', folderId: null }) });
      sp.folders.forEach(fo => fo.resources.forEach(r => {
        if (r.name.toLowerCase().includes(q)) out.push({ tag: '文档/资源', title: r.name, sub: p.name + ' / ' + sp.name + ' · ' + fo.name, act: () => go('detail', { projectId: p.id, subId: sp.id, tab: 'folders', folderId: fo.id }) });
      }));
    });
    p.handovers.forEach(h => {
      if (h.from.toLowerCase().includes(q) || h.to.toLowerCase().includes(q))
        out.push({ tag: '交接记录', title: `${h.from} → ${h.to}`, sub: `${p.name} · ${h.fromStatus} → ${h.toStatus}`, act: () => go('detail', { projectId: p.id, subId: null, tab: 'flow' }) });
    });
  });
  return out.slice(0, 30);
}

/* ============================================================
 * 模态框 / 确认框 工具
 * ============================================================ */
let modalActions = [];
function openModal(title, bodyHtml, buttons, size) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHtml;
  const footer = $('#modalFooter');
  footer.innerHTML = '';
  modalActions = buttons || [];
  modalActions.forEach((b, i) => {
    const btn = document.createElement('button');
    btn.className = 'btn ' + (b.cls || '');
    btn.textContent = b.text;
    btn.onclick = () => { if (b.fn) b.fn(); };
    footer.appendChild(btn);
  });
  $('#modal').classList.toggle('wide', size === 'wide');
  $('#modalOverlay').classList.add('show');
}
function closeModal() { $('#modalOverlay').classList.remove('show'); }
function confirmModal(msg, onYes) {
  openModal('确认操作', `<div style="font-size:14px;line-height:1.7">${esc(msg)}</div>`, [
    { text: '取消', fn: closeModal },
    { text: '确认删除', cls: 'btn-danger', fn: () => { onYes(); closeModal(); } }
  ]);
}

/* ============================================================
 * 全局事件绑定
 * ============================================================ */
function bindEvents() {
  // 侧边栏导航
  document.addEventListener('click', e => {
    const navItem = e.target.closest('[data-view]');
    if (navItem) { go(navItem.dataset.view); return; }
    const navLink = e.target.closest('[data-nav]');
    if (navLink) { go(navLink.dataset.nav); return; }
    const opener = e.target.closest('[data-openproject]');
    if (opener) { go('detail', { projectId: opener.dataset.openproject, subId: null, tab: 'overview', folderId: null }); return; }
    const backMain = e.target.closest('[data-back-main]');
    if (backMain) { state.subId = null; state.folderId = null; renderDetail(); return; }
    const editP = e.target.closest('[data-edit-project]');
    if (editP) { openProjectModal(getProject(editP.dataset.editProject)); return; }
    const arch = e.target.closest('[data-archive-project]');
    if (arch) {
      const p = getProject(arch.dataset.archiveProject);
      if (p.status === '已上线') {
        confirmModal('「' + p.name + '」已上线，建议归档而非直接删除。确认归档？', () => { p.archived = true; addLog('归档项目', `归档项目「${p.name}」`); persist(); render(); toast('已归档', 'success'); });
      } else {
        p.archived = true; addLog('归档项目', `归档项目「${p.name}」`); persist(); render(); toast('已归档', 'success');
      }
      return;
    }
    const unarch = e.target.closest('[data-unarchive-project]');
    if (unarch) { const p = getProject(unarch.dataset.unarchiveProject); p.archived = false; persist(); render(); toast('已取消归档', 'success'); return; }
    const del = e.target.closest('[data-delete-project]');
    if (del) {
      const p = getProject(del.dataset.deleteProject);
      confirmModal('确定软删除项目「' + p.name + '」？项目将从列表移除但数据保留。', () => { p.deleted = true; addLog('软删除项目', `软删除项目「${p.name}」`); persist(); render(); toast('已移至回收（软删除）', 'success'); });
      return;
    }
    if (e.target.closest('[data-action="new-project"]')) { openProjectModal(null); return; }
  });

  // 详情 tab 切换
  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-tab]');
    if (tab) {
      state.tab = tab.dataset.tab; state.subId = null; state.folderId = null;
      renderDetail();
    }
  });

  // 侧边栏收起
  $('#menuToggle').onclick = () => $('#sidebar').classList.toggle('collapsed');

  // 角色切换
  $('#roleSelect').onchange = e => { DB.currentUser = e.target.value; persist(); render(); toast('已切换视角：' + currentUser().name + ' · ' + currentUser().role, 'success'); };

  // 模态框关闭
  $('#modalClose').onclick = closeModal;
  $('#modalOverlay').onclick = e => { if (e.target === $('#modalOverlay')) closeModal(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // 通知按钮
  $('#notifyBtn').onclick = () => go('messages');

  // 全局搜索
  const gi = $('#globalSearchInput');
  const dd = $('#searchDropdown');
  gi.oninput = () => {
    const res = globalSearch(gi.value);
    if (!gi.value.trim()) { dd.classList.remove('show'); dd.innerHTML = ''; return; }
    dd.classList.add('show');
    dd.innerHTML = res.length ? res.map((r, i) => `<div class="search-result" data-sr="${i}">
      <span class="sr-tag">${esc(r.tag)}</span><span class="sr-title">${esc(r.title)}<div class="sr-sub">${esc(r.sub)}</div></span>
    </div>`).join('') : '<div class="search-empty">未找到匹配结果</div>';
    $$('[data-sr]', dd).forEach(el => el.onclick = () => { res[+el.dataset.sr].act(); dd.classList.remove('show'); gi.value = ''; });
  };
  document.addEventListener('click', e => { if (!e.target.closest('.global-search')) dd.classList.remove('show'); });
}

/* ============================================================
 * 启动
 * ============================================================ */
// 部署/发布弹窗通过 compound 标识自行解析所属项目
function findPByCompound(compound) {
  const sid = compound.startsWith('sub:') ? compound.slice(4) : null;
  if (sid) return DB.projects.find(p => p.subProjects.some(s => s.id === sid)) || DB.projects[0];
  return getProject(compound) || DB.projects[0];
}

bindEvents();
render();
