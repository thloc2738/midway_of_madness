// Wiki Midway of Madness: mỗi mục là một hàm trả về HTML, chọn theo #hash
{
const $ = i => document.getElementById(i), M = $('m'), HOME = M.innerHTML;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = n => Number(n).toLocaleString('vi-VN'), f4 = t => String(t).replace(/(?<![\d.,])\d{4,}(?![\d]|[.,]\d)/g, x => num(x)), pc = n => String(n).replace('.', ',') + '%';
const slug0 = s => s.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // kiểu cũ, giữ để mở được liên kết đã chia sẻ
const slug = s => slug0(s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/'/g, '');
// tỉ lệ thắng tướng: data/winrates.json giữ nhiều lần chụp, lần cuối là số đang dùng, mũi tên so với lần trước. File lỗi thì dùng số trong heroes.json
const WR = { d: '28/12/2026', p: '', avg: 43.9, n: 1888000 };
const wrDay = d => d.split('-').reverse().join('/'), wrOk = x => x && /^\d{4}-\d\d-\d\d$/.test(x.d) && x.avg > 10 && x.avg < 90 && x.n > 0 && x.h && D.heroes.every(h => Array.isArray(x.h[h.c]) && x.h[h.c][0] > 5 && x.h[h.c][0] < 95 && x.h[h.c][1] > 0);
const wrUse = j => { const L = (j?.list || []).filter(wrOk).sort((a, b) => a.d < b.d ? -1 : 1), a = L.at(-1), b = L.at(-2); if (!a) return; WR.d = wrDay(a.d); WR.avg = a.avg; WR.n = a.n; WR.p = b ? wrDay(b.d) : ''; D.heroes.forEach(h => { [h.w, h.runs] = a.h[h.c]; h.dw = b ? Math.round((h.w - b.h[h.c][0]) * 10) / 10 : 0 }) };
const wrAr = (h, t) => h.dw ? `<em class="wa ${h.dw > 0 ? 'u' : 'd'}" title="So với ${WR.p.slice(0, 5)}">${h.dw > 0 ? '▲' : '▼'}${Math.abs(h.dw).toFixed(1).replace('.', ',')}</em>` : t ? '<em class="wa">không đổi</em>' : '';
const D = {}, FILES = ['heroes', 'items', 'souvenirs', 'augments', 'rounds', 'units', 'upgrades', 'achievements', 'comps', 'changes', 'icons', 'abilities', 'bosses', 'captains'];
const ATI = a => `<img class="ati" src="img/at-${a}.webp" alt="">`, AT = { str: 'Sức mạnh', agi: 'Nhanh nhẹn', int: 'Trí tuệ', uni: 'Vạn năng' };
const RO = { f: 'Đứng trước', w: 'Dọn quái', b: 'Đánh boss', s: 'Hỗ trợ' };
const RAR = ['Thường', 'Lạ', 'Hiếm', 'Huyền thoại'];
const DIF = ['Hề xiếc (Clown)', 'Hề cười (Joker)', 'Hề quậy (Jester)', 'Hề mặt nạ (Harlequin)', 'Vua rối (Puppet King)', 'Điên rồ (Insanity)'];
let hero, item, unit, S = { dq: '', df2: 'all', diq: '', cq: ['LC', 'SN'], hsec: 'p', hgr: 'a', hpb: {}, abx: 0, hbn: 'b', tb: 2, bg: 80, th: [], tm: '', bl: 1, sv: 'g', iv2: 'g', isf: 'all', iss: 'b', rw: 0, pg: 'hero', pt: 'hero-LC', hf: 'all', hs: 'w', hq: '', ht: 's', sf: 'all', sh: '', sq: '', it: 'a', ih: '', iq: '', have: [], gf: 'a', pf: 'a', nf: 'a', mt: [], gcr: 1, gcs: 22, gco: 0, gcp: 0, gcf: 0, rtb2: 'm', ah: 'LC', ac: 's', acq: 'all', aq: '', vh: '', df: 0, iv: 1, b: { h: 'LC', i: [], s: [], t: '' }, tr: [0, 0, 0, 0, 0, 0, 0, 0], tp: 40, co: ['LC', '', '', ''], con: 'a', cof: 'a', frl: 0, rr: 0 };

/* ---------- mảnh dùng chung ---------- */
// SUA: bật lại (true) khi cần dán ảnh mới và xếp lại thứ tự chiêu
const SUA = false;
// PICS là ảnh đang hiện = DEF (có sẵn trong trang) + OWN (người xem tự dán; '' nghĩa là đã bỏ)
const PICS = {}, DEF = {}, OWN = {}, okPic = d => typeof d === 'string' && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(d);
const mix = () => { for (const k in PICS) delete PICS[k]; Object.assign(PICS, DEF, OWN); PICS['augment-chung-3'] ||= PICS['augment-chung-4']; /* dùng chung ảnh Khuếch đại toàn món */ PICS['ability-dark_carnival_lich_automaton_icicle_bomb'] ||= PICS['ability-dark_carnival_lich_automaton_icicle']; for (const k in PICS) if (!PICS[k]) delete PICS[k] };
// ảnh chia thành gói theo nơi dùng. pneed(mã ảnh) ghi lại ảnh đang thiếu rồi tải đúng gói chứa nó, về tới thì vẽ lại một lần
const PKI = {}, PKS = {}, PKW = new Set(), PKA = { 'augment-chung-3': 'augment-chung-4', 'ability-dark_carnival_lich_automaton_icicle_bomb': 'ability-dark_carnival_lich_automaton_icicle' }; let PKR = 0, PKT = 0, TKM = 0, TKD = 0; const PKX = new Set(), ICS = new Set(); let ICL = 0;
// biểu tượng dự phòng: chỉ tải khi có món thật sự không có ảnh
const icn = () => { if (ICL || !hero) return; ICL = 1; getJ('data/icons-2.json').then(sps, () => { ICL = 0 }) };
const sps = L => { const sp = document.createElement('div'); sp.hidden = true; sp.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${L.map(([n, b]) => (ICS.add(n), `<symbol id="g-${n}" viewBox="0 0 512 512">${b}</symbol>`)).join('')}</svg>`; document.body.append(sp) };
const pk0 = k => PKI[k] || PKI[PKA[k]], hasP = k => !!PICS[k] || !!pk0(k) && PKS[pk0(k)] !== 3, pwait = k => !PKR ? 1 : pk0(k) && PKS[pk0(k)] !== 3 && PKS[pk0(k)] !== 2;
const pneed = k => { if (TKM) { PKW.add('tk:' + k); if (TKD) PKT ||= setTimeout(pload, 0); return } PKW.add(k); PKT ||= setTimeout(pload, 0) };
async function pload() {
  PKT = 0; if (!PKR) return; const L = [...new Set([...PKW].map(k => k.startsWith('tk:') ? !TKD ? '' : PKX.has(k.slice(3)) ? 'tk' : pk0(k.slice(3)) : pk0(k)))].filter(p => p && !PKS[p]); for (const k of PKW) if (TKD || !k.startsWith('tk:')) PKW.delete(k); L.forEach(p => { PKS[p] = 1 });
  await Promise.all(L.map(async p => { try { const d = await getJ(`data/pics-${p}.json`); for (const k in d) if (okPic(d[k])) DEF[k] = d[k]; PKS[p] = 2 } catch { PKS[p] = 3; setTimeout(() => { PKS[p] = 0 }, 30000) } mix(); pdraw() }))
}
const pdraw = () => { if (!hero) return; bgk(); if (!$('qr').hidden) res(1); if (tkE && [...tkE.querySelectorAll('.ic:not(.ph)[data-pk]')].some(e => PICS[e.dataset.pk])) TICK() };
const pkey = o => (o.up ? 'upgrade-' + o.k : o.b ? 'ability-' + o.k : o.aug ? 'augment-' + o.k : o.ro ? 'hero-' + o.c : o.q ? 'item-' + o.k : o.m ? 'souvenir-' + o.k : 'unit-' + o.k);
// ảnh cường hóa và đồ đặc biệt: bỏ viền trống để mọi bánh răng to bằng nhau
const NORM = {}; let normT;
const norm = async (k, d, flat) => {
  const N = NORM[k] = { d, src: d, sq: false };
  try {
    const im = new Image(); im.src = d; await im.decode(); const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, w, h).data;
    let a = w, b = h, e = -1, f = -1; const clear = D[3] < 40 && D[4 * w * h - 1] < 40;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = 4 * (j * w + i); if (clear ? D[q + 3] > 40 : !flat || Math.abs(D[q] - D[0]) + Math.abs(D[q + 1] - D[1]) + Math.abs(D[q + 2] - D[2]) > 60) { a = Math.min(a, i); e = Math.max(e, i); b = Math.min(b, j); f = Math.max(f, j) } }
    if (e - a > 8 && f - b > 8) { const W = e - a + 1, H = f - b + 1; if (W < w || H < h) { c.width = W; c.height = H; c.getContext('2d').drawImage(im, a, b, W, H, 0, 0, W, H); N.src = c.toDataURL('image/png') } N.sq = clear || flat || W / H < 1.2 }
  } catch { }
  clearTimeout(normT); normT = setTimeout(() => document.querySelector('#d2vo video') || keep(show), 30)
};
// tâm khuôn mặt trong ảnh: [ngang, dọc, phóng to], tính theo phần của ảnh. Ảnh tướng và boss khổ 16:9, ảnh NPC vuông
const FACE = {
  AW: [.5], AX: [.65], BB: [.59], CM: [.61], DB: [.545], DS: [.58], DZ: [.6], GY: [.5], HW: [.555], IV: [.54], KK: [.39], KL: [.28], KZ: [.6], LC: [.45], LG: [.555], LN: [.23], MC: [.36], MR: [.37], MS: [.46], MU: [.545], OR: [.61], SB: [.55], SF: [.49], SN: [.475], TB: [.6], TC: [.76], TW: [.355], UR: [.26], VN: [.66], VS: [.385], WR: [.57],
  npc_dota_boss_aghanim: [.49, .33, 1.5], npc_dota_boss_cogliacci: [.5, .53, 1.6], npc_dota_boss_cogliacci_transformed: [.55, .38, 1.6], npc_dota_lich_automaton: [.44], npc_dota_life_stealer_automaton: [.7], npc_dota_morphling_automaton: [.34], npc_dota_pugna_automaton: [.46],
  'npc-asmodeal': [.43, .55, 1.5], 'npc-bashy': [.43, .48, 1.5], 'npc-bristleback-nguoi-may': [.5, .42, 1.3], 'npc-crumpy': [.45, .47, 1.5], 'npc-ditto': [.5, .53, 1.4], 'npc-doozy': [.52, .65, 1.3], 'npc-eggmund': [.4, .62, 1.3], 'npc-fortuna': [.47, .48, 1.3], 'npc-keeno': [.42, .6, 1.4], 'npc-pogo': [.45, .48, 1.5], 'npc-recycleseus': [.5, .35, 1.4], 'npc-rubick': [.48, .22, 1.7], 'npc-shifty': [.4, .55, 1.5], 'npc-smitty': [.46, .32, 1.6], 'npc-splashy': [.42, .6, 1.4], 'npc-tubby': [.46, .47, 1.5], 'npc-zappy': [.45, .6, 1.4]
};
const fkey = k => FACE[k.replace(/^(hero|unit)-/, '')], FPOS = k => { const f = /^(hero|unit)-/.test(k) && fkey(k); if (!f || /npc-/.test(k)) return ''; return ` style="object-position:${Math.round(Math.max(0, Math.min(1, (f[0] - .28125) / .4375)) * 100)}% 50%"` };
// khung tròn: thêm phóng to và kéo mặt vào giữa
const FZ = o => { const k = pkey(o), f = /^unit-/.test(k) && fkey(k); if (!f || !f[2]) return ''; const z = f[2], m = (z - 1) / 2, c = v => (Math.max(-m, Math.min(m, (.5 - v) * z)) * 100).toFixed(1) + '%'; return `transform:translate(${c(/npc-/.test(k) ? f[0] : .5)},${c(f[1])}) scale(${z})` };
const ico = (n, c = '', t = '') => { const o = typeof n === 'object' ? n : null; let d = o && PICS[pkey(o)]; if (d && o.sp) { const k = pkey(o), N = NORM[k]; if (N?.d === d) { d = N.src; if (N.sq) c += ' fit' } else norm(k, d, o.g === 'gear') } if (d) return `<span class="ic ph ${c}" data-pk="${pkey(o)}"${t ? ` title="${t}"` : ''} aria-hidden="true"><img src="${d}" alt=""${o && FPOS(pkey(o))}></span>`; let w = ''; if (o) { const k = pkey(o); n = o.i; pneed(k); if (pwait(k)) w = ' pw' } if (!w && !ICS.has(n)) icn(); return `<span class="ic${w} ${c}"${o ? ` data-pk="${pkey(o)}"` : ''}${t ? ` title="${t}"` : ''} aria-hidden="true"><svg viewBox="0 0 512 512"><use href="#g-${n}"/></svg></span>` };
const av = (h, s = '') => ico(h, `av ${s} ${h.a}`);
const ik = i => i.sp ? 'spc' : i.p ? 'pt' : i.a ? 'an' : i.h.length ? 'no' : 'co';
const hl = c => { const h = hero[c]; return `<a href="#hero-${slug(h.n)}">${av(h, 's')}${esc(h.n)}</a>` };
const il = k => { const i = item[k]; return `<a class="il" href="#item-${slug(i.n)}">${ico(i, 's ' + ik(i))}${esc(i.n)}</a>` };
const btns = (key, list) => list.map(([v, t]) => `<button data-set="${key}" data-v="${v}" aria-pressed="${S[key] == v}">${t}</button>`).join('');
const hsel = (key, all) => `<select data-sel="${key}" id="s-${key}" aria-label="Chọn tướng">${all ? `<option value="">${all}</option>` : ''}${[...D.heroes].sort((a, b) => a.n.localeCompare(b.n)).map(h => `<option value="${h.c}"${S[key] === h.c ? ' selected' : ''}>${esc(h.n)}</option>`).join('')}</select>`;
const dec = x => esc(x).replace(/\.0+(?!\d)/, '').replace('.', ',');
const vals = r => r.map(([l, v]) => `${esc(l)}: ${v.length > 1 ? v.map((x, i) => `<span class="r${i + 1}">${dec(x)}</span>`).join(' / ') : dec(v[0] ?? '')}`).join('; ');
const page = (h, lead, body) => `<div class="w"><h1>${h}</h1>${lead ? `<p class="soft"><span>${lead}</span></p>` : ''}${body}</div>`;
const table = (heads, rows, cls = 'stack') => `<table class="${cls}"><thead><tr>${heads.map(h => `<th${h[0] === '>' ? ' class="r"' : ''}>${h.replace(/^>/, '')}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${heads[i][0] === '>' ? ' class="r"' : ''} data-l="${heads[i].replace(/^>|<[^>]*>/g, '')}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const sock = k => { if (k === 'recipe_dagon') return 0; const q = item[k]?.q?.[0]; return q ? q.reduce((a, c) => a + sock(c), 0) : 1 };
const leaf = (k, o = {}) => { const i = item[k]; if (i?.q?.length) { i.q[0].forEach(c => leaf(c, o)); if (i.r) (o['#'] ??= []).push([i.n, i.r]) } else o[k] = (o[k] || 0) + 1; return o };
const tree = k => `<li>${il(k)} <span class="soft">${num(item[k].c)}</span>${item[k].q.length ? `<ul class="tr">${item[k].q[0].map(tree).join('')}${item[k].r ? `<li class="soft">Công thức ${num(item[k].r)}</li>` : ''}</ul>` : ''}</li>`;

/* ---------- lưu trữ: tài khoản nếu có, nếu không thì trình duyệt ---------- */
const DORD = {"IV":["frostbound-compass","emberfall-gauntlets","meteoric-lodestone","solar-mirror","resounding-gong"],"KK":["tiny-boat","claddish-cutlass","sea-legs","captains-wheel"],"KZ":["resonant-uchigatana","kraws-old-faithful","adepts-talon","shadowhawks-charm"],"TW":["trick-hatchets","berserkers-kit","rage-band","hypnotic-salts"]}; // thứ tự có sẵn
let ORD = {}, drag = null; // thứ tự quà riêng do người xem tự xếp: { mã tướng: [mã món] }
const ownOf = c => { const o = SUA && ORD[c] || DORD[c] || [], at = x => { const i = o.indexOf(x.k); return i < 0 ? 50 + x.so : i }; return D.souvenirs.filter(x => x.h.length === 1 && x.h[0] === c).sort((a, b) => at(a) - at(b)) };
// thứ tự chiêu của tướng: chiêu bẩm sinh lên đầu, rồi Q W E, chiêu phụ (D, F), R, cuối cùng là chiêu con; người xem tự xếp lại được
const DAORD = {"DB":["dawnbreaker_break_of_dawn_dc","dawnbreaker_fire_wreath","dawnbreaker_celestial_hammer","dawnbreaker_luminosity_dc","dawnbreaker_converge","dawnbreaker_solar_guardian"],"KK":["kunkka_torrent","kunkka_tidebringer","kunkka_x_marks_the_spot_dc","kunkka_admirals_rum","kunkka_tidal_wave","kunkka_ghostship"],"OR":["oracle_fortunes_end_dc","oracle_fates_edict_dc","oracle_purifying_flames_dc","oracle_rain_of_destiny_dc","oracle_diviners_deck_dc","oracle_false_promise_dc"],"TB":["shredder_exposure_therapy","shredder_whirling_death_dc","shredder_timber_chain_dc","shredder_reactive_armor_dc","shredder_flamethrower","shredder_chakram"],"TC":["techies_sticky_bomb","techies_reactive_tazer_dc","techies_suicide","techies_mutually_assured_destruction","techies_minefield_sign_dc","techies_focused_detonate","techies_land_mines"]}; // thứ tự có sẵn
let AORD = {};
const abR = a => a.o || { Q: 1, W: 2, E: 3, D: 4, F: 5, R: 6 }[a.y] || (a.in ? 0 : 20);
const agB = a => a.g ? ico(item[a.g === 'Shard' ? 'aghanims_shard' : 'ultimate_scepter'], 'agb') : ''; // huy hiệu chiêu có từ Scepter hoặc Shard
const abOf = c => { const o = SUA && AORD[c] || DAORD[c] || [], at = a => { const i = o.indexOf(a.k); return i < 0 ? 100 + abR(a) : i }; return D.abilities.filter(a => a.h === c).sort((a, b) => at(a) - at(b)) };
let HD = {}, BD = {}; // HD: độ khó cao nhất từng thắng của tướng, BD: của boss (cogliacci-…-2 là pha 2). won = từ Vua rối trở lên
let treeB = 0, mode = '', db, uid, won = new Set(), ach = new Set(), builds = [];
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } } };
let LSW = 0; // đã báo một lần là trình duyệt không cho lưu
const base = () => 'data/users/' + uid;
const refresh = () => { if (hero && (/^$|^(home|progress|build|comps|advisor|mechanics|augments|tree|pictures|heroes|hero-|souvenir|item)/.test(location.hash.slice(1)))) bgk() };
// vẽ lại khi dữ liệu về: gộp nhiều lần làm một, và chờ người xem nhả chuột để không làm rơi cú bấm
// trang tướng Dota 2 đang chạy video thì không vẽ lại cả trang, chỉ lắp ảnh vừa về vào chỗ đang chờ
const picin = () => document.querySelectorAll('main .ic[data-pk]:not(.ph)').forEach(e => {
  const k = e.dataset.pk;
  if (PICS[k]) { e.className = e.className.replace(/^ic( pw)?/, 'ic ph'); e.innerHTML = `<img src="${PICS[k]}" alt=""${FPOS(k)}>` }
  else if (!pwait(k)) e.classList.remove('pw')
});
let PD = 0, pdT, bgT; const bgk = () => { clearTimeout(bgT); bgT = setTimeout(() => PD && performance.now() - PD < 4000 ? bgk() : document.querySelector('#d2vo video') ? picin() : keep(show), PD ? 90 : 60) };
addEventListener('pointerdown', () => { clearTimeout(pdT); PD = performance.now() }, true);
['pointerup', 'pointercancel', 'blur'].forEach(k => addEventListener(k, e => { if (k === 'blur' && e.target !== window) return; clearTimeout(pdT); pdT = setTimeout(() => { PD = 0 }, 60) }, true));
// dữ liệu từ kho lưu là bản chỉ đọc: chép ra bản riêng, nếu không mọi thay đổi bị bỏ qua mà không báo
const docv = x => JSON.parse(JSON.stringify(x.data()));
// đồ đã sưu tập: mã quà lưu niệm, và 'i:' + mã cổ vật. gotR = đã đọc xong bản lưu, trước đó chưa cho bấm để không ghi đè
let got = new Set(), gotR = false, gotD = 0, gotT, gotU = null;
const gotSave = () => { gotD++; clearTimeout(gotT); gotT = setTimeout(gotW, 350) };
async function gotW() { clearTimeout(gotT); gotT = 0; const n = gotD; if (!await store(base() + '/lists/plans', 'got', { id: 'got', k: [...got] }, 'mom-got', () => [...got])) return gotT = setTimeout(gotW, 4000); if (n === gotD) gotD = 0 }
addEventListener('pagehide', () => { if (gotT) gotW() }); document.addEventListener('visibilitychange', () => { if (document.hidden && gotT) gotW() });
// đội đã lưu: [{n: tên, c: [4 mã tướng]}]
let teams = [], teamD = 0, teamT;
const teamSave = () => { teamD++; clearTimeout(teamT); teamT = setTimeout(teamW, 250) };
async function teamW() { clearTimeout(teamT); teamT = 0; const n = teamD; if (!await store(base() + '/lists/plans', 'teams', { id: 'teams', t: teams }, 'mom-teams', () => teams)) return teamT = setTimeout(teamW, 4000); if (n === teamD) teamD = 0 }
addEventListener('pagehide', () => { if (teamT) teamW() });
const okTeams = L => Array.isArray(L) ? L.filter(x => x && Array.isArray(x.c) && x.c.length).map(x => ({ n: String(x.n || '').slice(0, 40), c: x.c.map(String).slice(0, 4) })).slice(0, 20) : [];
const antq = () => D.items.filter(i => i.a && !i.p), gotN = () => D.souvenirs.filter(x => got.has(x.k)).length, gotA = () => antq().filter(i => got.has('i:' + i.k)).length;
// thao tác làm trước khi kho lưu sẵn sàng: nhớ lại rồi lưu bù
const LATE = {}, late = () => { for (const k in LATE) { const f = LATE[k]; delete LATE[k]; f() } };
function local() { if (mode) return; mode = 'local'; won = new Set(LS.get('mom-wins') || []); HD = lvo(LS.get('mom-hd')); BD = lvo(LS.get('mom-bd')); ach = new Set(LS.get('mom-ach') || []); builds = LS.get('mom-builds') || []; const lp = LS.get('mom-pics') || {}; if (SUA) for (const k in lp) if (lp[k] === '' || okPic(lp[k])) OWN[k] = lp[k]; mix(); const t = LS.get('mom-tree'); if (t) S.tr = t; S.bg = Math.min(80, LS.get('mom-tbg') || 80); got = new Set(LS.get('mom-got') || []); gotR = true; teams = okTeams(LS.get('mom-teams')); ORD = LS.get('mom-ord') || {}; AORD = LS.get('mom-aord') || {}; late(); refresh(); if (hero) bgk() }
const lvo = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => Number.isInteger(v) && v > 0 && v < 101)) : {};
const lvn = d => d > 5 ? 'Điên rồ ' + (d - 5) : DIF[d - 1].replace(/ \(.*/, ''), lvOf = c => HD[c] || (won.has(c) ? 5 : 0);
async function setHD(c, d) { // d = 0 là bỏ
  const o = HD[c], w = won.has(c); if (d) HD[c] = d; else delete HD[c]; d > 4 ? won.add(c) : won.delete(c); if (mode === 'local') LS.set('mom-hd', HD);
  if (await store(base(), c, { hero: c, won: d > 4, d: d || 0 }, 'mom-wins', () => [...won])) return true;
  if (o) HD[c] = o; else delete HD[c]; w ? won.add(c) : won.delete(c); return false
}
let u2k = '', u2t = 0; const undo2 = k => { const ok = u2k === k && Date.now() - u2t < 5000; u2k = ok ? '' : k; u2t = Date.now(); return ok };
const COG2 = 'cogliacci-the-puppet-king-2', BDK = () => [...D.bosses.filter(b => b.st < 4).map(b => b.s), COG2, ...D.bosses.filter(b => b.st > 3).map(b => b.s)], BDMIN = { [COG2]: 4, 'aghanim-the-apex-mage': 6 };
const bdu = k => unit[D.bosses.find(b => b.s === k.replace(/-2$/, '')).u + (k === COG2 ? '_transformed' : '')], bdnm = k => bdu(k).n;
async function setBD(o) { const old = BD; BD = { ...BD, ...o }; for (const k in BD) if (!BD[k]) delete BD[k]; if (await store(base() + '/lists/plans', 'bosses', { id: 'bosses', b: BD }, 'mom-bd', () => BD)) return true; BD = old; return false }
async function store(col, id, val, key, all) { if (mode === 'db') { try { await db.doc(`${col}/${id}`)[val ? 'set' : 'delete'](...(val ? [val] : [])); return true } catch { say('Chưa lưu được, hãy thử lại sau ít giây.'); return false } } SESD = 1; LS.set('mom-syn', 0); if (!LS.set(key, all()) && !LSW) { LSW = 1; say('Trình duyệt không cho lưu, tiến độ sẽ mất khi đóng trang. Hãy tải file sao lưu ở trang Tiến độ.') } return true }
// ---------- gộp và sao lưu tiến độ: chỉ thêm, không xóa ----------
let SESD = 0, SYN = 0, SYP = 0, BKB = null, BKW = 0; // SYN: đã nhận đủ ba nhóm dữ liệu tài khoản; SYP: đang hỏi gộp; BKB: file đang xem trước
const PSV = x => { // lọc dữ liệu lạ hoặc hỏng, chỉ giữ thứ trang nhận ra
  x = x && typeof x === 'object' ? x : {}; const A = v => Array.isArray(v) ? v : [], O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, U = L => [...new Set(L)], I = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, SK = new Set(D.souvenirs.map(q => q.k)), AK = new Set(D.achievements.map(q => q[0]));
  const run = q => { if (!okRun(q)) return null; const n = { h: q.h, b: +q.b, s: U(q.s.filter(k => SK.has(k))), i: q.i.map(String), o: q.o.map(o => Object.fromEntries(Object.entries(O(o)).filter(([k, c]) => I(c, 1, 9) && item[k.replace(/^r:/, '')]))), st: I(q.st, 0, 3) ? q.st : 0 }; if (I(q.g, 0, 99999)) n.g = q.g; if (I(q.rd, 0, 13)) n.rd = q.rd; if (I(q.gd, 0, 13)) n.gd = q.gd; if (q.lf) n.lf = 1; if (D.bosses.some(b => b.s === q.bo)) n.bo = q.bo; return n };
  const T = O(x.tree);
  return {
    wins: U(A(x.wins).filter(c => hero[c])), hd: Object.fromEntries(Object.entries(lvo(x.hd)).filter(([c]) => hero[c])), bd: Object.fromEntries(Object.entries(lvo(x.bd)).filter(([k, v]) => BDK().includes(k) && v >= (BDMIN[k] || 1))), ach: U(A(x.ach).filter(k => AK.has(k))), got: U(A(x.got).filter(k => SK.has(k) || typeof k === 'string' && k.startsWith('i:') && item[k.slice(2)]?.a)),
    builds: A(x.builds).filter(b => b && hero[b.h]).slice(0, 300).map((b, n) => ({ h: b.h, i: U(A(b.i).filter(k => item[k])).slice(0, 6), s: U(A(b.s).filter(k => SK.has(k))), a: A(b.a).slice(0, 6).map(y => String(y).replace(/[^\w,-]/g, '')), t: String(b.t || '').slice(0, 600), id: /^b\d{6,20}$/.test(b.id) ? b.id : 'b' + (Date.now() + n), at: +b.at || 0 })).filter(b => b.i.length || b.s.length),
    teams: okTeams(x.teams).filter(t => t.c.every(c => !c || hero[c])),
    tree: Array.isArray(T.tr) && T.tr.length === 8 && T.tr.every(v => I(v, 0, 8)) && T.tr.some(v => v) ? { tr: T.tr, bg: I(T.bg, 0, 80) ? T.bg : 80 } : null,
    runs: Object.fromEntries(Object.entries(O(x.runs)).filter(([c]) => hero[c]).map(([c, q]) => [c, run(q)]).filter(([c, q]) => q && q.h === c))
  }
};
const LPL = () => PSV({ wins: LS.get('mom-wins'), hd: LS.get('mom-hd'), bd: LS.get('mom-bd'), ach: LS.get('mom-ach'), got: LS.get('mom-got'), builds: LS.get('mom-builds'), teams: LS.get('mom-teams'), tree: { tr: LS.get('mom-tree'), bg: LS.get('mom-tbg') ?? 80 }, runs: LS.get('mom-runs') });
const BSG = b => [b.h, b.i, b.s, b.t || ''].join('|');
const PHD = P => { const m = { ...P.hd }; P.wins.forEach(c => { m[c] = Math.max(m[c] || 0, 5) }); return m };
// phần có trong P mà chỗ đang lưu chưa có
const pdif = P => { rget(); const B = new Set(builds.map(BSG)), ID = new Set(builds.map(b => b.id)), T = new Set(teams.map(t => t.c.join())); const m = PHD(P); return { wins: Object.keys(m).filter(c => m[c] > lvOf(c)), bd: Object.keys(P.bd).filter(k => P.bd[k] > (BD[k] || 0)), ach: P.ach.filter(k => !ach.has(k)), got: P.got.filter(k => !got.has(k)), builds: P.builds.filter(b => !ID.has(b.id) && !B.has(BSG(b))), teams: P.teams.filter(t => !T.has(t.c.join())), runs: Object.keys(P.runs).filter(c => !RUNM[c]).map(c => P.runs[c]), tree: P.tree && P.tree.tr.join() !== S.tr.join() ? P.tree : null } };
const pcnt = d => d.wins.length + d.bd.length + d.ach.length + d.got.length + d.builds.length + d.teams.length + d.runs.length;
const ptxt = d => [[d.wins, 'tướng đã thắng'], [d.bd, 'boss đã hạ'], [d.ach, 'thành tựu'], [d.got, 'món sưu tập'], [d.builds, 'build'], [d.teams, 'đội hình'], [d.runs, 'lượt trong Trợ lý']].filter(x => x[0].length).map(([L, t]) => `${L.length} ${t}`).join(', ');
async function mergeIn(P, tr) {
  const d = pdif(P), col = base() + '/lists/builds'; let bad = 0;
  const mh = PHD(P); for (const c of d.wins) if (!await setHD(c, mh[c])) bad++;
  if (d.bd.length && !await setBD(Object.fromEntries(d.bd.map(k => [k, P.bd[k]])))) bad++;
  for (const k of d.ach) { ach.add(k); if (!await store(base(), 'ach-' + k, { ach: k, done: true }, 'mom-ach', () => [...ach])) { ach.delete(k); bad++ } }
  for (const b of d.builds) { if (mode === 'local') builds.push(b); if (!await store(col, b.id, b, 'mom-builds', () => builds)) bad++ }
  if (d.got.length) { d.got.forEach(k => got.add(k)); gotSave() }
  const room = 20 - teams.length; if (d.teams.length) { teams = [...teams, ...d.teams.slice(0, room)]; teamSave() } const over = Math.max(0, d.teams.length - room);
  if (d.runs.length) { d.runs.forEach(q => { RUNM[q.h] = q }); rsave() }
  // cây đang trống thì lấy luôn, còn đã có cây thì chỉ thay khi người xem chọn
  if (d.tree && (tr || !S.tr.some(v => v))) { S.th.push(S.tr.slice()); S.tr = [...d.tree.tr]; S.bg = d.tree.bg; S.tm = ''; saveTree() }
  return [bad ? `Còn ${bad} mục chưa lưu được, hãy thử lại sau ít giây.` : 'Đã gộp xong, không mất gì của bạn.', over ? `Chỉ lưu được 20 đội hình, còn ${over} đội chưa thêm.` : '', bad]
}
// tài khoản về đủ: phần làm trong lúc chờ thì gộp luôn, phần cũ của trình duyệt thì hỏi trước
async function syn(n) {
  SYN |= n; if (SYN !== 7 || !hero || mode !== 'db' || SYP === 2 || LS.get('mom-syn')) return; SYP = 2; const P = LPL(), d = pdif(P);
  if (!pcnt(d) && !d.tree) return LS.set('mom-syn', 1);
  if (SESD) { const [m, o, bad] = await mergeIn(P, 0); if (!bad) LS.set('mom-syn', 1); say(['Đã gộp tiến độ vừa làm vào tài khoản.', o].filter(Boolean).join(' ')); if (bad) { SYP = 1; say(m) } return keep(show) }
  SYP = 1; keep(show)
}
const SYB = () => { if (SYP !== 1 || !hero || !/^$|^(home|progress|build|comps|tree|advisor)$/.test(location.hash.slice(1))) return ''; const P = LPL(), d = pdif(P), T = ptxt(d); if (!T && !d.tree) return ''; return `<section class="bx syb" role="status"><div><b>Trình duyệt này có tiến độ chưa nằm trong tài khoản</b><p class="sm">${T ? `Có thêm ${T}.` : ''}${d.tree ? ` ${T ? 'Cây' : 'Có cây'} nâng cấp ở đây ${S.tr.some(v => v) ? 'khác với cây trong tài khoản, gộp thì vẫn giữ cây của tài khoản' : 'chưa có trong tài khoản'}.` : ''} Gộp chỉ thêm vào, không xóa gì.</p></div><div class="bar"><button class="btn go" data-act="syg" data-v="0"${BKW ? ' disabled' : ''}>Gộp vào tài khoản</button>${d.tree && S.tr.some(v => v) ? '<button class="btn" data-act="syg" data-v="1">Gộp và dùng cây ở đây</button>' : ''}<button class="btn" data-act="syno">Không phải của tôi</button></div></section>` };
// file sao lưu
const BKD = () => ({ app: 'mom-wiki', v: 1, at: new Date().toISOString(), wins: [...won], hd: HD, bd: BD, ach: [...ach], got: [...got], builds, teams, tree: { tr: S.tr, bg: S.bg || 0 }, runs: (rget(), RUNM) });
const bkrd = t => { let x; try { x = JSON.parse(t) } catch { return say('Không đọc được. Hãy chọn đúng file sao lưu của trang này.') } if (x?.app !== 'mom-wiki') return say('Đây không phải file sao lưu của trang này.'); if (x.v > 1) return say('File này do bản mới hơn tạo ra. Hãy tải lại trang rồi thử lại.'); BKB = { p: PSV(x), at: String(x.at || '') }; keep(show); $('bkp')?.scrollIntoView({ block: 'nearest' }) };
let DLS; const dlg = async () => DLS ??= await (async () => { try { return await window.claude?.use?.('downloads') || null } catch { return null } })();
const BKX = () => {
  const p = BKB && pdif(BKB.p), T = p && ptxt(p), d8 = BKB && new Date(BKB.at), has = S.tr.some(v => v);
  return `<h2 id="sao-luu">Sao lưu và khôi phục</h2><section class="bx bkx"><p>Một file gồm tướng đã thắng, boss đã hạ, thành tựu, sưu tập, build, đội hình, cây nâng cấp và các lượt trong Trợ lý. Khôi phục chỉ thêm vào, không xóa gì đang có.</p>
<div class="bar"><button class="btn go" data-act="bkd"${mode ? '' : ' disabled'}>Tải file sao lưu</button><button class="btn" data-act="bkc"${mode ? '' : ' disabled'}>Chép mã sao lưu</button>${BKSH()}<label class="btn bkl${mode ? '' : ' off'}">Chọn file để khôi phục<input type="file" data-bkf accept=".json,.txt,application/json,text/plain"${mode ? '' : ' disabled'}></label></div>
<details data-nk${BKT ? ' open' : ''}><summary>Dán mã sao lưu</summary><textarea id="i-bkt" data-note-x rows="3" aria-label="Mã sao lưu" placeholder="Dán mã đã chép vào đây"></textarea><div class="bar"><button class="btn" data-act="bkt">Đọc mã</button></div></details>
${BKO ? `<p class="sm">Trình duyệt không cho tải hoặc chép tự động. Hãy chọn hết đoạn dưới đây và chép lại.</p><textarea rows="4" readonly aria-label="Mã sao lưu để chép">${esc(BKO)}</textarea>` : ''}
${BKB ? `<div class="bkpv" id="bkp"><h3>${isNaN(d8) ? 'File sao lưu' : 'File sao lưu ngày ' + d8.toLocaleDateString('vi-VN')}</h3><p>${T ? `Sẽ thêm ${T}.` : p.tree ? 'Chỉ có cây nâng cấp là khác.' : 'Bạn đã có đủ mọi thứ trong file này.'}</p>${p.tree ? (has ? `<label class="bkck"><input type="checkbox" id="i-bktr"> Thay cây nâng cấp hiện tại (${S.tr.reduce((a, v) => a + v, 0)} ô) bằng cây trong file (${p.tree.tr.reduce((a, v) => a + v, 0)} ô)</label>` : '<p>Cây nâng cấp trong file cũng được thêm vào.</p>') : ''}<div class="bar">${T || p.tree ? `<button class="btn go" data-act="bkg"${BKW ? ' disabled' : ''}>Khôi phục</button>` : ''}<button class="btn" data-act="bkno">Đóng</button></div></div>` : ''}${BKR()}</section>`
};
// mỗi độ khó có bao nhiêu tướng
const LVS = () => { const C = [0, 0, 0, 0, 0, 0]; let top = 0; D.heroes.forEach(h => { const d = lvOf(h.c); if (d) { C[Math.min(d, 6) - 1]++; top = Math.max(top, d) } }); return top ? `<p class="soft lvs"><span>${C.map((n, i) => n ? `${i > 4 ? 'Điên rồ' : lvn(i + 1)}: <b>${n}</b> tướng` : '').filter(Boolean).join(' · ')}${top > 5 ? `. Cao nhất: <b>${lvn(top)}</b>` : ''}</span></p>` : '' };
let BKT = 0, BKO = '', BKU = null, BKZ = 0; // BKU: bản chép trước khi xóa, để hoàn tác
const bkn = () => new Set([...won, ...Object.keys(HD)]).size + Object.keys(BD).length + ach.size + got.size + builds.length + teams.length + S.tr.reduce((a, v) => a + v, 0), bkok = () => LS.set('mom-bk', { t: Date.now(), n: bkn() });
const BKSH = () => typeof navigator.share === 'function' ? `<button class="btn" data-act="bksh"${mode ? '' : ' disabled'}>Chia sẻ</button>` : '';
// chỉ người lưu trên trình duyệt mới cần nhắc: có tiến độ mới, và đã 7 ngày từ lần sao lưu hoặc lần đầu có tiến độ
const BKN = () => {
  if (mode !== 'local' || !hero || !/^$|^home$/.test(location.hash.slice(1)) || LS.get('mom-bkq')) return ''; const n = bkn(); if (!n) return ''; let b = LS.get('mom-bk'); if (!b || !b.t) { LS.set('mom-bk', { t: Date.now(), n: 0 }); return '' }
  const d = Math.floor((Date.now() - b.t) / 864e5); if (n === b.n || d < 7 || (LS.get('mom-bkl') || 0) > Date.now()) return '';
  return `<section class="bx syb" role="status"><div><b>Nên sao lưu tiến độ</b><p class="sm">${b.n ? `Đã ${d} ngày từ lần sao lưu trước` : 'Bạn chưa sao lưu lần nào'}. Tiến độ chỉ nằm trên trình duyệt này, xóa dữ liệu trình duyệt là mất.</p></div><div class="bar"><button class="btn go" data-act="bkd">Tải file sao lưu</button><button class="btn" data-act="bkla">Để sau</button><button class="btn" data-act="bkmu">Đừng nhắc nữa</button></div></section>`
};
const BKL = () => mode === 'local' ? `<section class="bx syb"><div><b>Tiến độ chỉ nằm trên trình duyệt này</b><p class="sm">Đổi máy hoặc xóa dữ liệu trình duyệt là mất. Hãy tải file sao lưu, rồi gửi vào email hoặc Drive của bạn.</p></div><div class="bar"><button class="btn go" data-act="bkd">Tải file sao lưu</button>${BKSH()}<button class="btn" data-act="mjp" data-v="sao-luu">Khôi phục</button></div></section>` : '';
const BKR = () => BKZ ? `<div class="bkpv" id="bkz"><h3>Xóa hết và làm lại từ đầu?</h3><p>Sẽ xóa ${ptxt({ wins: [...new Set([...won, ...Object.keys(HD)])], bd: Object.keys(BD), ach: [...ach], got: [...got], builds, teams, runs: Object.keys(RUNM) }) || 'tiến độ đang có'}${S.tr.some(v => v) ? ' và cây nâng cấp' : ''}. Nên tải file sao lưu trước, vì sau khi đóng trang thì không lấy lại được.</p><div class="bar"><button class="btn" data-act="bkd">Tải file sao lưu trước</button><button class="btn bkdl" data-act="wipe"${BKW ? ' disabled' : ''}>Xóa hết</button><button class="btn" data-act="bkz" data-v="0">Thôi</button></div></div>` : BKU ? `<div class="bkpv"><p>Đã xóa hết tiến độ.</p><div class="bar"><button class="btn go" data-act="bkun"${BKW ? ' disabled' : ''}>Hoàn tác</button></div></div>` : `<div class="bkpv"><div class="bar"><button class="btn" data-act="bkz" data-v="1"${mode ? '' : ' disabled'}>Làm lại từ đầu</button></div></div>`;
async function wipe() {
  BKU = JSON.parse(JSON.stringify(BKD())); let bad = 0; const del = async (c, id, k, all) => { if (!await store(c, id, null, k, all)) bad++ };
  for (const c of new Set([...won, ...Object.keys(HD)])) { won.delete(c); delete HD[c]; await del(base(), c, 'mom-wins', () => [...won]) } if (mode === 'local') LS.set('mom-hd', HD); if (Object.keys(BD).length && !await setBD(Object.fromEntries(Object.keys(BD).map(k => [k, 0])))) bad++; for (const k of [...ach]) { ach.delete(k); await del(base(), 'ach-' + k, 'mom-ach', () => [...ach]) }
  for (const b of [...builds]) { builds = builds.filter(x => x.id !== b.id); await del(base() + '/lists/builds', b.id, 'mom-builds', () => builds) }
  got = new Set(); gotSave(); teams = []; teamSave(); S.tr = S.tr.map(() => 0); S.bg = 80; S.th = []; S.tm = ''; saveTree();
  RUNM = {}; RH = []; RUN = newRun('LC'); S.cmp = []; S.shl = []; S.shd = []; rsave();
  if (mode === 'db') { for (const k of ['wins', 'hd', 'bd', 'ach', 'got', 'builds', 'teams', 'tree']) try { localStorage.removeItem('mom-' + k) } catch { } LS.set('mom-syn', 1) } LS.set('mom-bk', { t: Date.now(), n: 0 }); return bad
}
(async () => {
  const t = setTimeout(local, 10000);
  try {
    const [u, d] = await Promise.all([window.claude?.use?.('user'), window.claude?.use?.('db')]); uid = u && await u.id(); if (!d || !uid) throw 0; db = d;
    db.collection(base()).onSnapshot(s => { clearTimeout(t); mode = 'db'; const a = s.docs.map(docv); won = new Set(a.filter(x => x.hero && x.won).map(x => x.hero)); HD = lvo(Object.fromEntries(a.filter(x => x.hero && x.d).map(x => [x.hero, x.d]))); ach = new Set(a.filter(x => x.ach && x.done).map(x => x.ach)); late(); refresh(); syn(1) }, () => { clearTimeout(t); local() });
    db.collection(base() + '/lists/builds').onSnapshot(s => { builds = s.docs.map(docv).sort((a, b) => b.at - a.at); refresh(); syn(2) }, () => { });
    if (SUA) db.collection(base() + '/lists/pics').onSnapshot(s => { for (const k in OWN) delete OWN[k]; s.docs.map(docv).forEach(x => { if (x.d === '' || okPic(x.d)) OWN[x.id] = x.d }); mix(); if (hero) bgk() }, () => { });
    db.collection(base() + '/lists/plans').onSnapshot(s => { const p = s.docs.map(docv).find(x => x.id === 'tree'); if (p && Array.isArray(p.tr) && !LATE.tree && !treeB) { S.tr = p.tr; S.bg = Math.min(80, p.bg || 80); refresh() } const gd = s.docs.map(docv).find(x => x.id === 'got'); if (!gotD) { const o = [...got].sort().join(), n = new Set(Array.isArray(gd?.k) ? gd.k : []); if (!gotR || o !== [...n].sort().join()) { got = n; gotR = true; if (hero && !drag) bgk() } } const bd = lvo(s.docs.map(docv).find(x => x.id === 'bosses')?.b); if (JSON.stringify(bd) !== JSON.stringify(BD)) { BD = bd; if (hero) bgk() } const tm = s.docs.map(docv).find(x => x.id === 'teams'); if (!teamD) { const n = okTeams(tm?.t); if (JSON.stringify(n) !== JSON.stringify(teams)) { teams = n; if (hero) bgk() } } const w = s.docs.map(docv).find(x => x.id === 'sorder'); if (w && w.o && JSON.stringify(w.o) !== JSON.stringify(ORD)) { ORD = w.o; if (hero && !drag) bgk() } const rr = s.docs.map(docv).find(x => x.id === 'run'); if (rr?.m && !RH.length && !LATE.run) RUNM = { ...rr.m }; if (rr && !RH.length && !LATE.run && hero && okRun(rr.r) && JSON.stringify(rr.r) !== JSON.stringify(RUN)) { RUN = rr.r; refresh() } else if (rr && !hero) RUN = rr.r; const v = s.docs.map(docv).find(x => x.id === 'aorder'); if (v && v.o && JSON.stringify(v.o) !== JSON.stringify(AORD)) { AORD = v.o; if (hero && !drag) bgk() } syn(4) }, () => { });
  } catch { clearTimeout(t); local() }
})();
const where = () => mode === 'db' ? 'Lưu riêng theo tài khoản của bạn.' : mode ? 'Đang chỉ lưu trên trình duyệt này.' : 'Đang mở dữ liệu đã lưu…';
let sayT; function say(t) { let e = $('say'); if (!e) { e = document.createElement('div'); e.id = 'say'; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--deep);padding:12px 18px;font-weight:600;z-index:50;max-width:90vw'; document.body.append(e) } e.textContent = t; e.hidden = false; clearTimeout(sayT); sayT = setTimeout(() => e.hidden = true, 2600) }

/* ---------- các mục ---------- */
const V = {
  home: () => HOME.replace('28/12/2026', WR.d).replace(/<p id="ld"[^]*?<\/p>/, '<div id="hs"></div><p><a class="btn go" href="#advisor">Trợ lý trong trận</a> <button class="btn" data-act="hnew">Lần đầu chơi?</button></p>') + `<div class="w">
${HCON()}${HWIKI()}
${HTOP()}${HNEW()}
<div class="hbn"><h2>Sẽ gặp ai</h2><div class="bar">${btns('hbn', [['b', 'Boss'], ['n', 'NPC']])}</div></div>${S.hbn === 'n' ? `<p class="soft"><span>Viền vàng là những người chỉ tới khi bạn cứu họ.</span></p>${npcs()}` : `<div class="hg">${D.bosses.map(BTILE).join('')}</div>`}
<h2 id="va">Bản vá</h2><div class="bar"><a class="btn" href="#patch">Dota 2${PLT ? ' ' + PLT.v : ''}</a><a class="btn" href="#patch-news">Tin cập nhật</a><a class="btn" href="#patch-midway">Midway of Madness ${MPS()[0].y.slice(0, 5)}</a></div></div>`,

  heroes: () => {
    const q = fold(S.hq), L = D.heroes.filter(h => (!q || fold(h.n + ' ' + h.r).includes(q)) && (S.hf === 'all' || S.hf === 'free' && h.f || S.hf === 'todo' && !won.has(h.c) || h.a === S.hf || h.ro.includes(S.hf)))
      .sort((a, b) => S.hs === 'n' ? a.n.localeCompare(b.n) : S.hs === 't' ? TI.indexOf(a.t) - TI.indexOf(b.t) || b.w - a.w : S.hs === 'p' ? b.runs - a.runs : b.w - a.w);
    return D2T(hw(page('31 tướng, xếp theo cách bạn cần', `Tỉ lệ thắng gộp mọi độ khó, trên ${(WR.n / 1e6).toFixed(2).replace('.', ',')} triệu trận trong khoảng 48 giờ tới ${WR.d.slice(0, 5)}.${WR.p ? ` Mũi tên so với ${WR.p.slice(0, 5)}.` : ''} Hạng S+ đến C dựa trên khoảng 5.100 trận thắng người chơi gửi lên, nên phản ánh nhóm chơi giỏi hơn.`,
      `<div class="bar"><input data-in="hq" id="i-hq" type="search" placeholder="Lọc tên hoặc vai trò" value="${esc(S.hq)}" aria-label="Lọc tướng">${pmBtn()}${SUA ? '<a class="btn" href="#pictures">Ảnh của tôi</a>' : ''}<a class="btn" href="#compare">So sánh tướng</a></div>
<div class="bar fl">${btns('hf', [['all', 'Tất cả'], ['free', 'Miễn phí'], ['todo', 'Chưa thắng Vua rối'], ...Object.entries(AT), ...Object.entries(RO)])}</div>
<div class="bar fl"><span class="soft">Xếp theo</span>${btns('hs', [['w', 'Tỉ lệ thắng'], ['t', 'Hạng'], ['p', 'Độ phổ biến'], ['n', 'Tên']])}<span class="soft hgs">Hiện</span>${btns('hgr', [['a', 'Theo thuộc tính'], ['x', 'Gộp chung']])}</div>
${!L.length ? '<p>Không có tướng nào khớp. Thử bỏ bớt bộ lọc.</p>' : S.hgr === 'x' ? `<div class="hg" style="margin-top:14px">${L.map((h, i) => CELL(h).replace('<b>', `<b><span class="rk">${i + 1}</span>`)).join('')}</div><p class="soft sm" style="margin-top:16px">Tỉ lệ thắng tô xanh khi cao hơn trung bình ${pc(WR.avg)} từ 1,5 điểm, tô đỏ khi thấp hơn từ 1,5 điểm.</p>` : Object.entries(AT).map(([a, t]) => { const G = L.filter(h => h.a === a); return G.length ? `<h2 class="at">${ATI(a)}${t} <span class="soft sm">${G.length} tướng</span></h2><div class="hg">${G.map(CELL).join('')}</div>` : '' }).join('') + '<p class="soft sm" style="margin-top:16px">Tỉ lệ thắng tô xanh khi cao hơn trung bình ' + pc(WR.avg) + ' từ 1,5 điểm, tô đỏ khi thấp hơn từ 1,5 điểm.</p>'}`)), 'heroes', 0)
  },

  // so sánh tối đa 3 tướng
  compare: () => {
    const L = S.cq.map(c => hero[c]).filter(Boolean), n = L.length, f1 = x => String(x).replace('.', ',');
    const row = (t, f, best) => { const V = best ? L.map(best) : [], hi = best && n > 1 && new Set(V).size > 1 ? Math.max(...V) : null; return `<div class="cqr"><span>${t}</span>${L.map((h, i) => `<span${hi !== null && V[i] === hi ? ' class="hi"' : ''}>${f(h)}</span>`).join('')}</div>` };
    const icons = (A, c) => `<span class="cqi">${A.map(x => c(x)).join('')}</span>`, sou = n => D.souvenirs.find(x => x.n === n);
    return `<div class="w cqp"><p><a href="#heroes">Tất cả tướng</a></p><h1>So sánh tướng</h1><p class="soft">Bấm ảnh để thêm hoặc bỏ, tối đa 3 tướng. Ô xanh là số tốt nhất ở dòng đó.</p>
<div class="hb" role="group" aria-label="Chọn tướng">${HSO().map(G => `<div>${G.map(x => `<button data-act="cqt" data-v="${x.c}" data-ht="${x.c}" aria-pressed="${S.cq.includes(x.c)}" aria-label="${esc(x.n)}"${n > 2 && !S.cq.includes(x.c) ? ' class="dim"' : ''}>${av(x)}</button>`).join('')}</div>`).join('')}</div>
${n ? `<div class="cq" style="--n:${n}"><div class="cqr cqh"><span></span>${L.map(h => `<span><a href="#hero-${slug(h.n)}">${av(h)}<b>${esc(h.n)}</b></a><button data-act="cqt" data-v="${h.c}" aria-label="Bỏ ${esc(h.n)}">×</button></span>`).join('')}</div>
${row('Vai trò', h => esc(h.r))}${row('Tỉ lệ thắng', h => pc(h.w.toFixed(1)) + wrAr(h), h => h.w)}${row('Hạng', h => h.t, h => -TI.indexOf(h.t))}${row('Tỉ lệ chọn', h => pc((h.runs / WR.n * 100).toFixed(1)), h => h.runs)}${row('Giờ thắng', h => h.tm)}${row('Mở khóa', h => h.f ? 'Miễn phí' : '100 bánh răng')}
<h2 class="gh">Chỉ số cấp 1</h2>${row('Thuộc tính', h => AT[h.a])}${row('Máu', h => h.v.hp, h => h.v.hp)}${row('Máu mỗi cấp', h => '+' + Math.round(h.v.s[0] * 20), h => h.v.s[0])}${row('Mana', h => h.v.mp, h => h.v.mp)}${row('Giáp', h => f1(h.v.ar), h => h.v.ar)}${row('Sức đánh', h => h.v.d.join('–'), h => h.v.d[0] + h.v.d[1])}${row('Nhịp đánh', h => f1(h.v.r) + ' giây', h => -h.v.r)}${row('Tầm đánh', h => h.v.g + (h.v.x ? '' : ', cận chiến'), h => h.v.g)}${row('Tốc chạy', h => h.v.ms, h => h.v.ms)}
<h2 class="gh">Kỹ năng và đồ</h2>${row('Kỹ năng', h => icons(abOf(h.c), a => `<i data-ab="${a.k}">${ico(a, h.a)}</i>`))}${row('Quà nên lấy', h => icons(RB[h.c].slice(0, 2).map(b => sou(b[1])).filter(Boolean), x => `<a href="#souvenir-${x.k}" data-so="${x.k}">${ico(x, 'so')}</a>`))}${row('Bộ đồ', h => icons(RB[h.c][0][3].split(' ').map(rk), k => `<a href="#item-${slug(item[k].n)}" data-it="${k}">${ico(item[k], ik(item[k]))}</a>`))}${row('Đi đôi hợp', h => icons(mates(h.c).filter(x => x[2] === 'khi đi đôi').slice(0, 3), ([c, w]) => `<a href="#hero-${slug(hero[c].n)}">${av(hero[c])}</a>`))}</div>
<p class="soft sm">Chế độ này dùng chỉ số gốc của Dota 2 thường, chưa tính đồ, cây nâng cấp hay độ khó. Quà và bộ đồ là gợi ý của trang.</p>` : '<p>Chưa chọn tướng nào.</p>'}</div>`
  },

  hero: s => {
    const h = D.heroes.find(x => slug(x.n) === s); if (!h) return V.none();
    const it = D.items.filter(i => i.h.includes(h.c)), an = it.filter(i => i.a).sort((a, b) => a.p - b.p || b.w - a.w), no = it.filter(i => !i.a).sort((a, b) => b.c - a.c);
    const so = D.souvenirs.filter(x => x.h.includes(h.c)), own = ownOf(h.c), main = so.filter(x => x.h.length > 1 && x.m.includes(h.c)), flex = so.filter(x => !x.m.includes(h.c)), au = D.augments.filter(a => a.h === h.c);
    const ab = abOf(h.c), du = mates(h.c).filter(x => x[2] === 'khi đi đôi'), tm = [...D.comps].filter(([T]) => T.includes(h.c)).sort((a, b) => b[1] - a[1]).slice(0, 2), pop = POP[h.c], d = h.w - WR.avg;
    const tl = (o, href, c, sub = '') => `<a class="tl${c === 'so' ? ' rd' : ''}" href="${href}">${ico(o, c)}<b>${esc(o.n)}</b>${sub}</a>`;
    const st = x => tl(x, '#souvenir-' + x.k, 'so', h.top.includes(x.n) ? '<i>Nên lấy</i>' : ''), itl = (x, sub) => tl(x, '#item-' + slug(x.n), ik(x), sub);
    const best = an.filter(x => x.w).slice(0, 8).sort((a, b) => b.w - a.w);
    const grp = (t, n, L, f) => L.length ? `<h3 class="gh">${t} <span class="soft sm">${n}</span></h3><div class="tg">${L.map(f).join('')}</div>` : '';
    return `<div class="w hdt s-${S.hsec}">${D2B('hero', 0, [h.k, slug(h.n)])}${HSTRIP(h.c)}
<div class="hero h2c"><div class="hid"><div class="hr">${HSW(h)}<h1>${esc(h.n)}</h1></div><p class="chips"><span class="atc">${ATI(h.a)}${AT[h.a]}</span><span>${h.f ? 'Miễn phí' : GI('coin') + '100 bánh răng'}</span><span>Hạng ${h.t}</span>${h.ro.map(r => `<span>${RO[r]}</span>`).join('')}</p>${/^S/.test(h.t) && d < 0 || /^[BC]/.test(h.t) && d > 1 ? `<p class="soft sm" style="margin:8px 0 0">Hạng tính theo nhóm chơi giỏi, tỉ lệ thắng tính mọi người chơi, nên hai số có thể ngược nhau.</p>` : ''}</div>
<div class="hrt"><div class="abw"><div class="abs${S.sab ? ' srt' : ''}" data-abrow="${h.c}" role="group" aria-label="Kỹ năng">${ab.map(a => `<button data-act="goab" data-v="${a.k}" data-ab="${a.k}" aria-label="${esc(a.n)}">${ico(a, h.a)}${a.y ? `<kbd>${a.y}</kbd>` : ''}${agB(a)}</button>`).join('')}</div>${!SUA ? '' : `<div class="srb">${S.sab ? `<button data-act="sabx"${AORD[h.c] ? '' : ' disabled'}>Về mặc định</button>` : ''}<button data-act="sab" aria-pressed="${!!S.sab}">${S.sab ? 'Xếp xong' : 'Sắp xếp'}</button></div>`}${S.sab ? '<p class="soft sm">Kéo chiêu tới chỗ mới, hoặc chọn bằng Tab rồi bấm phím mũi tên trái, phải.</p>' : ''}</div>
<dl class="st"><div><dt>Tỉ lệ thắng</dt><dd class="${d > 0 ? 'up' : 'dn'}">${pc(h.w.toFixed(1))}</dd><small>${d > 0 ? '+' : '−'}${pc(Math.abs(d).toFixed(1))} so với chung${h.dw ? `<br>${wrAr(h)} từ ${WR.p.slice(0, 5)}` : ''}</small></div><div><dt>Tỉ lệ chọn</dt><dd>${pc((h.runs / WR.n * 100).toFixed(1))}</dd><small>${num(h.runs)} trận</small></div><div><dt>Giờ thắng</dt><dd>${h.tm}</dd><small>trung bình</small></div></dl></div></div>
<div class="bar"><button data-act="tobuild" data-v="${h.c}">Tự xếp build</button><button data-act="toadv" data-v="${h.c}">Mở Trợ lý trong trận</button><button data-act="cqg" data-v="${h.c}">So sánh</button><button data-act="won" data-v="${h.c}" aria-pressed="${won.has(h.c)}"${mode ? '' : ' disabled'}>${won.has(h.c) ? 'Đã thắng ' + lvn(lvOf(h.c)) : 'Đánh dấu đã thắng Vua rối'}</button>${SUA ? `<details class="pcm"><summary>Đổi ảnh</summary><div class="bar">${picBtn(h)}</div></details>` : ''}</div>
<div class="hst" role="group" aria-label="Phần trong trang">${[['p', 'Cách chơi'], ['k', 'Kỹ năng'], ['g', 'Quà, đồ'], ['t', 'Đồng đội']].map(([v, t]) => `<button data-act="hsec" data-v="${v}" aria-pressed="${S.hsec === v}">${t}</button>`).join('')}</div>
${HPLAY(h)}
<div class="two"><section class="bx"><h2>Đồng đội hợp nhất</h2>${du.length ? `<h3 class="gh">Khi đi đôi <span class="soft sm">riêng ${esc(h.n)}: ${pc(h.w.toFixed(1))}</span></h3><div class="tg w4">${du.map(([c, w]) => { const x = hero[c]; return `<a class="tl mt" href="#hero-${slug(x.n)}">${av(x)}<b>${esc(x.n)}</b><em>${pc(w)}</em></a>` }).join('')}</div>` : ''}${tm.length ? `<h3 class="gh">Đội 4 người thắng nhiều <span class="soft sm">ít trận, chỉ để tham khảo</span></h3>${tm.map(([T, w, n]) => `<div class="tmr">${T.map(c => `<a href="#hero-${slug(hero[c].n)}" aria-label="${esc(hero[c].n)}">${av(hero[c])}</a>`).join('')}<em>${pc(w.toFixed(1))}</em><small>${n} trận</small></div>`).join('')}` : '<p class="soft sm" style="margin:10px 0 0">Chưa có đội 4 người nào đủ số liệu có tướng này.</p>'}</section>
<section class="bx"><h2>${pop ? 'Cổ vật và đồ hay dùng' : 'Cổ vật thắng nhiều nhất'}</h2><div class="tg w8">${pop ? pop.map(([n, w, p]) => { const x = D.items.find(y => y.n === n); return itl(x, `<em>${w}%</em><small>chọn ${p}%</small>`) }).join('') : best.map(x => itl(x, `<em>${pc(x.w)}</em>`)).join('')}</div></section></div>
<section class="bx hgf"><div class="bar"><h2>Quà lưu niệm và đồ gặp được</h2>${btns('ht', [['s', 'Quà lưu niệm'], ['i', 'Vật phẩm và Cổ vật']])}</div>
${S.ht === 'i' ? grp('Cổ vật', an.length + ' món, phải ghép', an, x => itl(x)) + grp('Vật phẩm thường', no.length + ' món trong shop', no, x => itl(x)) : grp('Riêng của tướng', 'Chỉ tướng này gặp', own, st) + grp('Nhóm chính', 'Dùng chung, ra nhiều hơn', main, st) + grp('Nhóm linh hoạt', 'Dùng chung, ra ít hơn', flex, st)}</section>
<div class="hsk"><section class="bx lv1"><h2>Chỉ số cấp 1</h2><dl>${[['Máu', h.v.hp, `+${Math.round(h.v.s[0] * 20)} mỗi cấp`], ['Mana', h.v.mp, `+${Math.round(h.v.s[2] * 12)} mỗi cấp`], ['Giáp', String(h.v.ar).replace('.', ','), ''], ['Sức đánh', h.v.d.join('–'), ''], ['Nhịp đánh', String(h.v.r).replace('.', ',') + ' giây', ''], ['Tầm đánh', h.v.g, h.v.x ? 'tầm xa' : 'cận chiến'], ['Tốc chạy', h.v.ms, ''], ...['Sức mạnh', 'Nhanh nhẹn', 'Trí tuệ'].map((t, i) => [t, h.v.b[i], `+${String(h.v.s[i]).replace('.', ',')} mỗi cấp`])].map(([t, v, n]) => `<div><dt>${t}</dt><dd>${v}</dd><small>${n}</small></div>`).join('')}</dl></section><div class="hth"><h2>Kỹ năng và cường hóa</h2><button class="btn" data-act="abx" aria-pressed="${!!S.abx}">${S.abx ? 'Ẩn thông số' : 'Hiện hết thông số'}</button></div><p class="soft"><span>Chữ <span class="vi">tím</span> là phần khác với Dota 2 thường. Cường hóa có bốn bậc: <span class="r1">Thường</span>, <span class="r2">Lạ</span>, <span class="r3">Hiếm</span>, <span class="r4">Huyền thoại</span>; số 0 nghĩa là chỉ có ở bậc cao hơn. Thông số theo file game 23/12, bản vá sau đó có thể đã đổi.</span></p>
${ab.map(a => { const u = au.find(x => x.a.toLowerCase() === a.n.toLowerCase()); return `<article class="ac" id="ab-${a.k}"><div>${abHead(a)}${abShort(a)}</div>${u ? `<div class="au"><h3 class="gh">Cường hóa</h3><ul>${u.r.map(r => `<li>${vals(r)}</li>`).join('')}</ul></div>` : ''}</article>` }).join('')}</div></div>`
  },

  souvenirs: () => {
    const q = fold(S.sq), h = hero[S.sh], hit = x => (!q || fold(x.n + ' ' + x.d).includes(q)) && (S.gf === 'a' || got.has(x.k) === (S.gf === 'y')), ok = x => hit(x) && (!h || x.h.includes(h.c)), az = L => L.sort((a, b) => a.n.localeCompare(b.n));
    const mix = az(D.souvenirs.filter(x => x.h.length > 1)), all = mix.filter(x => x.h.length === 31), pool = mix.filter(x => x.h.length < 31), own = ownOf;
    const cell = x => S.gm ? `<button class="so1 gb${got.has(x.k) ? ' has' : ''}${ok(x) ? '' : ' off'}" data-act="got" data-v="${x.k}" data-so="${x.k}" aria-pressed="${got.has(x.k)}" aria-label="${esc(x.n)}">${ico(x, 'so')}</button>` : `<a class="so1${got.has(x.k) ? ' has' : ''}${ok(x) ? '' : ' off'}${h && ok(x) && x.h.length > 1 && x.m.includes(h.c) ? ' core' : ''}" href="#souvenir-${x.k}" aria-label="${esc(x.n)}">${ico(x, 'so')}</a>`;
    const card = x => `<div class="sc1"><div class="hr"><a href="#souvenir-${x.k}" aria-hidden="true" tabindex="-1">${ico(x, 'so')}</a><div><h3><a href="#souvenir-${x.k}">${esc(x.n)}</a></h3></div>${GBT(x.k, x.n)}</div>${x.r.length ? `<details class="au2"><summary>Cường hóa (${x.r.length})</summary><ul>${x.r.map(r => `<li>${vals(r)}</li>`).join('')}</ul></details>` : ''}<p>${chip(x.d, x.n)}</p></div>`;
    const cards = (t, n, L) => (L = L.filter(hit)).length ? `<h2 class="ct">${t} <span class="soft sm">${n}</span></h2><div class="g cg">${L.map(card).join('')}</div>` : '';
    const mine = h ? D.souvenirs.filter(x => x.h.includes(h.c)) : [], nO = mine.filter(x => x.h.length === 1).length, nM = mine.filter(x => x.h.length > 1 && x.m.includes(h.c)).length;
    return `<div class="w shop"><div class="bar sh"><h1>Quà lưu niệm</h1>${btns('sv', [['g', 'Lưới'], ['c', 'Thẻ mô tả']])}<input data-in="sq" id="i-sq" type="search" placeholder="Lọc tên hoặc tác dụng, ví dụ khiên" value="${esc(S.sq)}" aria-label="Lọc quà lưu niệm">${pmBtn()}${h ? `<span class="hf">Đang lọc: <b>${esc(h.n)}</b> <button data-act="shf" data-v="">Bỏ lọc</button></span>` : ''}</div>
${hbar('shf', S.sh)}
${GPAN(h)}
${S.sv === 'g' ? `<section class="bx sv"><div class="sv2"><div><h3 class="gh2">Ai cũng gặp</h3><div class="svg1">${all.map(cell).join('')}</div></div><div><h3 class="gh2">Dùng chung (${pool.length})${h ? `<span class="lg"><i class="k1"></i>Nhóm chính (${nM}) <i class="k2"></i>Nhóm linh hoạt (${mine.length - nO - nM})</span>` : ''}</h3><div class="svg2">${pool.map(cell).join('')}</div></div></div></section>
<section class="bx sv"><h2 class="mmh">Riêng từng tướng${h ? ` <span>${nO} món của ${esc(h.n)}</span>` : ''}${!SUA ? '' : `<span class="srb">${S.srt ? `<button data-act="srx"${Object.keys(ORD).length ? '' : ' disabled'}>Về mặc định</button>` : ''}<button data-act="srt" aria-pressed="${!!S.srt}"${S.gm ? ' disabled' : ''}>${S.srt ? 'Xếp xong' : 'Sắp xếp'}</button></span>`}</h2>${S.srt ? '<p class="soft sm">Kéo một món sang trái hoặc phải trong hàng của tướng. Trên bàn phím: chọn món bằng Tab rồi bấm phím mũi tên trái, phải. Thứ tự tự lưu cho riêng bạn.</p>' : ''}<div class="uq${S.srt ? ' srt' : ''}">${['str', 'agi', 'int', 'uni'].flatMap(a => D.heroes.filter(x => x.a === a).sort((x, y) => y.runs - x.runs)).map(x => `<div class="${h ? h.c === x.c ? 'me' : 'no' : ''}" data-row="${x.c}"><a href="#hero-${slug(x.n)}" aria-label="${esc(x.n)}">${av(x)}</a>${own(x.c).map(cell).join('')}${GROW(own(x.c))}</div>`).join('')}</div></section>
<p class="soft sm"><span>${h ? `Món sáng là món ${esc(h.n)} gặp được. Viền xanh là nhóm chính, ra nhiều hơn.` : 'Bấm một tướng ở hàng trên để xem tướng đó gặp được món nào. Rê chuột lên món để đọc tác dụng.'} Không giới hạn số món mang theo, mỗi lần chọn có 30 giây.</span></p>`
      : (h ? cards('Riêng của ' + esc(h.n), 'chỉ tướng này gặp', own(h.c)) + cards('Nhóm chính', 'dùng chung, ra nhiều hơn', mix.filter(x => x.m.includes(h.c))) + cards('Nhóm linh hoạt', 'dùng chung, ra ít hơn', mix.filter(x => x.h.includes(h.c) && !x.m.includes(h.c)))
        : cards('Ai cũng gặp', 'cả 31 tướng', all) + cards('Dùng chung', pool.length + ' món, mỗi món một số tướng gặp', pool) + cards('Riêng từng tướng', '125 món, bấm tướng ở trên để xem riêng', D.heroes.flatMap(x => own(x.c)))) || '<p>Không có món nào khớp.</p>'}</div>`
  },
  souvenir: s => {
    const x = D.souvenirs.find(x => x.k === s); if (!x) return V.none();
    const one = x.h.length === 1, flex = x.h.filter(c => !x.m.includes(c)), no = D.heroes.filter(h => !x.h.includes(h.c)).map(h => h.c), top = D.heroes.filter(h => h.top.includes(x.n));
    const G = (L, c = '') => `<div class="hg${c}">${L.map(c => hero[c]).sort((a, b) => a.n.localeCompare(b.n)).map(h => `<a href="#hero-${slug(h.n)}"><span class="pic">${ico(h, h.a)}${h.f ? '' : `<i class="pr">${GI('coin')}100</i>`}</span><b>${esc(h.n)}</b></a>`).join('')}</div>`;
    return `<div class="w"><p><a href="#souvenirs">Tất cả quà lưu niệm</a></p>
<section class="bx ih"><div class="hd2">${ico(x, 'l so')}<div><h1>${esc(x.n)} <span class="tag${one ? ' an' : ''}">${one ? 'Riêng ' + esc(hero[x.h[0]].n) : x.h.length === 31 ? 'Ai cũng gặp' : 'Dùng chung, ' + x.h.length + ' tướng'}</span></h1>${top.length ? `<p class="soft">Dẫn đầu trong các trận thắng của ${top.map(h => esc(h.n)).join(', ')}</p>` : ''}</div></div>
<div class="i2"><div><p>${chip(x.d, x.n)}</p><div class="bar" style="margin:16px 0 0">${GBT(x.k, x.n, 1)}</div>${SUA ? `<div class="bar" style="margin:16px 0 0">${picBtn(x)}</div>` : ''}</div>
<div class="tw lf"><h3>Cường hóa của món này</h3>${x.r.length ? `<ul>${x.r.map(r => `<li>${vals(r)}</li>`).join('')}</ul><p class="soft sm">Bốn số ứng với bậc <span class="r1">Thường</span>, <span class="r2">Lạ</span>, <span class="r3">Hiếm</span>, <span class="r4">Huyền thoại</span>. Số 0 nghĩa là chỉ có ở bậc cao hơn.</p>` : '<p class="soft">Món này không có cường hóa riêng.</p>'}</div></div></section>
${one ? `<h2>Chỉ dành cho</h2>${G(x.h)}<h2>Món riêng khác của ${esc(hero[x.h[0]].n)}</h2><div class="g" style="--c:300px">${D.souvenirs.filter(y => y.h.length === 1 && y.h[0] === x.h[0] && y !== x).map(y => `<a href="#souvenir-${y.k}"><div class="hr">${ico(y, 'so')}<div><h3>${esc(y.n)}</h3></div></div><p class="sm">${esc(y.d)}</p></a>`).join('')}</div>`
      : `${x.m.length ? `<h2>Nhóm chính của ${x.m.length} tướng</h2>${G(x.m)}` : ''}${flex.length ? `<h2>Nhóm linh hoạt của ${flex.length} tướng</h2>${G(flex)}` : ''}${no.length ? `<h2 class="sm2">Không gặp được</h2>${G(no, ' off')}` : ''}`}</div>`
  },

  items: () => {
    const q = fold(S.iq), hit = i => !q || fold(i.n + ' ' + i.d + ' ' + i.s.join(' ')).includes(q), h = hero[S.ih], ok = i => hit(i) && (!h || i.sp || canUse(h.c, i.k));
    const parts = D.items.filter(i => !i.a || i.p).sort((a, b) => a.n.localeCompare(b.n)), have = new Set(S.have);
    const M2 = have.size ? D.items.filter(i => i.a && i.q.length).map(i => { const n = i.q.map(r => { const ok = r.filter(k => has(k, have)); return [ok.length / r.length, r.filter(k => !has(k, have))] }).sort((a, b) => b[0] - a[0])[0]; return [i, ...n] }).filter(x => x[1] > 0 && (!S.ih || x[0].h.includes(S.ih))).sort((a, b) => b[1] - a[1] || b[0].w - a[0].w) : [];
    const cell = i => S.gi && i.a && !i.p ? `<button class="gb${got.has('i:' + i.k) ? ' has' : ''}${ok(i) ? '' : ' off'}" data-act="got" data-v="i:${i.k}" data-it="${i.k}" aria-pressed="${got.has('i:' + i.k)}" aria-label="${esc(i.n)}">${ico(i, ik(i))}</button>` : `<a class="${got.has('i:' + i.k) ? 'has ' : ''}${ok(i) ? '' : 'off'}" href="#item-${slug(i.n)}" aria-label="${esc(i.n)}">${ico(i, ik(i))}</a>`;
    const grp = ([g, t]) => { const L = g === 'gear' || g === 'spec' ? SPEC.filter(x => x.g === g) : D.items.filter(i => i.g === g).sort((a, b) => g === 'an' || g === 'mi' ? b.w - a.w : a.o - b.o); return `<section class="sg g-${g}"><h3>${t}${g === 'an' ? ` <small class="gct">đã ghép ${gotA()}/22</small>` : ''}</h3>${g === 'an' ? `<button class="gim2" data-act="gi" aria-pressed="${!!S.gi}"${gotR ? '' : ' disabled'}>${S.gi ? 'Xong' : 'Đánh dấu đã ghép'}</button>` : ''}<div>${L.map(cell).join('')}</div></section>` };
    const L = D.items.filter(i => i.b2 && (S.isf === 'all' || (S.isf === 'a' ? i.a || i.g === 'an' : !(i.a || i.g === 'an'))) && ok(i)).sort((a, b) => S.iss === 'w' ? b.w - a.w : b.b2 - a.b2);
    return `<div class="w shop">${D2B('items', 0)}<div class="bar sh"><h1>Vật phẩm</h1>${btns('iv2', [['g', 'Lưới cửa hàng'], ['w', 'Tỉ lệ thắng']])}<input data-in="iq" id="i-iq" type="search" placeholder="Lọc tên, tác dụng, chỉ số" value="${esc(S.iq)}" aria-label="Lọc vật phẩm">${pmBtn()}${h ? `<span class="hf">Đang lọc: <b>${esc(h.n)}</b> <button data-act="ihf" data-v="">Bỏ lọc</button></span>` : ''}</div>
${hbar('ihf', S.ih)}
${S.iv2 === 'g' ? `<div class="sp"><section class="bx"><h2>Đồ ghép</h2><div class="sgs c3">${[['acc', 'Phụ kiện'], ['sup', 'Hỗ trợ'], ['wep', 'Vũ khí'], ['arm', 'Giáp'], ['mag', 'Phép thuật'], ['art', 'Bảo vật']].map(grp).join('')}</div></section>
<section class="bx mm"><h2>Midway of Madness</h2><div class="sgs c2">${[['an', 'Cổ vật'], ['mi', 'Cổ vật trung gian'], ['gear', 'Cường hóa'], ['spec', 'Đồ đặc biệt']].map(grp).join('')}</div></section></div>
<section class="bx"><h2>Nguyên liệu</h2><div class="sgs c4">${[['att', 'Thuộc tính'], ['eqp', 'Trang bị'], ['mis', 'Linh tinh'], ['sec', 'Cửa hàng bí mật']].map(grp).join('')}</div></section>
<p class="soft sm"><span>${h ? `Món mờ là món ${esc(h.n)} không gặp trong shop và cũng không cần để ghép đồ.` : 'Bấm một tướng ở hàng trên để làm mờ những món tướng đó không dùng tới. Rê chuột lên món để xem nhanh, bấm để mở trang riêng.'}</span></p>`
      : `<div class="bar">${btns('isf', [['all', 'Tất cả'], ['a', 'Cổ vật'], ['n', 'Đồ thường']])}<span class="soft">Xếp theo</span>${btns('iss', [['b', 'Số lần ghép'], ['w', 'Tỉ lệ thắng']])}</div>
<p class="soft"><span>Đồ còn trong túi lúc hết lượt, trên 1,87 triệu trận tính tới 28/12, từ midwaywiki.com. Món đắt và Cổ vật luôn có tỉ lệ cao hơn vì trận đi xa mới đủ tiền ghép, nên chỉ so các món cùng tầm giá.</span></p>
${L.length ? table(['Món', '>Giá', '>Tỉ lệ thắng', '>Số lần ghép', 'Ghép nhiều nhất'], L.map(i => [`<span class="itr">${ico(i, ik(i))}<a href="#item-${slug(i.n)}">${esc(i.n)}</a>${i.a && !i.p ? '<small>Cổ vật</small>' : ''}</span>`, num(i.c), `<b class="${i.w >= 60 ? 'up' : i.w < 30 ? 'dn' : ''}">${pc(i.w.toFixed(1))}</b>`, num(i.b2), topH(i)])) : '<p>Không có món nào khớp.</p>'}`}
<h2>Đang cầm nguyên liệu này thì ghép được gì?</h2><div class="bar"><select data-add="have" id="s-have" aria-label="Thêm nguyên liệu"><option value="">Thêm món đang cầm</option>${parts.map(i => `<option value="${i.k}">${esc(i.n)}</option>`).join('')}</select><span class="chips">${S.have.map(k => `<button data-act="drop" data-v="${k}" aria-label="Bỏ ${esc(item[k].n)}">${esc(item[k].n)} ×</button>`).join('')}</span></div>
${M2.length ? table(['Cổ vật', '>Đã có', 'Còn thiếu', '>Giá'], M2.slice(0, 14).map(([i, p, l]) => [il(i.k), Math.round(p * 100) + '%', l.map(il).join(', ') || 'Đủ, chờ công thức', num(i.c)])) : `<p class="soft">${have.size ? 'Chưa có Cổ vật nào dùng những món này.' : 'Chọn một hoặc nhiều món để xem.'}</p>`}</div>`
  },
  item: s => {
    const i = itBy(s); if (!i) return V.none();
    const up = i.sp ? [] : D.items.filter(x => x.q.some(r => r.includes(i.k)) && !/^dagon_[234]$/.test(x.k)), R = i.q[Math.min(S.rw, i.q.length - 1)], can = i.sp ? [] : D.heroes.filter(h => canUse(h.c, i.k)), no = D.heroes.filter(h => !can.includes(h));
    const cel = h => `<a href="#hero-${slug(h.n)}"><span class="pic">${ico(h, h.a)}${h.f ? '' : `<i class="pr">${GI('coin')}100</i>`}</span><b>${esc(h.n)}</b></a>`, sortH = L => L.sort((a, b) => a.n.localeCompare(b.n));
    const nd = (x, me) => `<a class="nd${me ? ' me' : ''}" href="#item-${slug(x.n)}">${ico(x, ik(x))}<small>${num(x.c)}</small></a>`;
    const br = (k, d = 0, q) => { const x = item[k]; if (k === 'recipe_dagon') return `<li>${rec(x.c)}</li>`; const Q = q || x.q[0]; return `<li>${nd(x, !d)}${Q?.length ? `<ul>${Q.map(c => br(c, d + 1)).join('')}${x.r ? `<li>${rec(x.r)}</li>` : ''}</ul>` : ''}</li>` };
    const rec = c => `<span class="nd rc" title="Công thức">${ico(item.recipe_dagon, ik(item.recipe_dagon))}<small>${num(c)}</small></span>`;
    return `<div class="w">${D2B('item', 0, [i.k, slug(i.n)])}<p><a href="#items">Tất cả vật phẩm</a></p>
<section class="bx ih"><div class="hd2">${ico(i, 'l ' + ik(i))}<div><h1>${esc(i.n)} <span class="tag${i.a && !i.p ? ' an' : ''}">${i.sp ? (i.g === 'gear' ? 'Cường hóa' : 'Đặc biệt') : i.p ? 'Trung gian' : i.a ? 'Cổ vật' : i.q.length ? 'Đồ thường' : 'Nguyên liệu'}</span></h1><p>${i.c ? `<b class="sun">${num(i.c)} vàng</b>` : ''}${i.q.length ? `<a href="#augments">${sock(i.k)} ô cường hóa</a>` : ''}</p></div>
${i.b2 ? `<dl class="st"><div><dt>Tỉ lệ thắng</dt><dd class="${i.w >= 60 ? 'up' : i.w < 30 ? 'dn' : ''}">${pc(i.w.toFixed(1))}</dd></div><div><dt>Số lần ghép</dt><dd>${num(i.b2)}</dd></div></dl>` : ''}</div>
<div class="i2"><div>${i.s.length ? `<ul class="kv nu">${i.s.map(x => `<li>${esc(x).replace(/^(\+\S+)/, '<b>$1</b>')}</li>`).join('')}</ul>` : ''}${i.f || i.d ? secs(i) : i.s.length ? '' : '<p class="soft">Nguyên liệu, không có tác dụng riêng.</p>'}${cost(i) ? `<div class="cs" style="margin-top:12px">${cost(i)}</div>` : ''}${i.top ? `<h3 class="gh">Tướng ghép nhiều nhất, tỉ lệ thắng khi có món này</h3>${topH(i)}` : ''}${i.a && !i.p ? `<div class="bar" style="margin:16px 0 0">${GBT('i:' + i.k, i.n, 1)}</div>` : ''}${SUA ? `<div class="bar" style="margin:16px 0 0">${picBtn(i)}</div>` : ''}</div>
${i.sp ? '' : `<div class="tw">${up.length ? `<h3>Ghép thành</h3><div class="ups">${up.map(x => nd(x)).join('')}</div>` : ''}<h3>${i.q.length ? 'Ghép từ' : up.length ? 'Nguyên liệu gốc' : 'Mua trực tiếp'}</h3>${i.q.length > 1 ? `<div class="bar ways">${i.q.map((_, n) => `<button data-set="rw" data-v="${n}" aria-pressed="${R === i.q[n]}">Cách ${n + 1}</button>`).join('')}</div>` : ''}<div class="ts"><ul class="tv">${br(i.k, 0, R)}</ul></div></div>`}</div></section>
${can.length ? `<h2>${can.length === 31 ? 'Mọi tướng đều dùng được' : i.h.length ? `${can.length} tướng dùng được` : `${can.length} tướng cần món này để ghép đồ`}</h2><div class="hg">${sortH(can).map(cel).join('')}</div>${no.length ? `<h2 class="sm2">Không dùng tới</h2><div class="hg off">${sortH(no).map(cel).join('')}</div>` : ''}` : ''}</div>`
  },

  augments: () => {
    const q = fold(S.aq.trim()), W = q.split(/\s+/).filter(Boolean), hit = (...t) => { const f = fold(t.join(' ')); return W.every(w => f.includes(w)) };
    const lab = r => r.map(x => x[0]).join(' '), cut = (R, ...t) => hit(...t) ? R : R.filter(r => hit(...t, lab(r)));
    const n = L => L.reduce((a, x) => a + x[1].length, 0);
    const SK = D.augments.map(a => [a, q ? cut(a.r, a.a, hero[a.h].n, 'kỹ năng') : a.r]).filter(x => x[1].length);
    const SO = D.souvenirs.filter(x => x.r.length && (q || !S.vh || x.h.includes(S.vh))).map(x => [x, q ? cut(x.r, x.n, 'quà lưu niệm') : x.r]).filter(x => x[1].length);
    const GE = GTX().filter(x => hit(GEN[x[0]].n, x[1].replace(/<[^>]+>/g, ''), x[2], 'chung')), DC = SPEC.filter(x => /^augment_/.test(x.k) && hit(x.n, x.d, 'dụng cụ'));
    const NP = NPCR().filter(x => x.s !== 'doozy' && NPCD[x.s]?.u).map(x => [x, NPCD[x.s].u.filter(u => hit(x.n, u.flat().join(' '), 'npc'))]).filter(x => x[1].length);
    const EL = ELG.filter(x => hit(x[0], 'eldritch')), TA = TAR.filter(x => x[1] && hit(x[0], x[1], 'tarot'));
    const C = { s: n(SK), v: n(SO), g: GE.length + DC.length, n: n(NP), e: EL.length, t: TA.length }, key = q ? 'acq' : 'ac', cur = S[key];
    const T = [['s', 'Theo tướng'], ['v', 'Quà lưu niệm'], ['g', 'Chung và dụng cụ'], ['n', 'Từ NPC'], ['e', 'Eldritch'], ['t', 'Tarot']], cnt = (t, c) => `${t} <small>${num(c)}</small>`;
    const on = k => cur === k || q && cur === 'all' && C[k], hd = (k, t, sub = '') => `<h2>${t}${q ? ` <span class="soft">${C[k]}</span>` : ''}</h2>${sub && !q ? `<p class="soft"><span>${sub}</span></p>` : ''}`;
    const B = [];
    if (on('s')) B.push(hd('s', 'Theo kỹ năng của tướng', 'Chỉ hiện ra khi bạn chơi tướng đó.') + (q ? `<div class="col">${SK.slice(0, 60).map(([a, R]) => ACARD(aug(a), a, R, 1)).join('')}</div>${SK.length > 60 ? `<p class="soft">Còn ${SK.length - 60} kỹ năng nữa, gõ thêm để thu hẹp.</p>` : ''}` : `<div class="bar">${hsel('ah')}</div>${AUG(S.ah)}`));
    if (on('v')) B.push(hd('v', 'Của quà lưu niệm', 'Cần có món quà đó thì cường hóa mới có tác dụng.') + (q ? '' : `<div class="bar">${hsel('vh', 'Mọi tướng')}<span class="soft">${SO.length} món, ${C.v} cường hóa</span></div>`) + `<div class="agv">${SO.map(([x, R]) => `<div><a href="#souvenir-${x.k}" data-so="${x.k}">${ico(x, 'so')}<b>${esc(x.n)}</b></a><ul>${R.map(r => `<li>${vals(r)}</li>`).join('')}</ul></div>`).join('')}</div>`);
    if (on('g')) B.push(GENS(GE, DC, q));
    if (on('n')) B.push(hd('n', 'Từ NPC', 'Gặp họ sau khi xong mục tiêu phụ hoặc ở hậu trường. Mỗi cường hóa cho một thứ và thường trừ một thứ khác.') + `<div class="agv">${NP.map(([x, U]) => `<div><a href="#npc-${x.s}">${ico(x, 'so npi')}<b>${esc(x.n)}</b></a><ul>${U.map(([t, ...L]) => `<li>${esc(t)}: ${L.map(y => `${esc(y[0])} <b class="${y[1][0] === '−' && y[0] !== 'Giá shop' && y[0] !== 'Giá trong shop' || y[0] === 'Hồi chiêu lâu hơn' || y[0] === 'Sát thương nhận vào' ? 'dn' : 'up'}">${esc(y[1])}</b>`).join(', ')}</li>`).join('')}</ul></div>`).join('')}</div>`);
    if (on('e')) B.push(hd('e', GI('eld') + 'Eldritch, từ Hề quậy trở lên', 'Có thể nằm riêng một ô, dính vào cường hóa thường hoặc vào quà lưu niệm. Vẫn tác dụng khi đồ nằm trong ba lô.') + table(['Bị trừ', 'Trên cường hóa, bậc 1 đến 5', 'Trên quà lưu niệm'], EL));
    if (on('t')) B.push(hd('t', 'Tarot') + `<p class="agn"><b>Có thể bạn chưa gặp được.</b> Các lá bài này có trong file game, nhưng nhân vật phát bài không nằm trong danh sách xuất hiện ở màn nào. Khác với bộ bài của ${ich2('OR')}.</p><div class="agv">${TA.map(([a, b, p]) => `<div><p class="agt"><b>${a}</b><small>${p === 1 ? 'Cả lượt' : p === 2 ? 'Màn kế' : 'Một lần'}</small></p><p>${b}</p></div>`).join('')}</div>${q ? '' : `<p class="soft sm">Chưa có tác dụng trong file game: ${TAR.filter(x => !x[1]).map(x => x[0]).join(', ')}.</p>`}`);
    if (!q && cur === 'p') B.push('<h2>Bậc và giá</h2>' + `${table(['Bậc', '>Shop', '>Cuộn ngẫu nhiên', '>Giá khi gắn sẵn', '>Giá mua rời'], [['Thường', 'khoảng 61%', '60%', '250', '500'], ['Lạ', '30%', '25%', '500', '1.000'], ['Hiếm', '8%', '12,5%', '800', '1.600'], ['Huyền thoại', '1%', '2,5%', '1.200', '2.400'], ['Cổ đại', 'không ra', 'không ra', '', 'chỉ có nhờ nâng cấp']])}
<p class="soft sm" style="margin-top:10px">Mỗi cường hóa không phải Huyền thoại hiện ra trong shop cộng 0,2 điểm phần trăm vào cơ hội Huyền thoại, cho tới khi nó ra. Màn 1-1 chỉ có bậc Thường.${TB().aug ? ` Bảng ghi giá gốc, cây nâng cấp của bạn đang giảm ${TB().aug}% giá cường hóa.` : ''}</p>`);
    return page('Cường hóa', 'Gắn vào ô trống trên vật phẩm. Món ghép từ càng nhiều nguyên liệu gốc thì càng nhiều ô.',
      `<div class="bar agf"><input data-in="aq" id="i-aq" type="search" placeholder="Tìm theo tướng, chiêu, quà hoặc tác dụng" value="${esc(S.aq)}" aria-label="Tìm cường hóa"></div><div class="bar agb">${btns(key, (q ? [['all', cnt('Tất cả', Object.values(C).reduce((a, b) => a + b))]] : []).concat(T.map(([k, t]) => [k, cnt(t, C[k])]), q ? [] : [['p', 'Bậc và giá']]))}</div>
<p class="soft sm"><span>Bốn số trong một dòng là bốn bậc: <span class="r1">Thường</span>, <span class="r2">Lạ</span>, <span class="r3">Hiếm</span>, <span class="r4">Huyền thoại</span>. Số 0 nghĩa là bậc đó chưa có tác dụng.</span></p>
${B.join('') || `<p>Không có cường hóa nào khớp "${esc(S.aq)}"${cur !== 'all' ? ' trong nhóm này' : ''}.</p>`}`)
  },

  run: () => {
    const T = S.rtb2, C = [['Clown', 'Phe Hề'], ['Frog', 'Phe Ếch'], ['Cosmic', 'Phe Vũ trụ']];
    return page('Màn chơi', 'Mỗi màn thường rút ngẫu nhiên một phòng. Bấm vào màn để xem từng phòng, bấm vào captain để xem chiêu và cách đánh.',
      `<div class="bar">${btns('rtb2', [['m', '16 màn'], ['c', D.captains.length + ' captain']])}${pmBtn()}</div>
${T === 'c' ? `<div class="cpg">${C.map(([t, n]) => `<section class="bx"><h2>${n}</h2>${D.captains.filter(c => cfac(c.u) === t).sort((a, b) => crds(a.u)[0].n - crds(b.u)[0].n).map(c => `<a class="cpr" href="#captain-${slug(unit[c.u].n)}">${ico(unit[c.u], 'cap')}<span><b>${esc(unit[c.u].n)}</b><small>Màn ${[...new Set(crds(c.u).map(x => x.n))].join(', ')}${c.mb ? ', boss nhỏ' : ''}${c.cc ? ', miễn khống chế' : ''}</small></span></a>`).join('')}</section>`).join('')}</div>`
      : [['Chặng 1', 0, 5], ['Chặng 2', 5, 10], ['Chặng 3 và hồi kết', 10, 15], ['Màn bí mật', 15, 16]].map(([t, a, z]) => {
        const N = D.rounds.slice(a, z).map((_, k) => a + k + 1), P = NPCR().filter(x => NPCD[x.s]?.r.some(n => N.includes(n)) && x.s !== 'automaton-bristleback');
        return `<section class="bx stg"><h2>${t}</h2><div class="rgr">${N.map(RCARD).join('')}</div>${P.length ? [['Cứu được', 1], ['Hậu trường', 0]].map(([l, g]) => { const L = P.filter(x => !!x.g === !!g); return L.length ? `<div class="rnp"><span>${l}</span>${npcs(L)}</div>` : '' }).join('') : ''}</section>`
      }).join('') + `<h2>${GI('eld')}Kẻ địch Eldritch</h2><p>Từ màn 2 trở đi, một số captain mạnh lên với một hiệu ứng. Hạ được sẽ rơi hòm: 55% vàng, 15% sách thuộc tính, 15% vàng kèm cường hóa, 15% vàng kèm mạng.</p>${table(['Hiệu ứng', 'Đối phó'], ELD)}<p class="soft sm" style="margin-top:10px">Máu Eldritch cộng thêm 500 và 400 mỗi màn.</p>`}`)
  },

  round: s => {
    const n = +s, x = D.rounds[n - 1]; if (!x) return V.none();
    const K = rkind(n), { hp, dm } = rdf(), B = K === 'b' || K === 'f', P = NPCR().filter(y => NPCD[y.s]?.r.includes(n)), vip = P.filter(y => y.g), gst = P.filter(y => !y.g && y.s !== 'automaton-bristleback'), shop = NPCD['automaton-bristleback'].r.includes(n);
    const nav = `<nav class="rnv" aria-label="Chuyển màn">${n > 1 ? `<a class="btn" href="#round-${n - 1}">‹ R${n - 1}</a>` : ''}${n < 16 ? `<a class="btn" href="#round-${n + 1}">R${n + 1} ›</a>` : ''}</nav>`, st = (l, v) => v ? `<div><dt>${l}</dt><dd>${v}</dd></div>` : '';
    const cnt = ([, a, z]) => a === z ? a : a ? `${a}–${z}` : `0–${z}`, room = e => { const b = ebos(e), L = e.u.filter(([u]) => capt(u)).sort((p, q) => unit[q[0]].hp - unit[p[0]].hp), T = e.u.filter(([u]) => !capt(u) && unit[u].hp < 1000), tip = L[0] && capt(L[0][0]).tip; const q = b && /transformed/.test(e.k); return `<div class="rom"><div class="rmh"><b>${esc(e.n)}</b>${e.t ? `<span>${FAC[e.t]}</span>` : ''}</div>${b ? `<a class="cpr" href="#boss-${b.s}${q ? '-2' : ''}">${ico(unit[b.u + (q ? '_transformed' : '')], 'cap')}<span><b>${esc(unit[b.u + (q ? '_transformed' : '')].n)}</b><small>Boss, xem chiêu và cách né</small></span></a>` : L.length ? L.map(w => { const y = unit[w[0]]; return `<a class="cpr" href="#captain-${slug(y.n)}">${ico(y, 'cap')}<span><b>${esc(y.n)}<em class="oqn">${cnt(w)} con</em></b><small>${num(Math.round(y.hp * hp))} máu, đánh ${[...new Set(y.dm)].map(v => num(Math.round(v * dm))).join('–')}</small></span></a>` }).join('') : `<div class="cpr">${encI(e)}<span><small>${SIDE[e.k] || 'Không có captain.'}</small></span></div>`}${T.length ? `<p class="oqt">${T.map(w => `<span><b>${esc(unit[w[0]].n)}</b> ${cnt(w)} con, ${num(Math.round(unit[w[0]].hp * hp))} máu</span>`).join('')}</p>` : ''}${!b && tip ? `<p class="sm oqh"><b>Cách đánh ${esc(unit[L[0][0]].n)}:</b> ${chip(tip, unit[L[0][0]].n)}</p>` : ''}</div>` };
    return `<div class="w"><p><a href="#run">Tất cả màn</a></p><section class="bx rhd"><div><span class="rno">R${n}</span>${RBG[K] ? `<span class="rbd k${K}">${RBG[K]}</span>` : ''}<h1>${esc(x.n)}</h1></div>${nav}</section>
${K === 'n' && n !== 13 ? DPK() : ''}
<section class="bx"><h2>Trong màn</h2><dl class="st rst2">${st('Thời gian', x.d > 999 ? 'Không giới hạn' : x.d + ' giây')}${st('Vàng gốc mỗi người', x.g && num(x.g))}${st('Thường nhận được', GEST[n - 1] && 'khoảng ' + num(GEST[n - 1]) + ' vàng')}${st('XP', x.x && num(x.x))}${st('Gà vàng trong thùng', x.ch && num(x.ch) + ' vàng')}${st('Hạng nhất', x.f && '+' + num(x.f) + ' vàng')}</dl>
<h3 class="gh">${x.e.length > 1 ? `Gặp một trong ${x.e.length} ${K === 's' ? 'trò chơi' : 'phòng'}` : 'Trận này'}</h3><div class="rms">${x.e.map(room).join('')}</div>${K === 'n' && n !== 13 ? '<p class="soft sm" style="margin-top:10px">Máu và sức đánh ở cấp khởi đầu của captain, đã nhân độ khó. Gặp lại ở màn sau thì chúng lên cấp, xem mức tăng ở trang captain. Số con tính tới hết giờ. Có hai số vì cùng một phòng có thể ra ở bản đồ hành lang hoặc bản đồ rộng, bản đồ rộng thường đông hơn.</p>' : ''}</section>
${vip.length ? OBJB(n) : ''}${FINP[n] ? `<div class="fg2 oqf">${FINP[n].map(([t, L]) => `<section class="bx"><h2>${t}</h2><ul>${L.map(y => `<li>${chip(y, '')}</li>`).join('')}</ul></section>`).join('')}</div>${n === 14 ? '<div class="bar"><a class="btn" href="#boss-cogliacci-the-puppet-king">Cách đánh pha 1</a><a class="btn" href="#boss-cogliacci-the-puppet-king-2">Cách đánh pha 2</a></div>' : n === 15 ? '<div class="bar"><a class="btn" href="#boss-cogliacci-the-puppet-king-2">Cách đánh pha 2</a></div>' : '<div class="bar"><a class="btn" href="#boss-aghanim-the-apex-mage">Cách đánh Aghanim</a><a class="btn" href="#npc-rubick">Rubick</a></div>'}` : ''}
${n < 14 ? `<section class="bx"><h2>Sau màn</h2><dl class="st rst2">${shop ? st('Shop', '<a href="#npc-automaton-bristleback">Automaton Bristleback</a>') + st('Bày đồ tới', num(x.s) + ' vàng') + st('Làm mới lần đầu', x.rr && RRC(x.rr) + ' vàng') : st('Thay cho shop', '<a href="#npc-crumpy">Crumpy</a>, chọn quà lưu niệm')}</dl>${vip.length ? `<h3 class="gh">Cứu được nếu xong mục tiêu phụ</h3>${npcs(vip)}` : ''}${gst.length ? `<h3 class="gh">Có thể gặp ở hậu trường</h3>${npcs(gst)}` : ''}</section>` : ''}
<div class="bar" style="justify-content:flex-end">${nav}</div></div>`
  },

  captain: s => {
    const c = D.captains.find(y => slug(unit[y.u].n) === s); if (!c) return V.none();
    const u = unit[c.u], { hp, dm } = rdf(), R = crds(c.u), f = v => num(Math.round(v)), st = (l, v, g) => `<div><dt>${l}</dt><dd>${v}</dd>${g ? `<small class="up">+${g} mỗi cấp</small>` : ''}</div>`;
    return `<div class="w"><p><button class="lnk2" data-act="rcap">Tất cả captain</button></p><section class="bx npd cph">${ico(u, 'l cap')}<div><p class="btg"><span>${c.mb ? 'Boss nhỏ' : 'Captain'}</span><span>${FAC[cfac(c.u)]}</span>${c.cc ? '<span class="ccx" title="Choáng và khống chế không có tác dụng">Miễn khống chế</span>' : ''}</p><h1>${esc(u.n)}</h1><p class="key">${esc(c.tip)}</p></div></section>
${DPK()}
<section class="bx"><h2>Chỉ số ở cấp ${c.lv}</h2><dl class="st rst2">${st('Máu', f(u.hp * hp), f(c.hg * hp))}${st('Sức đánh', [...new Set(u.dm)].map(v => f(v * dm)).join('–'), f(c.dg * dm))}${st('Tốc chạy', +u.ms || 'Đứng yên', c.mg)}${st('Giáp', +u.ar || 0)}${st('Kháng phép', (parseInt(u.mr) || 0) + '%')}</dl><p class="soft sm" style="margin-top:10px">Đã nhân độ khó đang chọn. Captain gặp ở màn sau có cấp cao hơn.</p></section>
<section class="bx"><h2>Chiêu</h2>${c.ab.length ? `<div class="cab">${c.ab.map(a => `<div><div class="hr">${ico(capA(a, u), 'abi cap')}<h3>${esc(a.n)}</h3>${a.cd ? `<span>${/^\d/.test(a.cd) ? ico('hourglass', 'xi') + a.cd + ' giây' : a.cd}</span>` : ''}</div>${a.t ? `<p class="sm">Sát thương <b class="d${a.t[0]}">${a.t.toLowerCase()}</b></p>` : ''}<p>${chip(a.d, a.n)}</p></div>`).join('')}</div>` : '<p>Không có chiêu, chỉ đánh thường.</p>'}${SUA ? `<div class="bar" style="margin:14px 0 0">${pmBtn()}<span class="soft sm">Đổi hình captain hoặc chiêu: chép ảnh, đưa chuột lên hình rồi bấm Ctrl+V.</span></div>` : ''}</section>
<section class="bx"><h2>Gặp ở đâu</h2><div class="rgr">${R.map(x => `<a class="rcd" href="#round-${x.n}"><span class="rno">R${x.n}</span><b>${esc(D.rounds[x.n - 1].n)}</b><small class="soft">${esc(x.e.n)}</small></a>`).join('')}</div></section></div>`
  },

  bosses: () => page('Boss', 'Màn 4 và màn 9 rút một trong ba boss người máy, đánh trong 120 giây. Từ Hề mặt nạ, boss xuống 50% máu thì hóa Eldritch. Bấm vào boss để xem chiêu, máu theo độ khó và cách đánh.',
    `${DPK()}${SUA ? `<div class="bar">${pmBtn()}</div>` : ''}
${[[1, 'Chặng 1, màn 4'], [2, 'Chặng 2, màn 9']].map(([n, t]) => `<h2 class="at">${t} <span class="soft sm">gặp một trong ba</span></h2><div class="bcs">${D.bosses.filter(b => b.st === n).map(BCARD).join('')}</div>`).join('')}
<h2 class="at">Hồi kết <span class="soft sm">Cogliacci ở mọi lượt, Aghanim khoảng 25% số lượt Điên rồ</span></h2><div class="bcs two2">${D.bosses.filter(b => b.st > 2).map(BCARD).join('')}</div>
${BCMP()}
<h2>Quy tắc chung khi đánh boss</h2><div class="col bco"><div><h3>Né trước, đánh sau</h3><p>Chiêu nào cũng có vệt báo. Sát thương đánh được khi đang di chuyển đáng giá hơn một combo phải đứng yên.</p></div><div><h3>Né ngang</h3><p>Sóng, giáo, roi và lao xe đều đi thẳng. Bước vuông góc nhanh hơn chạy lùi.</p></div><div><h3>Giữ khoảng cách với đồng đội</h3><p>Đứng cách nhau khoảng 500 để một cú nổ hay búa choáng không trúng hai người.</p></div><div><h3>Để dành</h3><p>Mỗi người giữ một chiêu cơ động và một chiêu cứu. Mạng mua thêm giá 500, mỗi bậc khó tăng 100, tối đa 800 vàng.</p></div></div>
<h2>${GI('eld')}Hiệu ứng Eldritch của boss</h2><p class="soft"><span>Từ Hề mặt nạ, boss người máy nhận một hiệu ứng khi còn 50% máu. Mỗi con chỉ rút trong nhóm riêng, xem ở bảng so sánh hoặc trang của nó.</span></p><div class="g bge">${Object.values(BEL).map(m => `<div><div class="hr">${ico(m, 'abi mod')}<div><h3 class="gh" style="margin:0">${m.n}</h3></div></div><p class="sm">${chip(m.d, m.n)}</p></div>`).join('')}</div>
<details class="bdo"><summary><h2>Tài liệu và video</h2><span class="soft sm">${DOCS.reduce((n, x) => n + x[1].length, 0)} đường dẫn</span></summary><p class="soft"><span>Phần cách đánh ở đây tổng hợp từ file game và các trang dưới. Hầu hết là tiếng Anh. Phần mô tả video ghi theo tiêu đề.</span></p><div class="g" style="--c:300px">${DOCS.map(([t, L]) => `<div><h3 class="gh" style="margin-top:0">${t}</h3><ul class="dc">${L.map(([n, h, d]) => `<li><a href="${h}" target="_blank" rel="noopener">${esc(n)}</a><span>${esc(d)}</span></li>`).join('')}</ul></div>`).join('')}</div></details>`),
  boss: s => {
    const p2 = /-2$/.test(s); if (p2) s = s.slice(0, -2);
    const b = D.bosses.find(x => x.s === s); if (!b || p2 && !b.p2) return V.none();
    const u = unit[b.u + (p2 ? '_transformed' : '')], C = bcalc(b, p2 ? Math.max(4, S.bl) : S.bl), { agh, cog, d, iv, hp, hp2, f } = C, min = p2 ? 4 : C.min;
    // máu dưới 50% (hoặc pha 2): giáp, kháng phép và cấp chiêu tính theo độ khó trên một bậc
    const hf = !p2 && S.bhf && (agh || cog && d < 4), up = p2 || hf, { ar, mr, ph } = up ? bcalc(b, d + 1) : C, AB = bsort(p2 ? b.p2 : b.ab), FG = FIGHT[b.s + (p2 ? '-2' : '')];
    const lv = L => L.length === 1 ? `<b>${f4(L[0])}</b>` : `<b class="now">${f4(L[Math.min(d - 1 + !!up, L.length - 1)])}</b>`;
    const oth = D.bosses.filter(x => x.st === b.st && x !== b), gd = GUIDE[b.s], ach = D.achievements.filter(a => cog ? /Cogliacci/.test(a[1]) : agh ? /aghanim/.test(a[0]) : 0), R = D.rounds.find(x => x.e.some(e => unit[b.u] && e.u.some(q => q[0] === b.u)));
    return `<div class="w"><p><a href="#bosses">Tất cả boss</a></p>
<section class="bx bz"><div class="bpc">${BSW(b, u)}${b.p2 ? `<nav class="bph" aria-label="Pha của boss">${[['', 'Pha 1', ''], ['-2', 'Pha 2', '_transformed']].map(([h, n, k]) => `<a href="#boss-${b.s}${h}"${!!h === p2 ? ' aria-current="page"' : ''}>${ico(unit[b.u + k], 'cap')}<span>${n}</span></a>`).join('')}</nav>` : ''}</div><div class="bzr">
<p class="btg"><span class="t1">${{ 1: 'Boss chặng', 2: 'Boss chặng', 3: 'Boss cuối', 4: 'Boss ẩn' }[b.st]}</span><span>${{ 1: 'Chặng 1 (màn 4)', 2: 'Chặng 2 (màn 9)', 3: p2 ? 'Encore (màn 15), từ độ khó 4' : 'Hồi kết (màn 14)', 4: 'Điên rồ, khoảng 25% số lượt' }[b.st]}</span></p>
<h1>${esc(u.n)}${b.sub && !p2 ? ' · ' + esc(b.sub) : ''}</h1>
<div class="df"><div class="dfl dfh" data-live><span>Độ khó <b>${d > 5 ? 'Điên rồ (Insanity) ' + iv : DIF[d - 1]}</b></span>${!p2 && (agh || cog && d < 4) ? `<span class="bhf" role="group" aria-label="Mức máu của boss">${[[0, 'Đầu trận'], [1, 'Dưới 50% máu, mạnh hơn']].map(([v, n]) => `<button data-act="bhf" data-v="${v}" aria-pressed="${!!v === !!hf}">${n}</button>`).join('')}</span>` : ''}</div><p class="soft sm hfnt" data-live>${!p2 && (agh || cog && d < 4) ? (hf ? `Đang xem số lúc boss còn dưới 50% máu: boss mạnh lên, có chỉ số của độ khó ${d + 1}.` : 'Đang xem số lúc đầu trận. Còn dưới 50% máu thì boss mạnh lên một bậc, bấm nút bên cạnh để xem.') : ''}</p>
<div class="dfr"><div class="dfm"><div class="tk"><div data-live class="tkv" style="--p:${(Math.min(d, 10) - 1) / 9}"><i></i>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<s style="--x:${x / 9}"${x < d ? ' class="on"' : ''}></s>`).join('')}<span class="tb2">${ico(u, 'cap')}</span></div><input type="range" data-in="bl" data-soft id="i-blr" min="1" max="10" step="1" value="${Math.min(d, 10)}" aria-label="Độ khó"></div>
<div class="bgs" data-live>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => `<button class="bg1${x > 5 ? ' ins' : ''}" data-act="bl" data-v="${x}" aria-pressed="${x === d}"${x < min ? ' disabled' : ''} aria-label="Độ khó ${x}"><span>${x}</span></button>`).join('')}</div></div>
<div class="dfi" data-live><button data-act="bl" data-v="${d - 1}"${d <= min ? ' disabled' : ''} aria-label="Giảm độ khó">−</button><label class="bg1 ins${d > 10 ? ' sel' : ''}"><input data-in="bl" id="i-bl" type="text" inputmode="numeric" maxlength="3" placeholder="∞" value="${d > 10 ? d : ''}" aria-label="Nhập độ khó từ ${min} đến 100"></label><button data-act="bl" data-v="${d + 1}"${d >= 100 ? ' disabled' : ''} aria-label="Tăng độ khó">+</button></div></div></div>
<dl class="bs" data-live><div><dt>Máu${b.u.includes('life_stealer') ? ' mỗi con' : cog && d > 3 ? (p2 ? ' pha 2' : ' pha 1') : ''}</dt><dd>${f(up ? hp2 : hp)}</dd>${hp2 && !up ? `<small>${cog && d > 3 ? 'pha 2: ' : 'dưới 50% máu: '}${f(hp2)}</small>` : ''}</div><div><dt>Giáp</dt><dd>${ar} <em>(${Math.round(ph)}%)</em></dd></div><div><dt>Kháng phép</dt><dd>${mr}%</dd></div><div><dt>Sức đánh gốc</dt><dd>${+u.dm[1] ? num(u.dm[0]) + '–' + num(u.dm[1]) : 'Bằng chiêu'}</dd></div><div><dt>Tốc chạy</dt><dd>${u.ms === '0' ? 'Đứng yên' : u.ms}</dd></div></dl>
<div class="bz2"><div><h2>Chiêu thức</h2><div class="abs" role="group" aria-label="Chiêu của boss">${AB.map(a => `<button data-act="goab" data-v="${a.k}" data-ab="${a.k}"${mus(a) ? ' class="mstb"' : ''} aria-label="${esc(a.n)}${mus(a) ? ', phải né' : ''}">${ico(a, 'cap')}</button>`).join('')}</div></div>
${b.el ? `<div><h2>${GI('eld')}Eldritch có thể nhận</h2><div class="mds">${[...b.el].map(k => `<span class="md" data-bm="${BEL[k].k}" tabindex="0">${ico(BEL[k], 'md1 mod')}${BEL[k].n}</span>`).join('')}</div></div>` : p2 ? '<p class="soft sm">Pha 2 chỉ có từ độ khó 4. Ông ta mạnh lên một bậc: máu, giáp, kháng phép và cấp chiêu ở trang này đã tính theo bậc đó.</p>' : cog ? `<p class="soft sm">Độ khó 1 đến 3: còn dưới 50% máu thì mạnh lên một bậc. Từ độ khó 4, máu chia hai pha, <a href="#boss-${b.s}-2">pha 2 là Encore</a>.</p>` : '<p class="soft sm">Còn dưới 50% máu thì mạnh lên một bậc độ khó.</p>'}</div>
<p class="bdr"><a class="lnk" href="#mechanics">Máu và sát thương theo độ khó</a>${(k => { const c = BD[k] || 0; return `<span class="bdl" data-live><button class="btn" data-act="bdm" data-v="${k}|${d}" aria-pressed="${c >= d}"${mode ? '' : ' disabled'}>${c >= d ? 'Đã hạ ở ' + lvn(c) : 'Đánh dấu đã hạ ở ' + lvn(d)}</button>${c && c < d ? ` <span class="soft sm">Trước đó: ${lvn(c)}</span>` : ''}</span>` })(b.s + (p2 ? '-2' : ''))}</p></div></section>
${FG ? FGT(FG, d, u, `<section class="bx"><h3>Đồ nên mang</h3><ul class="gi">${gd.i.map(([k, w]) => `<li>${il(k)}<span>${esc(w)}</span></li>`).join('')}</ul><p class="soft sm">Chọn theo tác dụng của món, không phải theo tỉ lệ thắng.</p></section>`, cog ? KNUM(b, p2, d, up) : agh ? ANUM(b, d) : MNUM(b, d)) : `<h2>Cách đánh</h2><p class="key">${esc(gd.o)}</p><div class="gd"><section class="bx"><h3>Trong trận</h3><ol>${gd.t.map(x => `<li>${chip(f4(x), u.n)}</li>`).join('')}</ol></section><div><section class="bx no"><h3>Lỗi hay gặp</h3><ul>${gd.e.map(x => `<li>${chip(f4(x), u.n)}</li>`).join('')}</ul></section><section class="bx"><h3>Đồ nên mang</h3><ul class="gi">${gd.i.map(([k, w]) => `<li>${il(k)}<span>${esc(w)}</span></li>`).join('')}</ul><p class="soft sm">Chọn theo tác dụng của món, không phải theo tỉ lệ thắng.</p></section></div></div>${cog || agh ? '' : MNUM(b, d)}`}
${BHB(b)}
<h2>Chiêu của boss</h2><p class="soft"><span>Chiêu viền đỏ là chiêu nguy hiểm nhất, xếp trước. Số vàng thay đổi theo độ khó, trang chỉ hiện số của mức bạn đang chọn ở đầu trang. Số lấy từ file game 23/12, bản vá sau đó có thể đã đổi.${agh ? ' Sát thương trong file chỉ ghi tới độ khó 6, lên cao hơn thì đau hơn, xem bảng Số cần nhớ.' : ''}</span></p>
<div data-live>${AB.map(a => bCard(a, lv, FG?.sg?.[a.k.slice(14)])).join('')}</div>${FG ? FGW(FG) : ''}
${b.xt ? `<p class="soft sm">${esc(b.xt)}</p>` : ''}<div data-live>${b.mo ? MIM(b, d) : ''}</div>
${cog ? `<h2>Né từng chiêu</h2><div class="king">${KING.replace(/Black King Bar|Blink Dagger/g, chipOf)}</div>` : agh ? `<h2>Cách gặp</h2><section class="bx fgt"><p>Rubick chỉ xuất hiện ở khoảng 25% số lượt Điên rồ. Không thấy ông ở hậu trường sau màn 1 thì lượt đó không gặp được Aghanim.</p><ol class="agw"><li>Chơi từ độ khó 6 trở lên. Sau màn 1, tìm <a href="#npc-rubick">Rubick</a>.</li><li>Mua ${(x => `<a class="ch" href="#item-${slug(x.n)}">${ico(x, 'xs ' + ik(x))}${esc(x.n)}</a>`)(itBy('tome-of-aghanim'))} giá 500 vàng và giữ nguyên, đừng dùng. Đưa Aghanim's Scepter cũng được, Scroll of Aghanim thì không.</li><li>Sau màn 13 Rubick quay lại, đưa Tome cho ông.</li><li>Mọi người còn sống cùng đứng lên các tấm đạp khoảng 6 giây để mở cổng.</li></ol><p class="soft sm">Vào cổng này là bỏ qua cả hai pha của Cogliacci. Hạ Aghanim là thắng lượt.</p></section>` : ''}
<h2>Gặp ở đâu</h2><p>${R ? `<a href="#round-${D.rounds.indexOf(R) + 1}">${esc(R.n)}</a>${R.g ? `: ${num(R.g)} vàng, ${num(R.x)} XP, shop bày đồ tới ${num(R.s)} vàng` : ''}.` : cog ? '<a href="#round-14">Hồi kết chung cuộc</a> và <a href="#round-15">Encore</a>.' : '<a href="#round-16">Màn bí mật</a>, khoảng 25% số lượt Điên rồ.'}</p>
${oth.length ? `<p class="soft">Cùng màn này còn có thể gặp:</p><div class="hg">${oth.map(BTILE).join('')}</div>` : ''}
${ach.length ? `<h2>Thành tựu liên quan</h2><ul>${ach.map(a => `<li>${esc(a[1])}${a[2] ? ` <span class="soft">(${esc(a[2])})</span>` : ''}</li>`).join('')}</ul>` : ''}${BNAV(b.s + (p2 ? '-2' : ''))}</div>`
  },

  backstage: () => page('Ai ở hậu trường, bán gì', 'Cứu một nhân vật bị giam ở mục tiêu phụ thì chính người đó tới thưởng cho bạn.',
    `${SUA ? `<div class="bar">${pmBtn()}</div>` : ''}${npcs()}<h2>Luôn có hoặc ghé theo lịch</h2>${table(['Tên', 'Khi nào', 'Làm gì'], NPC.map(npl))}<h2>Tới khi bạn cứu họ</h2>${table(['Tên', 'Chọn một trong'], NPC2.map(npl))}<p class="soft sm" style="margin-top:10px">Chọn lấy vàng thì được 250 ở màn 2 và 3, 500 ở màn 6 đến 8, 750 ở màn 11 đến 13. Trong Asmodeal, Shifty, Smitty và Ditto, mỗi lượt chỉ gặp đúng hai người.</p>`),

  npc: s => {
    const x = NPCR().find(y => y.s === s), d = NPCD[s]; if (!x || !d) return V.none();
    const it = (d.g || []).map(n => itBy(slug(n))).filter(Boolean), up = y => y[1][0] === '−' || y[0] === 'Hồi chiêu lâu hơn' || y[0] === 'Sát thương nhận vào' ? 'dn' : 'up', bo = d.b && D.bosses.find(b => b.s === d.b);
    return `<div class="w"><p><a href="#backstage">Tất cả NPC</a></p>
<section class="bx npd"><div class="npt">${ico(x, 'l npi')}<div><p class="btg"><span class="${x.g ? 'gd1' : ''}">${x.g ? 'Khách được cứu' : 'Khách hậu trường'}</span><span>${esc(d.w || 'Sau khi xong mục tiêu phụ (màn 2, 3, 6 đến 8, 11 đến 13)')}</span></p><h1>${esc(x.n)}</h1><p>${chip(d.d, x.n)}</p></div></div>
<h2>${x.g ? 'Màn có mục tiêu phụ' : 'Xuất hiện sau màn'}</h2><div class="rds">${d.r.map(n => `<button data-act="gor" data-v="${n - 1}"><b>${n}</b>${esc(D.rounds[n - 1].n)}</button>`).join('')}</div></section>
<section class="bx npd"><h2>${d.o.length > 1 && s !== 'automaton-bristleback' ? 'Các lựa chọn' : 'Làm được gì'}</h2>${table(['Lựa chọn', 'Tác dụng'], d.o.map(([a, b]) => [`<b class="sun">${esc(a)}</b>`, chip(b, x.n)]))}</section>
${d.u ? `<section class="bx npd"><h2>Cường hóa riêng của ${esc(x.n)} <span class="soft">${d.u.length}</span></h2><div class="npu">${d.u.map(([n, ...L]) => `<div><b>${esc(n)}</b><ul class="kv nu">${L.map(y => `<li>${esc(y[0])}: <b class="${up(y)}">${esc(y[1])}</b></li>`).join('')}</ul></div>`).join('')}</div></section>` : ''}
${it.length ? `<section class="bx npd"><h2>Đồ nhận được <span class="soft">${it.length}</span></h2><div class="tg">${it.map(i => `<a class="tl" href="#item-${slug(i.n)}">${ico(i, ik(i))}<b>${esc(i.n)}</b></a>`).join('')}</div></section>` : ''}
${bo ? `<section class="bx npd"><h2>Boss sau cánh cổng</h2><div class="hg">${BTILE(bo)}</div></section>` : ''}
<section class="bx npd"><h2>${x.g ? 'Khách được cứu khác' : 'Khách hậu trường khác'}</h2>${npcs(NPCR().filter(y => y.g === x.g && y !== x))}</section>${SUA ? `<div class="bar">${picBtn(x)}</div>` : ''}</div>`
  },

  patch: v => {
    if (!PIX) { pget('index'); return page('Patch', 'Đang tải danh sách bản vá…', '') }
    v = v ? v.replace(/^(\d+)-/, '$1.') : PIX[0][0]; const tab = v === 'midway' || v === 'news' ? v : 'dota';
    const top = `<div class="bar ptt">${[['patch', 'dota', `Dota 2, ${PIX.length} bản`], ['patch-news', 'news', 'Tin cập nhật'], ['patch-midway', 'midway', 'Midway of Madness']].map(([h, k, t]) => `<a class="btn${tab === k ? ' on' : ''}" href="#${h}"${tab === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
    if (tab === 'midway') return page('Patch', 'Thay đổi riêng của chế độ Midway of Madness.', top + PMID());
    if (tab === 'news') return page('Patch', 'Tóm tắt các bài cập nhật và sửa lỗi của Dota 2.', top + PNEWS());
    const i = PIX.findIndex(x => x[0] === v); if (i < 0) return V.none(); const X = PIX[i], maj = v.replace(/[a-z]$/, ''), P = pget(X[6] ? v : maj)?.[v];
    const nav = `<div class="bar pvb"><a class="btn${PIX[i + 1] ? '' : ' dis'}" ${PIX[i + 1] ? `href="#patch-${pvh(PIX[i + 1][0])}"` : 'aria-disabled="true"'}>‹ ${PIX[i + 1]?.[0] || 'Hết'}</a><select data-pv id="s-pv" aria-label="Chọn bản vá">${PIX.map(x => `<option value="${x[0]}"${x[0] === v ? ' selected' : ''}>${x[0]} · ${x[1]}</option>`).join('')}</select><a class="btn${i ? '' : ' dis'}" ${i ? `href="#patch-${pvh(PIX[i - 1][0])}"` : 'aria-disabled="true"'}>${i ? PIX[i - 1][0] : 'Mới nhất'} ›</a><a class="btn" href="https://www.dota2.com/patches/${v}?l=vietnamese">Bản gốc trên dota2.com</a></div>`;
    return `<div class="w ptw">${top.replace('<div class="bar ptt">', '<div class="bar ptt"><h1>Patch</h1>')}
<section class="bx pth"><div><h2>${v}</h2><p>${X[1]}</p></div><dl><div><dt>Tướng</dt><dd>${X[4]}</dd></div><div><dt>Vật phẩm</dt><dd>${X[5]}</dd></div><div><dt>Thay đổi</dt><dd>${num(X[2] + X[3])}</dd></div></dl>${nav}</section>
${P ? PBODY(v, P, X) : P === undefined && !PDT[X[6] ? v : maj]?.err ? '<p class="soft">Đang tải nội dung bản vá…</p>' : '<p>Chưa tải được bản vá này. Hãy thử tải lại trang.</p>'}</div>`
  },
  mechanics: () => {
    const d = Math.max(1, Math.min(100, +S.bl || 1)), iv = Math.max(0, d - 5), lo = Math.min(d, 5) - 1, k = Math.min(d, 6) - 1;
    const b = [50, 125, 200][S.rr], rr = [0, 1, 2, 3, 4, 5, 6].map(n => RRC(b + 15 * n + 5 * n * n));
    const life = Math.min(800, 500 + 100 * (d - 1)), keepG = Math.max(75, 100 - 5 * (d - 1)), bon = Math.min(100, 10 * (d - 1)), pls = x => x ? `+${x}%` : 'Mức gốc';
    const card = (i, t, v, p) => `<div class="mkc"><h3>${i.startsWith('<') ? i : ico(i, 'mki')}${t}</h3><b>${v}</b><p>${p}</p></div>`;
    const bar = (L, l) => `<figure class="mkb"><div role="img" aria-label="${l}: ${L.map(x => x[0] + ' ' + x[1] + '%').join(', ')}">${L.map(([, v], i) => `<i class="mv${i}" style="flex:${v}">${v > 9 ? v + '%' : ''}</i>`).join('')}</div><figcaption>${L.map(([t, v], i) => `<span><i class="mv${i}"></i>${t} <b>${v}%</b></span>`).join('')}</figcaption></figure>`;
    const TR = [[DIF[0], '×1', '×1', LPT(500), '100%', 'Hồi chiêu và giếng làm mới sau mỗi màn; ít quái hơn 10% ở ba màn đầu'], [DIF[1], '+9%', '+6%', LPT(600), '95%', 'Không còn làm mới hồi chiêu; giếng không hồi đầy'], [DIF[2], '+18%', '+12%', LPT(700), '90%', 'Bắt đầu có cường hóa và quà lưu niệm Eldritch'], [DIF[3], '+27%', '+18%', LPT(800), '85%', 'Boss hóa Eldritch ở 50% máu; Cogliacci có Encore'], [DIF[4], '+36%', '+24%', LPT(800), '80%', 'Eldritch ra gấp đôi, hiệu ứng khó hơn. Mức tính Baby Roshan'], [DIF[5], '+3% mỗi cấp', '+2% mỗi cấp', LPT(800), '75%', 'Vô tận; nhóm chơi theo cấp thấp nhất']];
    // bánh răng (kiểm bằng 3 bảng kết quả đủ 13 màn, 30/12/2026): mỗi mục tiêu phụ +3, làm tròn gần nhất; chữ trong game ghi +10% mỗi độ khó, tối đa 100%, và +5% mỗi bạn cùng nhóm
    const res = d < 4 ? Math.min(1, +S.gcr) : +S.gcr, won1 = res === (d < 4 ? 1 : 2), st = +S.gcs, ob = +S.gco, base = st + 3 * ob + 16 * res, pct = bon + 5 * S.gcp, fst = won1 && +S.gcf ? 100 : 0, sum = Math.round(base * (100 + pct) / 100) + fst;
    return page('Cơ chế', 'Đọc thẳng từ file game bản 23/12/2026. Chọn độ khó, các số bên dưới đổi theo.',
      `<nav class="mkn" aria-label="Mục trong trang">${[['kho', 'Độ khó'], ['shop', 'Shop'], ['vang', 'Vàng, XP, sao'], ['rang', 'Bánh răng'], ['phu', 'Mục tiêu phụ'], ['song', 'Sống và chết'], ['tu', 'Từ điển']].map(([k, t]) => `<button data-act="mjp" data-v="mk-${k}">${t}</button>`).join('')}</nav>
${DPK()}
<section class="mk4 mk5" aria-label="Số ở độ khó đang chọn">${card('skeleton', 'Máu quái', pls(9 * lo + 3 * iv), 'So với Hề xiếc')}${card('crossed-swords', 'Sát thương quái', pls(6 * lo + 2 * iv), 'So với Hề xiếc')}${card(GI('life'), 'Giá mạng', LPT(life), 'Vàng, mua ở shop')}${card('coins', 'Vàng, XP dư giữ lại', keepG + '%', 'Chuyển sang màn sau')}${card(GI('coin'), 'Thưởng bánh răng', bon ? '+' + bon + '%' : 'Không có', 'Tối đa 100% từ độ khó 11')}</section>
<h2 id="mk-kho">Độ khó</h2>${table(['Mức', '>Máu quái', '>Sát thương', '>' + GI('life') + 'Giá mạng', '>Vàng dư giữ lại', 'Điều thay đổi'], TR, 'stack mkt').replace(/<tr>/g, (n => m => n++ === k + 1 ? '<tr class="cur" aria-current="true">' : m)(0))}
${TBN()}
<h2 id="mk-shop">Làm mới shop tốn bao nhiêu?</h2><div class="bar">${btns('rr', [[0, 'Chặng 1'], [1, 'Chặng 2'], [2, 'Chặng 3']])}</div><ol class="mkr">${rr.map((x, i) => `<li><small>Lần ${i + 1}</small><b>${x}</b><small>tổng ${num(rr.slice(0, i + 1).reduce((a, y) => a + y))}</small></li>`).join('')}</ol><p class="soft sm" style="margin-top:10px">${TB().rr ? 'Đã trừ 5% theo cây nâng cấp của bạn, làm tròn xuống như trong game. ' : ''}Tổng là số vàng đã tốn nếu làm mới liên tiếp tới lần đó. Giá gốc lần đầu là 50, 125 và 200 vàng cho ba chặng.</p>
<h2>Shop chọn đồ thế nào</h2><div class="mk4">${card('upgrade', 'Cầm nguyên liệu', '×12', 'Món dùng nguyên liệu bạn đang cầm dễ ra gấp 12 lần. Với cổ vật là khoảng 9 lần, vì gốc chỉ bằng một phần mười đồ thường.')}${card('cancel', 'Bỏ qua không mua', '1/20', 'Món đủ tiền mà không mua chỉ còn 1/20 cơ hội ở các lần làm mới sau. Món chưa đủ tiền cũng hiếm đi.')}${card('gear-hammer', 'Ghép đồ thường', 'Lúc nào cũng được', 'Đủ nguyên liệu thì công thức nằm sẵn ở thanh dưới. Ngoại lệ: Cổ vật, Dagon, Necronomicon.')}${card('hourglass', 'Ưu đãi ngắn hạn', '−20%', 'Luôn giảm giá, nhưng không ghim lại được cho màn sau.')}</div>
<h3 class="mkh">Ưu đãi ngắn hạn ra gì</h3>${bar([['Vật phẩm', 62], ["Aghanim's Shard", 15], ['Quà lưu niệm', 13], ['Nâng cấp cường hóa', 5], ['Thanh tẩy cường hóa', 5]], 'Tỉ lệ ưu đãi ngắn hạn')}
<h2 id="mk-vang">Vàng, XP và sao</h2><div class="mk3"><section class="bx"><h3 class="mkh">Vàng mỗi màn đến từ đâu</h3>${bar([['Qua màn', 50], ['Giết quái', 25], ['Sao', 25]], 'Nguồn vàng mỗi màn')}<p class="sm">Vàng chưa lấy chuyển sang màn sau, ở độ khó đang chọn giữ được <b>${keepG}%</b>. Lấy hết phần của quái rồi thì mỗi con giết thêm còn cho 50% vàng.</p></section>
<section class="bx"><h3 class="mkh">Bao nhiêu điểm thì được sao</h3><div class="mks" role="img" aria-label="Một sao ở 30% điểm, hai sao ở 60%, ba sao ở 90%">${[[30, '★'], [60, '★★'], [90, '★★★']].map(([p, t]) => `<span style="left:${p}%"><b>${t}</b><small>${p}%</small></span>`).join('')}</div><p class="sm">Không ai chết trong màn thì cộng thêm <b>10%</b> điểm. Mỗi sao là một bánh răng.</p></section>
<section class="bx"><h3 class="mkh">XP chỉ đến từ giết quái</h3>${bar([['Giết tới đây là nhận đủ XP', 80], ['Giết thêm, mỗi con còn 30% XP', 20]], 'Phần quái cần giết để đủ XP')}<p class="sm">XP chưa lấy cũng chuyển sang màn sau, giữ được <b>${keepG}%</b> như vàng.</p></section></div>
<h2 id="mk-rang">${GI('coin')}Tính bánh răng một lượt chơi</h2><section class="bx mkg"><div>
<div><b>Kết quả</b><p class="bar">${btns('gcr', d < 4 ? [[0, 'Chưa hạ Cogliacci'], [1, 'Hạ Cogliacci']] : [[0, 'Chưa hạ Cogliacci'], [1, 'Hạ pha 1'], [2, 'Hạ cả Encore']]).replace(/aria-pressed="\w+"/g, (n => () => `aria-pressed="${n++ === res}"`)(0))}</p></div>
<div><b>Tổng số sao cả lượt</b><p class="bar"><select data-in="gcs" id="i-gcs" aria-label="Tổng số sao cả lượt">${Array.from({ length: 34 }, (_, n) => `<option value="${n}"${st === n ? ' selected' : ''}>${n} sao</option>`).join('')}</select>${btns('gcs', [[22, 'Mỗi màn 2 sao'], [33, 'Đủ 3 sao']])}</p></div>
<div><b>Mục tiêu phụ làm được</b><p class="bar">${btns('gco', [[0, 'Không'], [1, '1'], [2, '2'], [3, 'Đủ 3']])}</p></div>
<div><b>Bạn bè cùng nhóm</b><p class="bar">${btns('gcp', [[0, 'Chơi một mình'], [1, '1'], [2, '2'], [3, '3']])}</p></div>
<div><b>Lần đầu thắng độ khó này</b><p class="bar">${btns('gcf', [[0, 'Không'], [1, 'Có']])}</p></div></div>
<div class="mkq"><p>${GI('coin')}<b>${num(sum)}</b> bánh răng</p><ul><li><span>${st} sao qua 11 màn</span><b>${st}</b></li><li><span>${ob ? ob + ' mục tiêu phụ, mỗi cái 3' : 'Mục tiêu phụ'}</span><b>${3 * ob}</b></li><li><span>Cogliacci${d > 3 ? ', mỗi pha 16' : ''}</span><b>${16 * res}</b></li><li><span>Thưởng độ khó${S.gcp > 0 ? ' và nhóm' : ''}</span><b>+${pct}%</b></li><li><span>Lần đầu thắng</span><b>${fst || (+S.gcf && !won1 ? 'Chưa thắng' : 0)}</b></li></ul></div></section>
<p class="soft sm"><span>Sao và mục tiêu phụ xem ở bảng kết quả cuối trận, nhớ cuộn xuống hết màn 13. Có 9 màn thường và 2 màn boss người máy được chấm sao. Các khoản thưởng phần trăm cộng với nhau, còn 100 bánh răng của lần đầu thắng thì cộng sau cùng. Đã thử với ba trận thắng có đủ bảng kết quả (104, 107 và 206 bánh răng), cả ba đều ra đúng. Game không ghi khoản mục tiêu phụ, con số 3 rút ra từ ba trận này. Hạ Aghanim có thưởng riêng nhưng file game không ghi số.</span></p>
<h2 id="mk-phu">Mục tiêu phụ</h2><p><span>Mỗi chặng có đúng một mục tiêu phụ: ở màn 2 hoặc 3, một trong các màn 6 đến 8, và một trong các màn 11 đến 13. Nó hiện ra sau khoảng 15 giây. Làm xong thì cứu được một trong bảy NPC, gặp ở hậu trường ngay sau màn, và thêm 3 bánh răng khi thắng lượt.</span></p><div class="oqs oqm">${OBJV.map(([i, t, h, x, l]) => `<div>${ico(i, 'mki')}<span><b>${t}</b><small>${h}</small><small>${x}</small>${l ? '' : '<small><i>Không ra ở bản đồ hành lang.</i></small>'}</span></div>`).join('')}</div><p class="soft sm" style="margin-top:10px"><span>Loại mục tiêu, máu và tốc độ lấy từ file game. Không nguồn nào ghi phải đứng bao nhiêu giây, nên cứ nhìn thanh tiến độ trong game. NPC cứu được: ${npcs(NPCR().filter(y => y.g))}</span></p>
<h2 id="mk-song">Sống và chết</h2><div class="mk4">${card('prayer', 'Hồi sinh', '6 giây', `Sau đó bất khả xâm phạm 4 giây. Bắt đầu với 2 mạng, giữ tối đa 3. Nâng hết nhánh <a href="#tree">Tài nguyên</a> ở cây nâng cấp thì bắt đầu với 4 và giữ được 4.`)}${card(GI('life0'), 'Hết mạng', '−30% máu', 'Mỗi lần chết trừ thêm 30% máu tối đa, dừng ở 90%, tới khi mua mạng.')}${card('shield', 'Tướng cận chiến', `Chặn 10 + ${d + 1} × cấp`, `Sát thương đòn đánh được chặn. Ví dụ cấp 15 ở độ khó đang chọn chặn ${10 + 15 * (d + 1)}.`)}${card('horned-skull', 'Roshan', '×8 sau 60 giây', 'Tăng tốc đều, nhanh gấp đôi sau 15 giây, gấp bốn sau 30, gấp tám và bay sau 60.')}</div>
<h2 id="mk-tu">Từ điển từ khó</h2><dl class="mkd">${GLOS.map(([t, d, h, l]) => `<div><dt>${t}</dt><dd>${d}${h ? ` <a href="#${h}">${l}</a>` : ''}</dd></div>`).join('')}</dl>`)
  },

  build: () => {
    const b = S.b, A = bA(b), P = apool(b), h = hero[b.h], so = D.souvenirs.filter(x => x.h.includes(b.h)).sort((a, c) => (a.h.length === 1 ? 0 : 1) - (c.h.length === 1 ? 0 : 1) || c.m.includes(b.h) - a.m.includes(b.h) || a.n.localeCompare(c.n));
    const { its, sum, BE } = BST(b), lf = {}; its.forEach(i => leaf(i.k, lf));
    const on = S.bk && A[S.bk[0]]?.[S.bk[1]] != null ? S.bk : null, tot = A.flat().length, got = A.flat().filter(Boolean), apr = got.reduce((t, x) => t + APR[x[3] - 1], 0), RBH = RB[b.h] || [];
    const rec = lf['#'] || []; delete lf['#'];
    const bq = fold(S.bq || ''), bhit = i => !bq || fold(i.n + ' ' + i.d + ' ' + i.s.join(' ')).includes(bq);
    const bcell = i => { const n = b.i.indexOf(i.k), u = canUse(b.h, i.k); return `<button class="${u && bhit(i) ? '' : 'off'}" data-act="slot" data-v="${i.k}" aria-pressed="${n >= 0}"${u ? '' : ' aria-disabled="true"'} aria-label="${esc(i.n)}${u ? '' : ', tướng này không gặp'}">${ico(i, ik(i))}${n >= 0 ? `<i>${n + 1}</i>` : ''}</button>` };
    const bgrp = ([g, t]) => `<section class="sg g-${g}"><h3>${t}</h3><div>${D.items.filter(i => i.g === g).sort((a, c) => g === 'an' || g === 'mi' ? c.w - a.w : a.o - c.o).map(bcell).join('')}</div></section>`;
    return page('Xếp build', 'Chọn tướng, bấm món để lắp vào 6 ô. Món mờ và quà lưu niệm không hiện là thứ tướng đó không gặp được.',
      `<div class="bar">${hselB()}<a class="btn" href="#hero-${slug(h.n)}">Trang tướng</a><button data-act="clearb">Xóa hết</button><button class="btn go" data-act="saveb"${mode && b.i.length + b.s.length ? '' : ' disabled'}>Lưu build</button></div>
<div class="bar bshr"><button class="btn" data-act="bcode"${b.i.length + b.s.length ? '' : ' disabled'}>Chép mã build</button><button data-act="copyb">Chép ra chữ</button><input id="i-bc" type="text" data-bc autocomplete="off" spellcheck="false" aria-label="Dán mã build" placeholder="Dán mã build của bạn bè"></div>
<p class="tms" role="status"${S.bm ? '' : ' hidden'}>${esc(S.bm || '')}</p>
${RBH.length ? `<div class="bar tpr"><b>Bắt đầu từ mẫu</b>${RBH.map((x, n) => { const g = D.souvenirs.find(y => y.n === x[1]); return `<button data-act="bsm" data-v="${n}">${g ? ico(g, 's so') : ''}${esc(x[1])}<small>${esc(x[0])}</small></button>` }).join('')}</div>` : ''}
<div class="bsls">${[0, 1, 2, 3, 4, 5].map(n => { const i = its[n]; return i ? `<div class="bsl"><div class="bsi">${ico(i, ik(i))}<div><b>${esc(i.n)}</b><small class="soft">${num(i.c)} vàng</small></div><button class="bsx" data-act="unslot" data-v="${n}" aria-label="Gỡ ${esc(i.n)}">×</button></div><div class="bso" role="group" aria-label="Ô cường hóa của ${esc(i.n)}">${A[n].map((x, m) => { const p = x && P[x.slice(0, 3)]; return `<button data-act="bsk" data-v="${n},${m}" class="${p ? 't' + x[3] : ''}" aria-pressed="${!!on && on[0] === n && on[1] === m}" title="${p ? esc(p.n + ', bậc ' + BRR[x[3] - 1] + ': ' + ptx(p, x[3])) : 'Ô trống, bấm để gắn cường hóa'}" aria-label="Ô ${m + 1}${p ? ', ' + esc(p.n) : ', trống'}">${p ? ico(p.o, p.c) : '+'}</button>` }).join('')}</div></div>` : `<div class="bsl em">Ô ${n + 1}</div>` }).join('')}</div>
${on ? BPICK(b, A, P, on) : its.length ? '<p class="soft sm bhn">Bấm dấu + dưới món đồ để gắn cường hóa.</p>' : ''}
<div class="col" style="margin-top:20px"><div><span class="big">${num(its.reduce((a, i) => a + i.c, 0))}</span>vàng tiền đồ${got.length ? `<p style="margin:6px 0 0">Thêm <b>${num(apr)}</b> vàng nếu mua rời ${got.length} cường hóa</p>` : ''}<p style="margin:6px 0 0">Đã gắn ${got.length}/${tot} ô cường hóa</p><p class="soft sm" style="margin-top:6px">Trận thật kiếm khoảng 40.000 vàng cả lượt, nhưng cuối trận thường chỉ khoảng 25.000 đến 28.000 nằm trong đồ.${got.length ? ' Cường hóa gắn sẵn trên đồ rẻ bằng nửa giá mua rời.' : ''}</p></div>
<div><h3>Tổng chỉ số từ đồ</h3>${its.length ? `<ul>${Object.entries(sum).sort((a, c) => c[1] - a[1]).map(([k, v]) => { const [p, n] = k.split('|'); return `<li>+${String(+v.toFixed(2)).replace('.', ',')}${p} ${esc(n)}</li>` }).join('')}</ul>` : '<p class="soft">Chưa có món nào.</p>'}</div>
<div><h3>Tổng cường hóa</h3>${BE.L.length ? `<div class="bef">${BE.L.map(([p, V]) => `<div>${ico(p.o, p.c)}<div><b>${esc(p.n)}</b><ul>${V.map(([l, v]) => `<li>${esc(l)}: <b>${bfm(v)}</b></li>`).join('')}</ul></div></div>`).join('')}</div><p class="soft sm">Cộng thẳng các cường hóa giống nhau, đã nhân Khuếch đại toàn món. Trong game số có thể được làm tròn.</p>` : '<p class="soft">Chưa gắn cường hóa nào.</p>'}</div></div>
${its.length ? BFIT(b) : ''}${BCP(b)}
<h2>Danh sách cần mua</h2>${its.length ? `<ul class="bbuy">${Object.entries(lf).sort((a, c) => item[c[0]].c - item[a[0]].c).map(([k, n]) => `<li>${n > 1 ? n + ' × ' : ''}${il(k)} <span class="soft">${num(item[k].c)}</span></li>`).join('')}${rec.map(([n, c]) => `<li class="soft">Công thức ${esc(n)} ${num(c)}</li>`).join('')}</ul>` : '<p class="soft">Lắp món vào để xem nguyên liệu gốc.</p>'}
<h2>Quà lưu niệm muốn lấy</h2><div class="chips">${b.s.map(k => { const x = D.souvenirs.find(y => y.k === k); return x ? `<button data-act="sou" data-v="${k}">${ico(x, 's so')}${esc(x.n)} ×</button>` : '' }).join('') || '<span class="soft">Chưa chọn món nào</span>'}</div>
<p style="margin-top:16px"><label for="i-note">Ghi chú</label></p><textarea id="i-note" data-note maxlength="600" placeholder="Ví dụ: ưu tiên khiên trước màn 2-2">${esc(b.t)}</textarea>
<div class="shop bshop"><div class="bar sh"><h2 class="bh2">Chọn vật phẩm</h2><input data-in="bq" id="i-bq" type="search" placeholder="Lọc tên, tác dụng, chỉ số" value="${esc(S.bq || '')}" aria-label="Lọc vật phẩm"><span class="soft">Đã lắp ${b.i.length}/6</span></div>
<div class="sp"><section class="bx"><h2>Đồ ghép</h2><div class="sgs c3">${[['acc', 'Phụ kiện'], ['sup', 'Hỗ trợ'], ['wep', 'Vũ khí'], ['arm', 'Giáp'], ['mag', 'Phép thuật'], ['art', 'Bảo vật']].map(bgrp).join('')}</div></section>
<section class="bx mm"><h2>Midway of Madness</h2><div class="sgs c2">${[['an', 'Cổ vật'], ['mi', 'Cổ vật trung gian']].map(bgrp).join('')}</div></section></div>
<p class="soft sm"><span>Bấm món để lắp hoặc gỡ, số trên món là số ô. Món mờ là món ${esc(h.n)} không gặp trong shop và cũng không cần để ghép đồ.</span></p></div>
<h2>Chọn quà lưu niệm</h2><div class="g" style="--c:280px">${so.map(x => `<button data-act="sou" data-v="${x.k}" style="border:0;text-align:left;cursor:pointer${b.s.includes(x.k) ? ';outline:3px solid var(--sun);outline-offset:-3px' : ''}"><span class="hr">${ico(x, 'so')}<b>${esc(x.n)}${h.top.includes(x.n) ? ' <span class="sun sm">nên lấy</span>' : ''}</b></span><span class="soft sm">${esc(x.d)}</span></button>`).join('')}</div>
<h2>Build đã lưu</h2><p class="soft sm">${where()}</p>${builds.length ? table(['Tướng', 'Vật phẩm', 'Quà lưu niệm', ''], builds.map(x => [hero[x.h] ? av(hero[x.h], 's') + ' ' + esc(hero[x.h].n) : '', (x.i || []).map(k => item[k] ? ico(item[k], 's ' + ik(item[k]), esc(item[k].n)) : '').join(' '), (x.s || []).length + ' món' + ((n => n ? `, ${n} cường hóa` : '')((x.a || []).join(',').split(',').filter(Boolean).length)), `<span class="chips"><button data-act="loadb" data-v="${esc(x.id)}">Mở</button><button data-act="cbs" data-v="${esc(x.id)}">So sánh</button><button data-act="delb" data-v="${esc(x.id)}">Xóa</button></span>`])) : '<p>Chưa có build nào. Lắp vài món rồi bấm Lưu build.</p>'}`)
  },

  tree: () => {
    const T = S.tr, used = tused(T), B = S.bg, left = B - used, G = tgain(T), sel = D.upgrades[S.tb] ? S.tb : 0, P = D.upgrades[sel];
    let run = {}, sum = 0;
    return page('Cây nâng cấp', 'Bấm một nấc để mở tới đó, bấm lại nấc cuối để lùi. Mỗi nhánh phải mở lần lượt; trong game tẩy điểm miễn phí. Game cho tối đa 80 điểm, không đủ mở hết 146 điểm của cây.',
      `<section class="bx tbar"><label>Điểm bạn có<input id="i-tb" type="text" data-tb inputmode="numeric" autocomplete="off" maxlength="3" placeholder="Tối đa 80" value="${B}"></label>
<div class="tpz" role="group" aria-label="Chọn nhanh số điểm">${[10, 25, 40, 60, 80].map(n => `<button data-act="tbg" data-v="${n}" aria-pressed="${B === n}">${n}</button>`).join('')}</div>
<div class="tus"><p><b>${used}</b> điểm đã dùng${B ? left < 0 ? `, vượt <b class="ov">${-left}</b>` : `, còn <b>${left}</b>` : ''}</p><p class="soft sm">Tốn ${GI('coin')}${num(tcog(used))} bánh răng từ đầu${B && left > 0 ? `, ${num(tcog(B))} cho đủ ${B} điểm` : ''}.${used < 80 ? ` Điểm kế tiếp giá ${num(20 + 2 * used)}.` : ' Đây là mức tối đa game cho.'}</p></div>
<div class="bar"><button data-act="tun" class="btn"${S.th.length ? '' : ' disabled'}>Hoàn tác</button><button data-act="tset" data-v="0,0,0,0,0,0,0,0" class="btn"${used ? '' : ' disabled'}>Xóa hết</button><button data-act="tcp" class="btn"${used ? '' : ' disabled'}>Chép mã cây</button><input id="i-tc" type="text" data-tc autocomplete="off" aria-label="Dán mã cây" placeholder="Dán mã cây"></div>
<p class="tms" role="status"${S.tm ? '' : ' hidden'}>${esc(S.tm || '')}</p></section>
<div class="bar tpr"><b>Bộ mẫu</b>${TPRE.map(([n, v]) => `<button data-act="tset" data-v="${v}" aria-pressed="${T.join() === v}">${n}<small>${tused(v.split(',').map(Number))} điểm</small></button>`).join('')}</div>
<section class="bx tga"><h2>Tổng nhận được</h2>${G.length ? `<ul>${G.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="soft">Chưa mở nấc nào. Bấm một nấc bên dưới hoặc chọn bộ mẫu.</p>'}</section>
<div class="tbd">${tord().map(([p, i]) => { const n = T[i], tot = p.l.reduce((a, x) => a + x[1], 0), sp = p.l.slice(0, n).reduce((a, x) => a + x[1], 0); return `<div class="tpa${i === sel ? ' cur' : ''}"><button class="tpn" data-act="tbr" data-v="${i}" aria-pressed="${i === sel}"><b>${esc(p.n)}</b><small>${sp} / ${tot} điểm</small></button><div class="tnd">${p.l.map((x, j) => { const on = j < n, c = p.l.slice(n, j + 1).reduce((a, y) => a + y[1], 0), ov = !on && B && c > left; return `<button data-act="node" data-v="${i},${j}" class="${on ? 'on' : ov ? 'ov' : 'nx'}${j === 3 || j === 7 ? ' bg' : ''}" aria-pressed="${on}" title="${esc(x[2])}${on ? '' : ` Mở tới đây cần ${c} điểm, ${num(tcog(used + c) - tcog(used))} bánh răng.`}"><span class="tic">${ico(tup(x[0]), upc(x[0]))}<i>${j + 1}</i></span><em>${x[1]} điểm</em><span>${tfx(x)}</span></button>` }).join('')}</div></div>` }).join('')}</div>
<p class="soft sm tlg"><span><i class="on"></i>đã mở</span><span><i class="nx"></i>đủ điểm để mở</span><span><i class="ov"></i>chưa thể mở</span></p>
${SUA ? `<div class="bar">${pmBtn()}<span class="soft sm">Đổi hình: chép ảnh, đưa chuột lên nút rồi bấm Ctrl+V. Các nấc cùng tên đổi theo cùng lúc.</span></div>` : ''}
<section class="bx"><h2>Nhánh ${esc(P.n)}</h2><p>${TPD[P.n] || ''}</p>${table(['Nấc', 'Nâng cấp', '>Điểm', '>Cộng dồn', 'Tổng tới nấc này', 'Tác dụng'], P.l.map((x, j) => { sum += x[1]; const v = tnum(x); run[x[0]] = (run[x[0]] || 0) + v; return [`${j + 1}${j < T[sel] ? ' ✓' : ''}`, `<span class="upr${j < T[sel] ? ' on' : ''}">${ico(tup(x[0]), 'upt ' + upc(x[0]))}<span>${esc(x[0])}</span></span>`, String(x[1]), String(sum), tfx(x, run[x[0]]), esc(x[2]) + (TNO[x[0]] ? ' ' + TNO[x[0]] : '')] }))}</section>
<p class="soft sm">${used < 6 ? 'Bắt đầu với 4 nấc đầu của Tài nguyên.' : used < 12 ? 'Nên có khoảng 12 điểm trước khi thử Vua rối.' : used < 24 ? 'Đủ để thử Vua rối. 24 điểm thì chắc hơn.' : used < 40 ? 'Vững cho Vua rối. 40 điểm có thành tựu.' : 'Đã đạt thành tựu 40 điểm. Săn Baby Roshan thì để dành bánh răng mua tướng.'} Trợ lý và trang Cơ chế tính giá theo cây này. ${where()}</p>`)
  },

  comps: () => {
    const T = S.co.map(c => hero[c]).filter(Boolean), miss = Object.keys(RO).filter(r => !T.some(h => h.ro.includes(r))), cost = T.filter(h => !cown(h)).length * 100, all = S.con !== 'o', mk = S.cow;
    const rol = h => h.ro.map(r => `<i class="cr${r}">${RO[r]}</i>`).join('');
    const slot = n => { const h = T[n]; return h ? `<button class="cos on" data-act="cadd" data-v="${h.c}" data-ht="${h.c}" aria-label="Bỏ ${esc(h.n)} khỏi đội">${av(h, 'cop')}<b>${esc(h.n)}</b><span class="cot">${rol(h)}</span><small>Thắng ${pc(h.w)}${cown(h) ? '' : ', chưa mở'}</small><u aria-hidden="true">✕</u></button>` : `<div class="cos">${ico('swordman', 'cop')}<b>Chỗ trống</b><small>Bấm ảnh tướng bên dưới</small></div>` };
    const pick = `<div class="hb cob${mk ? ' mk' : ''}" role="group" aria-label="${mk ? 'Đánh dấu tướng đã mở' : 'Chọn tướng vào đội'}">${['str', 'agi', 'int', 'uni'].map(a => `<div>${D.heroes.filter(x => x.a === a).sort((x, y) => y.runs - x.runs).map(x => { const own = cown(x), on = mk ? own : S.co.includes(x.c); return `<button data-act="${mk ? 'got' : 'cadd'}" data-v="${mk ? 'h:' : ''}${x.c}" data-ht="${x.c}" aria-pressed="${on}" aria-label="${esc(x.n)}${own ? '' : ', chưa mở'}"${mk && (x.f || won.has(x.c)) ? ' disabled' : ''}${mk ? own ? '' : ' class="dim"' : !all && !own ? ' class="dim" disabled' : ''}>${av(x)}</button>` }).join('')}</div>`).join('')}</div>`;
    const L = D.comps.filter(c => all || c[0].every(x => cown(hero[x]))), hit = L.filter(c => T.length && T.every(h => c[0].includes(h.c))), only = S.cof === 'y' && T.length, show2 = only ? hit : L, same = c => T.length === 4 && T.every(h => c[0].includes(h.c));
    const SG = T.length < 4 ? CSUG(T, miss, all) : [], lcw = T.some(h => h.c === 'LC');
    return page('Đội hình', 'Bấm ảnh để thêm tướng, bấm lại để bỏ. Trang cho biết đội còn thiếu gì và nên thêm ai.',
      `<section class="coq" aria-label="Đội của bạn">${[0, 1, 2, 3].map(slot).join('')}</section>
<div class="bar cobr">${btns('con', [['a', 'Tất cả tướng'], ['o', 'Chỉ tướng đã mở']])}<button data-act="cow" aria-pressed="${!!mk}"${gotR ? '' : ' disabled'}>${mk ? 'Đánh dấu xong' : 'Đánh dấu tướng đã mở'}</button><button data-act="cclr"${T.length ? '' : ' disabled'}>Xóa đội</button><span class="soft sm">Đã mở ${D.heroes.filter(cown).length}/31</span></div>
${T.length ? `<div class="bar cosv"><input data-in="tnm" id="i-tnm" type="text" maxlength="40" placeholder="Đặt tên đội, không bắt buộc" value="${esc(S.tnm || '')}" aria-label="Tên đội"><button data-act="tsv"${gotR && !cosame(S.co) ? '' : ' disabled'}>${cosame(S.co) ? 'Đã lưu' : 'Lưu đội'}</button><button data-act="tshr">Chép mã đội</button></div>` : ''}
${mk ? '<p class="soft sm"><span>Bấm tướng bạn đã mở, bấm lần nữa để bỏ. Tướng miễn phí và tướng đã đánh dấu thắng Vua rối được tính sẵn.</span></p>' : ''}${pick}
<div class="coz">${Object.entries(RO).map(([k, t]) => { const w = T.filter(h => h.ro.includes(k)); return `<div class="co4${w.length ? ' cok' : ''}"><b>${t}</b><span>${w.length ? w.map(h => esc(h.n)).join(', ') : 'Còn thiếu'}</span></div>` }).join('')}</div>
${T.length ? `<p class="key">${T.length < 4 ? `Còn trống ${4 - T.length} chỗ. ` : ''}${miss.length ? 'Thiếu ' + miss.map(k => RO[k].toLowerCase()).join(', ') + '.' : 'Đủ cả bốn vai trò.'}${cost ? ` Cần ${GI('coin')}${cost} bánh răng để mở ${cost > 100 ? 'các tướng còn khóa' : 'tướng còn khóa'}.` : ''}</p>` : ''}
${SG.length ? `<h2>Nên thêm ai</h2><div class="cog5">${SG.map(([h, , w]) => `<button data-act="cadd" data-v="${h.c}" data-ht="${h.c}">${av(h, 'cop')}<b>${esc(h.n)}</b><span class="cot">${rol(h)}</span><small>${w.join('. ')}.</small></button>`).join('')}</div>` : T.length < 4 ? '<p class="soft">Không còn tướng đã mở nào để gợi ý.</p>' : ''}
${T.length ? `<h2>Vật lý hay phép</h2>${CDMG(T)}` : ''}
${T.length ? `<h2>Mở nhanh</h2><div class="coqk">${T.map(h => `<div>${av(h)}<b>${esc(h.n)}</b><p><a class="btn" href="#hero-${slug(h.n)}">Trang tướng</a><button data-act="tobuild" data-v="${h.c}">Xếp build</button></p></div>`).join('')}</div><p class="bar" style="margin-top:10px"><button data-act="tomim">Xem chiêu Elemental Mimictron có thể chép từ đội này</button></p>` : ''}
<h2>Đội đã lưu</h2>${teams.length ? `<div class="coe">${teams.map((x, i) => { const c = x.c.filter(k => hero[k]), on = cokey(c) === cokey(S.co); return `<article class="${on ? 'coh' : ''}"><div><h3>${esc(x.n || c.map(k => hero[k].n).join(', '))}</h3>${c.map(k => `<a href="#hero-${slug(hero[k].n)}" data-ht="${k}" aria-label="${esc(hero[k].n)}">${av(hero[k])}<small>${esc(hero[k].n)}</small></a>`).join('')}</div><button data-act="cuse" data-v="${c.join()}"${on ? ' disabled' : ''}>${on ? 'Đang dùng' : 'Dùng'}</button><button data-act="tdl" data-v="${i}" aria-label="Xóa đội ${esc(x.n || c.map(k => hero[k].n).join(', '))}">Xóa</button></article>` }).join('')}</div>` : '<p class="soft">Chưa lưu đội nào. Xếp đội ở trên rồi bấm Lưu đội.</p>'}
<div class="bar cosv" style="margin-top:12px"><input data-in="tcv" id="i-tcv" type="text" maxlength="300" placeholder="Dán mã đội bạn bè gửi, ví dụ LC-AW-MC-VS" value="${esc(S.tcv || '')}" aria-label="Mã đội"><button data-act="tmo"${S.tcv ? '' : ' disabled'}>Mở đội</button><span class="soft sm">${where()}</span></div>
${lcw ? `<h2>Đi cùng Legion Commander, ai thắng nhiều nhất</h2><div class="g col8">${D.heroes.filter(h => h.lc).sort((a, b) => b.lc - a.lc).slice(0, 8).map(h => `<a href="#hero-${slug(h.n)}"><div class="hr">${av(h)}<div><span class="big">${pc(h.lc)}</span>${esc(h.n)}</div></div></a>`).join('')}</div>` : ''}
<h2>25 đội thắng nhiều nhất</h2><p class="soft"><span>Mỗi đội chỉ có 41 đến 95 trận, thường là nhóm quen nhau. Coi như gợi ý, đừng coi là bảo đảm.</span></p><div class="bar">${btns('cof', [['a', `Tất cả ${L.length}`], ['y', `Có đội đang xếp ${hit.length}`]])}</div>
<div class="coe">${show2.map(c => `<article class="${hit.includes(c) ? 'coh' : ''}"><div>${c[0].map(x => `<a href="#hero-${slug(hero[x].n)}" data-ht="${x}" aria-label="${esc(hero[x].n)}">${av(hero[x])}<small>${esc(hero[x].n)}</small></a>`).join('')}</div><p><b>${pc(c[1])}</b><small>${c[2]} trận</small></p><button data-act="cuse" data-v="${c[0].join()}"${same(c) ? ' disabled' : ''}>${same(c) ? 'Đang dùng' : 'Dùng'}</button></article>`).join('') || `<p>${only && !T.length ? '' : only ? 'Không đội nào trong danh sách có đủ các tướng bạn đang xếp.' : 'Chưa có đội nào gồm toàn tướng bạn đã mở.'}</p>`}</div>`)
  },

  progress: () => {
    const left = D.heroes.filter(h => !won.has(h.c)), nx = [...left].sort((a, b) => b.w - a.w).slice(0, 3);
    return page('Tiến độ của bạn', 'Baby Roshan cần cả 31 tướng thắng ở Vua rối trở lên.',
      `${BKL()}<section class="bx ros${left.length ? '' : ' full'}">${ROS(won.size)}<div><p class="rosn" role="img" aria-label="${won.size} trên 31 tướng">${DIG(won.size)}<i>/</i><span class="ro2">${DIG(31)}</span></p><p class="rost">${left.length ? `Còn <b>${left.length} tướng</b> nữa là có Baby Roshan` : '<b>Đủ 31 tướng, Baby Roshan là của bạn!</b>'}</p><p>${left.length ? `Dễ nhất trong số còn lại: ${nx.map(h => esc(h.n)).join(', ')}.` : ''}</p><p class="soft sm">${left.length ? 'Đánh dấu một tướng ở dưới thì một mảnh đen vỡ ra. ' : ''}${where()} <button class="lnk2" data-act="mjp" data-v="sao-luu">Sao lưu</button></p></div></section>
<section class="bx lvp"><label for="i-pl"><b>Đang ghi ở độ khó</b></label><select data-in="pl" id="i-pl">${Array.from({ length: Math.max(25, +S.pl || 0) }, (_, n) => `<option value="${n + 1}"${(+S.pl || 5) === n + 1 ? ' selected' : ''}>${lvn(n + 1)}</option>`).join('')}</select><p class="sm">Chọn độ khó cao nhất đã thắng, rồi bấm tướng hoặc boss. Bấm lại để bỏ. Baby Roshan chỉ tính từ Vua rối.</p></section>
<h2>Tướng</h2>${LVS()}<div class="g" style="--c:210px">${[...D.heroes].sort((a, b) => b.w - a.w).map(h => { const d = lvOf(h.c); return `<button data-act="hdm" data-v="${h.c}" class="wn" aria-pressed="${won.has(h.c)}"${mode ? '' : ' disabled'}><span class="hr">${av(h)}<b>${esc(h.n)}${d ? `<small>${lvn(d)}</small>` : ''}</b></span></button>` }).join('')}</div>
<h2>Boss đã hạ: ${Object.keys(BD).length}/9</h2><div class="g" style="--c:260px">${BDK().map(k => { const d = BD[k] || 0; return `<button data-act="bdm" data-v="${k}" class="wn" aria-pressed="${d > 0}"${mode ? '' : ' disabled'}><span class="hr">${ico(bdu(k), 'cap')}<b>${esc(bdnm(k))}<small>${d ? lvn(d) : BDMIN[k] ? 'Từ ' + lvn(BDMIN[k]) : 'Chưa ghi'}</small></b></span></button>` }).join('')}</div>
<h2>Sưu tập</h2><div class="gsm">${[['souvenirs', D.souvenirs.find(x => !got.has(x.k)) || D.souvenirs[0], 'so', 'Quà lưu niệm', gotN(), D.souvenirs.length], ['items', antq().find(i => !got.has('i:' + i.k)) || antq()[0], '', 'Cổ vật đã ghép', Math.min(22, gotA()), 22]].map(([p, x, c, t, n, m]) => `<a href="#${p}">${ico(x, c || ik(x))}<div><b>${t}</b>${PBAR(n, m)}<small>${n < m ? `Còn ${m - n} món. Bấm để xem và đánh dấu.` : 'Đã đủ, nhớ đánh dấu thành tựu bên dưới.'}</small></div><span>${n}/${m}</span></a>`).join('')}</div>
<h2>Thành tựu: ${D.achievements.filter(a => ach.has(a[0])).length}/${D.achievements.length}</h2><p class="soft"><span>Bấm vào thành tựu để đánh dấu đã xong.</span></p>${ACH()}${BKX()}`)
  },
  pictures: () => {
    if (!SUA) return V.none();
    const K = Object.keys(OWN).filter(k => OWN[k] && OWN[k] !== DEF[k]), nm = Object.fromEntries(ALLP().map(o => [pkey(o), o]));
    return page('Ảnh của tôi', `Trang đã có sẵn ${num(Object.keys(DEF).length)} ảnh. Ảnh bạn dán thêm sẽ thay ảnh có sẵn và chỉ bạn nhìn thấy.`,
      `<h2>Dán ảnh, lần lượt từng món</h2><p><span>Ở trang web kia, nhấp phải vào ảnh, chọn <b>Sao chép hình ảnh</b> (đừng chọn sao chép địa chỉ). Quay lại đây bấm <b>Ctrl+V</b>. Dán xong, trang tự chuyển sang món kế tiếp chưa có ảnh.</span></p>
<div class="bar">${btns('pg', [['hero', 'Tướng'], ['ability', 'Kỹ năng'], ['item', 'Vật phẩm'], ['souvenir', 'Quà lưu niệm'], ['augment', 'Cường hóa'], ['unit', 'Kẻ địch, boss, NPC'], ['upgrade', 'Cây nâng cấp']])}</div>
<div class="bar">${nm[S.pt] ? ico(nm[S.pt], 'l so') : ''}<label for="s-pt">Đang dán cho</label><select data-sel="pt" id="s-pt">${ALLP().filter(o => pkey(o).startsWith(S.pg + '-')).map(o => `<option value="${pkey(o)}"${S.pt === pkey(o) ? ' selected' : ''}>${esc(o.n)}${o.b ? ' (' + esc(o.bn || hero[o.h].n) + ')' : ''}${PICS[pkey(o)] ? ' (đã có ảnh)' : ''}</option>`).join('')}</select><button data-act="skip">Bỏ qua món này</button></div>
<p class="soft"><span>Cách nhanh khác: ở bất kỳ mục nào, đưa chuột lên một tướng hay món đồ rồi bấm Ctrl+V.</span></p>
<h2>Thêm nhiều file một lần</h2><p><span>Đặt tên file giống tên tướng hoặc món đồ, ví dụ <b>legion_commander.png</b>, <b>Spell Prism.jpg</b>. Trang tự nhận ra và gắn đúng chỗ.</span></p><div class="bar"><label class="btn go pick">Chọn ảnh<input type="file" accept="image/*" multiple data-pics id="p-many"></label></div><p class="soft" id="pm" role="status">${esc(picMsg)}</p>
<h2>Bạn đã dán thêm ${K.length} ảnh</h2><p class="soft sm">${where()}</p>${K.length ? `<div class="g" style="--c:230px">${K.filter(k => nm[k]).map(k => `<div><div class="hr">${ico(nm[k])}<div><b>${esc(nm[k].n)}</b></div></div><p><button class="btn" data-act="nopic" data-v="${k}">Bỏ ảnh</button></p></div>`).join('')}</div>` : '<p>Chưa có ảnh nào khác ảnh có sẵn.</p>'}
<h2>Tướng còn dùng biểu tượng</h2><div class="chips">${D.heroes.filter(h => !PICS[pkey(h)]).map(h => hl(h.c)).join('') || 'Đã thay hết'}</div>`)
  },
  'dota-heroes': () => D2HL(), 'dota-items': () => D2IL(), 'dota-hero': k => D2H(k), 'dota-item': k => D2I(k),
  none: () => page('Không tìm thấy mục này', 'Có thể liên kết đã cũ.', '<p><a href="#home">Về trang đầu</a></p>')
};
// ô ở trang Bắt đầu: hình đổi ngẫu nhiên theo danh sách của mục. Cách đổi xem ở hswap
const HSEC = 10, HNOW = {}, HPL = {
  heroes: () => D.heroes, souvenirs: () => D.souvenirs, items: () => D.items, augments: () => D.abilities, bosses: () => D.bosses.map(b => unit[b.u]), backstage: () => NPCR(),
  run: () => HLV,
  tree: () => Object.keys(TNI).map(tup), mechanics: () => ['Vàng khởi điểm', 'Làm mới rẻ', 'Miễn phí làm mới', 'Thêm ô cửa hàng', 'Thêm ưu đãi ngắn hạn', 'Ưu đãi khủng hơn', 'Nhiều ưu đãi hơn', 'Thêm mạng', 'Thêm mạng tối đa', 'Mạng rẻ'].map(tup),
  advisor: () => D.items.filter(i => !i.a && i.h.length), build: () => D.items.filter(i => i.a), comps: () => D.heroes
};
let HTK = 0; const HLV = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(l => ({ l, k: 'do-kho-' + l }));
const hpick = a => { let L = HPL[a](); let P = L.filter(o => PICS[pkey(o)]); if (P.length < 3) P = L.filter(o => hasP(pkey(o))); if (P.length > 2) L = P; const T = L.filter(o => !Object.values(HNOW).includes(o)); if (T.length) L = T; return HNOW[a] = L[Math.random() * L.length | 0] };
const hic = (a, o) => { if (o.l) return `<span class="ic so lvl${o.l > 5 ? ' ins' : ''}" aria-hidden="true"><b>${o.l}</b></span>`; if (o.up) return ico(o, 'so upi').replace(/ data-pk="[^"]*"/, ''); const z = PICS[pkey(o)] ? FZ(o) : ''; let t = ico(o, 'so').replace(/ data-pk="[^"]*"/, ''); if (z) t = / style="object/.test(t) ? t.replace(' style="', ' style="' + z + ';') : t.replace('<img ', `<img style="${z}" `); return t };
const HTL = () => [['heroes', 'Tướng', '31 tướng, tỉ lệ thắng, kho đồ riêng'], ['souvenirs', 'Quà lưu niệm', D.souvenirs.length + ' món, dịch sang tiếng Việt'], ['items', 'Vật phẩm và Cổ vật', D.items.length + ' món, cây ghép, tra ngược từ nguyên liệu'], ['augments', 'Cường hóa', D.augments.reduce((a, x) => a + x.r.length, 0) + ' loại theo kỹ năng, ' + D.souvenirs.reduce((a, x) => a + x.r.length, 0) + ' của quà lưu niệm'], ['run', 'Màn chơi', '16 màn, '+D.captains.length+' captain và cách đánh'], ['bosses', 'Boss', 'Cách né có sơ đồ, kể cả Aghanim'], ['backstage', 'Hậu trường', 'Ai bán gì, xuất hiện ở màn nào'], ['mechanics', 'Cơ chế', 'Shop, vàng, mạng, độ khó'], ['advisor', 'Trợ lý trong trận', 'Nên mua gì kế tiếp, tự trừ vàng'], ['build', 'Xếp build', 'Đồ, cường hóa, mã chia sẻ'], ['tree', 'Cây nâng cấp', '8 nhánh, tối đa 80 điểm'], ['comps', 'Đội hình', 'Xếp đội và xem đội thắng nhiều'], ['progress', 'Tiến độ', `Baby Roshan ${won.size}/31, thành tựu`]];
const HGR = [['Công cụ', ['advisor', 'build', 'tree', 'comps', 'progress']], ['Tra cứu', ['heroes', 'souvenirs', 'items', 'augments', 'run', 'bosses', 'backstage', 'mechanics']]];
const HWIKI = () => { const L = HTL(); return HGR.map(([t, K]) => `<h2>${t}</h2><div class="g hgt${K.length === 5 ? ' h5' : ''}">${K.map(k => L.find(x => x[0] === k)).map(([a, b, c]) => `<a href="#${a}" data-hw="${a}">${HTILE(a)}<div><h3>${b}</h3><p class="soft">${c}</p></div></a>`).join('')}</div>`).join('') };
// khối Tiếp tục: chỉ hiện những gì người này đã có
const rnext = r => { const P = rplan(r)[r.st].t, a = hero[r.h].a, L = P.map((k, n) => k && { n, k: r.i[n], t: k, left: rleft(rparts(k, a, r.o[n])) }).filter(x => x && x.left).sort((x, y) => rprio(r, x) - rprio(r, y)); return { need: L.reduce((q, x) => q + x.left, 0), L } };
const HCON = () => {
  if (!mode) return ''; const C = [], r = rget(), u = tused(S.tr);
  if (rrd(r) || r.s.length || r.g != null || r.o.some(o => Object.values(o).some(Boolean))) { const h = hero[r.h], n = rnext(r), t = n.L[0] && item[n.L[0].t]; C.push(`<a href="#advisor">${ico(h, 'av hh ' + h.a)}<div><small>Lượt đang chơi</small><h3>${esc(h.n)}, ${rrd(r) ? 'xong màn ' + rrd(r) : 'đầu lượt'}</h3><p class="soft">${t ? `Mua tiếp ${esc(t.n)}, thiếu ${num(n.L[0].left)} vàng` : 'Đủ đồ cho mốc này'}</p></div></a>`) }
  const b = builds.find(x => hero[x.h]); if (b) { const h = hero[b.h], I = (b.i || []).filter(k => item[k]); C.push(`<button data-act="hbld" data-v="${esc(b.id)}">${ico(h, 'av hh ' + h.a)}<div><small>Build lưu gần nhất</small><h3>${esc(h.n)}</h3><p class="hci">${I.length ? I.slice(0, 6).map(k => ico(item[k], 's ' + ik(item[k]), esc(item[k].n))).join('') : '<span class="soft">Chưa chọn đồ</span>'}</p></div></button>`) }
  if (u) C.push(`<a href="#tree" data-hct><span class="hsw">${ico(tup('Nâng cấp cường hóa khởi đầu'), 'so upi').replace(/ data-pk="[^"]*"/, '')}</span><div><small>Cây nâng cấp</small><h3>${u} điểm đã dùng</h3><p class="soft">${S.bg > u ? S.bg < 80 ? `Còn ${S.bg - u} điểm chưa dùng` : `Còn ${80 - u} điểm nữa là tối đa` : 'Đã dùng hết điểm'}</p></div></a>`);
  if (won.size || ach.size) { const x = D.heroes.filter(h => !won.has(h.c)).sort((p, q) => q.w - p.w)[0]; C.push(`<a href="#progress">${x ? ico(x, 'av hh ' + x.a) : PGI()}<div><small>Tiến độ</small><h3>${won.size}/31 tướng đã thắng</h3><p class="soft">${x ? `Dễ nhất còn lại: ${esc(x.n)}` : 'Đủ rồi, nhận Baby Roshan thôi'}</p></div></a>`) }
  return C.length ? `<h2 class="hc0">Tiếp tục</h2><div class="hcn">${C.join('')}</div>` : ''
};
const HTOP = () => `<div class="hth"><h2>Tướng thắng nhiều nhất</h2><p class="soft sm">Trung bình ${pc(WR.avg)}. <a href="#heroes">Xem cả 31 tướng</a></p></div><div class="hg htp">${[...D.heroes].sort((a, b) => b.w - a.w).slice(0, 8).map(CELL).join('')}</div>`;
// nhãn có hình, bấm được
const sch = n => { const x = D.souvenirs.find(y => y.n === n); return x ? `<a class="hch" href="#souvenir-${x.k}" data-so="${x.k}">${ico(x, 'so')}${esc(n)}</a>` : esc(n) }, ich = n => { const x = D.items.find(y => y.n === n); return x ? `<a class="hch" href="#item-${slug(n)}" data-it="${x.k}">${ico(x, ik(x))}${esc(n)}</a>` : esc(n) }, nch = n => { const x = NPCR().find(y => y.n === n); return x ? `<a class="hch" href="#npc-${x.s}" data-np="${x.k}">${ico(x, 'npi')}${esc(n)}</a>` : esc(n) }, hch = c => `<a class="hch" href="#hero-${slug(hero[c].n)}">${ico(hero[c], 'av')}${esc(hero[c].n)}</a>`, bch = s => { const u = unit[D.bosses.find(b => b.s === s).u]; return `<a class="hch" href="#boss-${s}">${ico(u, 'cap')}${esc(u.n)}</a>` };
const HST = () => [
  ['Trước trận', [`Chọn ${hch('LC')}, miễn phí và ${D.heroes.every(h => h.w <= hero.LC.w) ? 'thắng nhiều nhất' : 'thuộc nhóm thắng nhiều'}: ${pc(hero.LC.w.toFixed(1))}.`, `Dồn 6 điểm đầu vào nhánh Tài nguyên, tốn 150 bánh răng, được thêm một mạng. <a href="#tree">Mở cây nâng cấp</a>.`]],
  ['Trong màn', ['Lo giết quái: hạ 80% là nhận đủ XP. Vàng đến từ qua màn, giết quái và sao.', 'Hết giờ thì chạy ra hậu trường ngay. Roshan xuất hiện, càng lúc càng nhanh và không giết được.']],
  ['Ở hậu trường', [`Mua đồ ở shop của ${nch('Automaton Bristleback')}. Cầm sẵn nguyên liệu thì món đó dễ ra hơn nhiều.`, 'Không biết mua gì thì mở <a href="#advisor">Trợ lý trong trận</a>.']],
  ['Trước boss', ['Giữ đủ vàng cho một mạng, 500 đến 800 tùy độ khó. Hết mạng mà đủ vàng thì game tự mua.', `Có một món cơ động: ${['Force Staff', 'Blink Dagger', 'Wind Waker'].map(ich).join(' ')}`]],
  ['Hồi kết', [`${bch('cogliacci-the-puppet-king')} có 65 giáp nhưng chỉ 35% kháng phép, nên đội cần sát thương phép.`, '<a href="#boss-cogliacci-the-puppet-king">Học cách né từng chiêu</a> trước khi vào.']]];
const HNEW = () => { const v = LS.get('mom-new'), has = !!HCON(), o = S.nw ?? (v == null ? !has : !!v); return `<details id="moi" class="hnw" data-nk${o ? ' open' : ''}><summary><h2>Lần đầu chơi, theo từng bước</h2></summary><ol>${HST().map(([t, L], i) => `<li><i>${i + 1}</i><h3>${t}</h3>${L.map(x => `<p>${x}</p>`).join('')}</li>`).join('')}</ol></details>` };
// bản cân bằng mới nhất: số đã đối chiếu với file game 23/12
const PTC = { d: '17/12', y: '17/12/2026', L: () => [
  ['Boss người máy', 'mỗi độ khó tăng máu 5 đến 6%, trước là 10%'], ['Mọi boss', 'nhìn thấy tàng hình trong 3.500'], [sch('Sawed-off Barrel'), 'hồi 6 giây, trước là 10; tầm 750'], [hch('VN'), 'Venomous Gale hồi 17 / 15 / 13 / 11 giây'],
  [hch('CM'), 'Frostbite gây 100 / 120 / 140 / 160 mỗi giây'], [hch('UR'), 'Fury Swipes cộng dồn 6 / 7 / 8 / 9 lần'], [sch('Planeshifting Gauntlets'), '95 tốc đánh, trước là 40'], [hch('TW'), "Aghanim's Scepter giảm nửa hồi chiêu ném rìu"],
  [sch('Slom Whistle'), 'chim bổ mỗi 3 giây, trước là 4'], [sch('Phoenix Ash'), 'mặt trời chịu 10 đòn, trước là 8'], [sch("False Prophet's Manuscripts"), 'còn 15% mỗi tầng, trước là 20%'], ['Augment Cleanser', `còn 625 vàng, trước là 1.000; ${nch('Pogo')} tặng 2 cái`]] };
// các bản vá Midway, mới trước; mục mới nằm trong data/patch/latest.json, phần "mid": [{d, t, L:[câu]}]
const MPS = () => [...(PLT?.mid || []).map(x => ({ y: x.d, t: x.t, L: () => x.L.map(t => ['', chip(t, '')]) })), { y: PTC.y, t: '271 điều chỉnh', L: PTC.L, own: 1 }, ...D.changes.map(c => ({ y: c.d, t: c.l.length + ' thay đổi', L: () => c.l.map(x => ['', esc(x)]) }))];
let tkE, tkO;
// hai dòng chữ chạy: Midway ở trên, Dota 2 ở mép dưới; mỗi dòng dừng riêng.
// Tin cập nhật ra sau bản vá thì chạy tin trước rồi tới bản vá; ra trước hoặc cùng ngày thì chỉ chạy bản vá
const dkey = d => d.split('/').reverse().join(''), nnew = (k, d) => { const x = PLT?.nw?.[k]; return x && dkey(x[0]) > dkey(d) ? x : null };
const tmix = (k, d, ph, pn, L) => { const x = nnew(k, d); return x ? [[`<a class="tkt" href="#patch-news">Cập nhật ${x[0].slice(0, 5)}</a>`, ''], ...x[1].map(t => ['', chip(t, "")]), [`<a class="tkt" href="#${ph}">${pn}</a>`, ''], ...L] : L };
const TKS = [
  ['m', () => { const p = MPS()[0], x = nnew('m', p.y); return 'Midway ' + (x ? x[0] : p.y).slice(0, 5) }, () => nnew('m', MPS()[0].y) ? 'patch-news' : 'patch-midway', () => { const p = MPS()[0]; return tmix('m', p.y, 'patch-midway', 'Bản vá ' + p.y.slice(0, 5), p.L()) }],
  ['d', () => { const x = nnew('d', PLT.d); return 'Dota ' + (x ? x[0].slice(0, 5) : PLT.v) }, () => nnew('d', PLT.d) ? 'patch-news' : 'patch-' + pvh(PLT.v), () => tmix('d', PLT.d, 'patch-' + pvh(PLT.v), 'Bản ' + PLT.v, PTK())]];
// chữ chạy: bấm để dừng hoặc chạy (nhớ lại cho lần sau), kéo ngang để xem; rê chuột vào thì tạm dừng
const tkAn = r => r.querySelector('.tkm').getAnimations()[0];
const tkFlip = r => { const p = r.classList.toggle('off'); r.classList.toggle('go', !p); const b = r.querySelector('.tki'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^\S+/, p ? 'Chạy' : 'Dừng')); LS.set('mom-tk' + r.dataset.k, p ? 0 : 1) };
const tkMove = (r, dx) => { const a = tkAn(r), w = r.querySelector('ul').offsetWidth; if (!a || !w) return; const d = a.effect.getTiming().duration; a.currentTime = (((a.currentTime || 0) - dx / w * d) % d + d) % d };
const tkDrag = E => {
  let g = null, fl = 0, was = 0;
  const end = e => { if (!g || e.pointerId !== g.id) return; const { r, v, on, t } = g; g = null; if (!on) return; was = performance.now(); let u = e.type === 'pointerup' && was - t < 90 ? v : 0, z = was; if (Math.abs(u) < .15 || matchMedia('(prefers-reduced-motion:reduce)').matches) return r.classList.remove('dr');
    const go = n => { const k = Math.min(n - z, 40); z = n; tkMove(r, u * k); u *= .995 ** k; if (Math.abs(u) > .03 && r.isConnected) fl = requestAnimationFrame(go); else { fl = 0; r.classList.remove('dr') } }; fl = requestAnimationFrame(go) };
  E.addEventListener('pointerdown', e => { const w = e.target.closest('.tkw'); if (!w || e.button) return; cancelAnimationFrame(fl); E.querySelectorAll('.dr').forEach(x => x.classList.remove('dr')); g = { id: e.pointerId, w, r: w.parentElement, x: e.clientX, x0: e.clientX, v: 0, t: performance.now() } });
  E.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; if (!g.on) { if (Math.abs(e.clientX - g.x0) < 6) return; g.on = 1; g.w.setPointerCapture(g.id); g.r.classList.add('dr') } const n = performance.now(), dx = e.clientX - g.x; g.v = g.v * .6 + dx / Math.max(1, n - g.t) * .4; g.x = e.clientX; g.t = n; tkMove(g.r, dx) });
  E.addEventListener('pointerup', end); E.addEventListener('pointercancel', end);
  E.addEventListener('click', e => { if (performance.now() - was < 60) { e.preventDefault(); e.stopImmediatePropagation() } }, true); // vừa kéo xong thì không tính là bấm
  E.addEventListener('dragstart', e => e.preventDefault());
  E.addEventListener('pointerout', e => { const r = e.target.closest('.tkr'); if (r && !r.contains(e.relatedTarget)) r.classList.remove('go') });
  E.addEventListener('keydown', e => { const w = e.target; if (!w.matches('.tkw')) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tkFlip(w.parentElement) } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); tkMove(w.parentElement, e.key === 'ArrowLeft' ? 120 : -120) } });
  E.addEventListener('focusin', e => { const w = e.target.closest('.tkw'); if (!w || e.target === w || !e.target.matches(':focus-visible')) return; w.scrollLeft = 0; const a = e.target.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a.left < b.left + 30 || a.right > b.right - 30) tkMove(w.parentElement, b.left + 60 - a.left) })
};
const TICK = () => {
  if (!hero) return; if (!PLT) pget('latest');
  if (!tkE) {
    tkE = document.createElement('div'); tkE.className = 'tks'; document.querySelector('.tabs').after(tkE);
    tkE.addEventListener('click', e => { const r = e.target.closest('.tkr'); if (!r) return; if (e.target.closest('.tkl')) location.hash = TKS.find(t => t[0] === r.dataset.k)[2](); else if (e.target.closest('.tki') || e.target.closest('.tkw') && !e.target.closest('a')) tkFlip(r) });
    tkDrag(tkE); tkE.classList.toggle('cl', !!window.claude)
  }
  TKM = 1; try { tkE.innerHTML = TKS.filter(t => t[0] === 'm' || PLT).map(([k, n, , L]) => {
    const tk = LS.get('mom-tk' + k), off = tk == null ? matchMedia('(prefers-reduced-motion:reduce)').matches : !tk, H = L().map(([a, b]) => `<li>${!a || a.startsWith('<') ? a : `<b>${a}</b>`}${b ? ` <span>${b}</span>` : ''}</li>`).join('');
    return `<section class="tkr tk-${k}${off ? ' off' : ''}" data-k="${k}" aria-label="Bản vá ${n()}"><button class="tki" aria-label="${off ? 'Chạy' : 'Dừng'} chữ chạy ${n()}"><img src="img/tk-${k}.webp" alt="" draggable="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M7 4.500h3.600v15H7zM13.400 4.500H17v15h-3.600z"/><path class="pl" d="M7.500 3.800 19.500 12 7.500 20.200z"/></svg></button><div class="tkw" tabindex="0" role="group" aria-label="Chữ chạy, Enter để dừng hoặc chạy, mũi tên để kéo"><div class="tkm"><ul>${H}</ul><ul aria-hidden="true">${H.replace(/<a /g, '<a tabindex="-1" ')}</ul></div></div><button class="tkl">${n()}</button></section>`
  }).join('') } finally { TKM = 0 } if (!TKD) setTimeout(() => { TKD = 1; pload() }, 2500);
  const R = [...tkE.querySelectorAll('.tkr')], tb = document.querySelector('.tabs'), fit = () => { tkE.style.top = tb.offsetHeight + 'px'; R.forEach(r => { const w = r.querySelector('ul').offsetWidth; if (!w) return; const m = r.querySelector('.tkm'), t = Math.max(20, Math.round(w / (r.dataset.k === 'm' ? 55 : 42))) + 's'; if (m.style.getPropertyValue('--td') === t) return; const a = tkAn(r), p = a ? a.effect.getComputedTiming().progress || 0 : 0; m.style.setProperty('--td', t); if (a) a.currentTime = p * parseInt(t) * 1000 }) };
  fit(); upQ(); tkO?.disconnect(); tkO = new ResizeObserver(fit); tkO.observe(tb); R.forEach(r => tkO.observe(r.querySelector('ul'))) // hiện ra hoặc đổi cỡ thì tính lại
};
// hình trong game: tiền, mạng, Eldritch, phần thưởng
const GI = (n, c = '') => `<img class="gim ${c}" src="img/${n}.webp" alt="">`;
// phần thưởng: [hình, kiểu, chữ, độ khó]
const ACR = {
  play_the_mode: ['candy', '', '5 Candy Sack'], beat_ascension_0: ['chest', '', 'The Puppet King, bộ đồ cho Ringmaster', 1], beat_ascension_1: ['cogscream', 'px', 'Emoticon :cogscream:', 2], beat_ascension_2: ['cogslander', 'px', 'Emoticon :cogslander:', 3], beat_ascension_3_no_lives: ['candy', '', '5 Candy Sack', 3], beat_ascension_3: ['apexcog', 'px', 'Emoticon :apexcog:', 4], beat_ascension_4: ['chest', '', 'The Cosmic King, bộ đồ cho Ringmaster', 5], beat_ascension_3_all_heroes: ['ros', '', 'Cosmic Chaos Baby Roshan', 5], beat_ascension_5: ['', 'v', "Don't pick fights with a god.", 6],
  reach_aghanim: ['', 'v', "Here I am! OR AM I HERE? I'M IN YOUR HEAD!"], beat_aghanim: ['', 'v', "Whew! That was hard! That's a thing I would say if it hadn't been easy!"],
  unlock_a_hero: ['', 'v', 'Well done! I love it!'], unlock_all_heroes: ['', 'v', "You killed me! Oh no! Wait, I'm unkillable."], discover_an_antique: ['cogliacci', 'px', 'Emoticon :cogliacci:'], discover_all_antiques: ['candy', '', '10 Candy Sack'], win_with_all_souvenirs: ['candy', '', '10 Candy Sack'], egg_keeper_double_or_nothing: ['cogseethe', 'px', 'Emoticon :cogseethe:'], big_top_brawl_last_standing: ['cog67', 'px', 'Emoticon :cog67:'],
  upgrade_points_1: ['cogcool', 'px', 'Emoticon :cogcool:'], upgrade_points_40: ['', 'v', "You're doing terribly."], upgrade_points_80: ['ward', 'rd', 'Dark Carnival Ward'],
  three_stars_all_rooms: ['cognash', 'px', 'Emoticon :cognash:'], million_damage: ['masks', '', 'Spray'], heal_1000000: ['', 'v', 'I win!'], earn_1000000_gold: ['slark', '', 'Spray'], kill_10000_enemies: ['cogchamp', 'px', 'Emoticon :cogchamp:'], ability_level_8: ['tide', '', 'Spray'], all_achievements: ['trophy', '', 'Midway of Madness Completionist Trophy']
};
const ACS = [['Theo độ khó', 0, 9], ['Aghanim', 9, 11], ['Tướng, đồ và quà', 11, 18], ['Điểm nâng cấp', 18, 21], ['Thử thách', 21, 28]];
// câu thoại: đĩa tròn, tam giác phát khoét thủng để thấy nền
const PLAY = '<svg class="ply" viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" d="M50 2a48 48 0 1 0 0 96a48 48 0 0 0 0-96zM32 28.500Q32 24 36 26.200L73 47.500Q77 50 73 52.500L36 73.800Q32 76 32 71.500z"/></svg>';
const ATP = {
  play_the_mode: 'Chơi một trận là có, thua cũng tính.',
  beat_ascension_0: 'Độ khó dễ nhất, hồi chiêu làm mới sau mỗi màn. Đội cần sát thương phép cho trận cuối.',
  beat_ascension_1: 'Hồi chiêu không còn làm mới giữa các màn. Đừng dùng hết chiêu lớn ở giây cuối.',
  beat_ascension_2: 'Bắt đầu có đồ Eldritch. Đọc kỹ dòng bị trừ trước khi lấy.',
  beat_ascension_3: 'Cogliacci có pha 2. Giữ chiêu lớn, mạng và 800 vàng cho lúc đó.',
  beat_ascension_4: 'Lên khoảng 45% kháng phép trước trận cuối. Đây cũng là mức tính cho Baby Roshan.',
  beat_ascension_5: 'Mở sau khi thắng Vua rối. Thắng một lần ở độ khó 6 là đủ.',
  beat_ascension_3_all_heroes: 'Mỗi tướng thắng một lần ở Vua rối hoặc Điên rồ. Dùng ô tướng phía trên để đánh dấu.',
  beat_ascension_3_no_lives: 'Chơi đúng Hề quậy cho dễ nhất. Chỉ tính mạng bạn tự mua. Coi chừng lúc hết mạng mà còn đủ vàng, game tự mua, có thể làm hỏng thành tựu.',
  reach_aghanim: 'Cần Điên rồ và gặp Rubick sau màn 1. Mua Tome of Aghanim rồi giữ tới sau màn 13.',
  beat_aghanim: 'Mang đủ mạng, và phân một người chuyên phá tinh thể cứu đồng đội.',
  unlock_a_hero: 'Mỗi tướng giá 100 bánh răng.',
  unlock_all_heroes: '22 tướng cần mở, tổng khoảng 2.200 bánh răng.',
  discover_an_antique: 'Cầm sẵn nguyên liệu của một Cổ vật thì công thức dễ ra trong shop hơn nhiều.',
  discover_all_antiques: 'Cộng dồn qua nhiều trận. Mỗi tướng chỉ ghép được vài Cổ vật, nên phải đổi tướng.',
  win_with_all_souvenirs: 'Hạ boss màn 4 rồi thì quà đang cầm mới được tính, không cần thắng cả lượt. Nhiều món riêng từng tướng nên phải chơi đủ tướng.',
  upgrade_points_1: 'Điểm đầu tiên giá 20 bánh răng.',
  upgrade_points_40: 'Tổng khoảng 2.360 bánh răng, mỗi điểm đắt hơn điểm trước 2.',
  upgrade_points_80: 'Tổng khoảng 7.920 bánh răng. Chơi cùng bạn bè và độ khó cao để nhận nhiều hơn.',
  three_stars_all_rooms: 'Chơi Hề xiếc với đội dọn quái tốt. Một phòng 2 sao là hỏng, nên giết quái tới gần hết giờ và đừng để ai chết.',
  million_damage: 'Phải thắng lượt đó. Sát thương lên Cogliacci cũng tính, nên chơi tướng gây sát thương chính.',
  heal_1000000: 'Cộng dồn mọi trận, thua cũng tính. Hợp với Oracle, Dazzle, Largo hoặc Dawnbreaker.',
  earn_1000000_gold: 'Cộng dồn mọi trận, cứ chơi là tới. Lấy đủ sao để có thêm vàng.',
  kill_10000_enemies: 'Cộng dồn mọi trận, thua cũng tính. Tướng dọn quái nhanh như Timbersaw hay Gyrocopter tới sớm hơn.',
  ability_level_8: 'Mua Aghanim\'s Tome trong shop, mỗi quyển tăng một cấp và một cấp tối đa cho một chiêu cơ bản. Dồn hết vào một chiêu, giá tăng dần mỗi lần mua.',
  egg_keeper_double_or_nothing: 'Eggmund có từ Hề cười, khoảng 50% số lượt. Nhận trứng sau màn 1, hạ boss màn 4, chọn cược gấp đôi rồi giữ trứng tới hết boss màn 9. Chết là vỡ trứng.',
  big_top_brawl_last_standing: 'Màn 10 có khoảng một phần ba cơ hội ra trò này. Né và sống tới cuối, đừng ham gây sát thương.',
  all_achievements: 'Tự nhận khi xong mọi thành tựu khác.'
};
const ACH = () => {
  const K = Object.keys(ACR), by = Object.fromEntries(D.achievements.map(a => [a[0], a]));
  const card = k => { const a = by[k], [g, c, t, d] = ACR[k], on = ach.has(k); if (!a) return '';
    const im = g === 'ros' ? '<img src="roshan.webp" alt="">' : g ? `<img class="${c}" src="img/${g}.webp" alt="">` : PLAY;
    return `<button data-act="ach" data-v="${k}" aria-pressed="${on}"${mode ? '' : ' disabled'}><span class="aci">${im}</span><span class="act"><b>${d ? `<span class="ic so lvl${d > 5 ? ' ins' : ''}" aria-hidden="true"><b>${d > 5 ? '∞' : d}</b></span>` : ''}${esc(a[1])}</b><small>${c === 'v' ? `Câu thoại: “${esc(t)}”` : esc(t) || 'Phần thưởng chưa rõ'}${k === 'beat_ascension_3_all_heroes' ? `, đang ${won.size}/31` : ''}</small>${ATP[k] ? `<small class="atpx"><em>Mẹo</em>${esc(ATP[k])}</small>` : ''}</span><i>${on ? '✓' : ''}</i></button>` };
  return ACS.map(([t, x, y]) => { const L = K.slice(x, y); return `<h3 class="gh">${t} <span class="soft">${L.filter(k => ach.has(k)).length}/${L.length}</span></h3><div class="acg">${L.map(card).join('')}</div>` }).join('');
};
// Baby Roshan bị phủ lớp đen mờ vỡ thành 31 mảnh, mỗi tướng thắng rơi một mảnh
const SHD = '34.4,48.3 38.4,59.6 49.7,56.3 51.2,53.4 42.2,41.8|79.8,18.3 85.5,23.9 102.0,24.6 102.0,-2.0 83.4,-2.0|13.8,72.3 32.9,73.2 33.9,92.5 29.8,102.0 -2.0,102.0 -2.0,85.4|39.0,35.3 26.1,34.7 21.7,43.0 23.0,47.0 34.4,48.3 42.2,41.8 42.7,39.1|16.7,56.5 19.6,54.6 34.5,66.3 34.6,70.6 32.9,73.2 13.8,72.3|58.3,77.6 57.0,74.2 55.3,72.9 34.6,70.6 32.9,73.2 33.9,92.5 57.4,80.7|78.9,62.0 85.5,56.4 102.0,59.2 102.0,84.3 79.8,69.2|53.9,30.0 66.8,24.2 73.5,39.2 63.9,46.9 52.6,34.1|85.5,23.9 102.0,24.6 102.0,37.0 82.5,41.9 79.4,39.7|34.4,48.3 23.0,47.0 19.6,54.6 34.5,66.3 38.4,59.6|12.7,38.9 21.7,43.0 26.1,34.7 24.1,24.3 22.6,23.3 8.5,29.9|67.1,23.3 66.8,24.2 53.9,30.0 45.8,18.7 59.7,8.4|49.7,56.3 55.3,72.9 57.0,74.2 68.4,58.9 63.2,49.1 51.2,53.4|16.7,56.5 19.6,54.6 23.0,47.0 21.7,43.0 12.7,38.9 -2.0,51.2 -2.0,51.9|57.4,80.7 33.9,92.5 29.8,102.0 64.1,102.0|39.0,35.3 26.1,34.7 24.1,24.3 37.9,20.9|59.7,8.4 61.6,-2.0 32.6,-2.0 40.6,18.0 45.8,18.7|52.6,34.1 63.9,46.9 63.2,49.1 51.2,53.4 42.2,41.8 42.7,39.1|58.3,77.6 72.5,77.9 88.1,102.0 64.1,102.0 57.4,80.7|49.7,56.3 55.3,72.9 34.6,70.6 34.5,66.3 38.4,59.6|40.6,18.0 32.6,-2.0 14.2,-2.0 22.6,23.3 24.1,24.3 37.9,20.9|58.3,77.6 57.0,74.2 68.4,58.9 78.9,62.0 79.8,69.2 72.5,77.9|72.5,77.9 79.8,69.2 102.0,84.3 102.0,102.0 88.1,102.0|78.9,62.0 68.4,58.9 63.2,49.1 63.9,46.9 73.5,39.2 79.4,39.7 82.5,41.9 85.5,56.4|8.5,29.9 22.6,23.3 14.2,-2.0 -2.0,-2.0 -2.0,25.1|-2.0,51.2 -2.0,25.1 8.5,29.9 12.7,38.9|-2.0,51.9 -2.0,85.4 13.8,72.3 16.7,56.5|102.0,59.2 102.0,37.0 82.5,41.9 85.5,56.4|67.1,23.3 59.7,8.4 61.6,-2.0 83.4,-2.0 79.8,18.3|67.1,23.3 66.8,24.2 73.5,39.2 79.4,39.7 85.5,23.9 79.8,18.3|53.9,30.0 45.8,18.7 40.6,18.0 37.9,20.9 39.0,35.3 42.7,39.1 52.6,34.1'.split('|');
let ROL = null;
const ROS = n => {
  const was = ROL ?? n; ROL = n;
  return `<div class="roi" role="progressbar" aria-valuemin="0" aria-valuemax="31" aria-valuenow="${n}" aria-label="Tiến độ Baby Roshan"><img src="roshan.webp" alt=""><svg viewBox="0 0 100 100" aria-hidden="true">${SHD.map((p, i) => i < Math.min(n, was) ? '' : `<polygon points="${p}"${i < n ? ' class="go"' : i >= was ? '' : ' class="in"'}/>`).join('')}</svg></div>`;
};
const DGX = [[0, 154], [158, 128], [290, 147], [441, 141], [586, 146], [736, 154], [894, 149], [1047, 152], [1203, 151], [1358, 141]];
const DIG = n => String(n).split('').map(d => `<b class="dg" style="width:${DGX[d][1] / 200}em;background-position:${-DGX[d][0] / 200}em 0"></b>`).join('');
const PGI = () => `<span class="ic so pgi" aria-hidden="true"><span class="roi"><img src="roshan.webp" alt=""><svg viewBox="0 0 100 100">${SHD.slice(won.size).map(p => `<polygon points="${p}"/>`).join('')}</svg></span></span>`;
const HTILE = a => HPL[a] ? `<span class="hsw">${hic(a, HNOW[a] && (HNOW[a].l || hasP(pkey(HNOW[a]))) ? HNOW[a] : hpick(a))}</span>` : a === 'progress' ? PGI() : ico(HI[a], 'so');
// hình mới tải xong mới hiện dần đè lên hình cũ, hiện đủ rồi mới bỏ hình cũ
const HNX = {}, hmake = a => { const n = document.createElement('div'); n.innerHTML = hic(a, hpick(a)); const x = n.firstChild, im = x.querySelector('img'); return { x, ok: im ? im.decode().catch(() => { }) : Promise.resolve() } };
const hswap = async (a, ms) => {
  const w = document.querySelector(`#m [data-hw="${a}"] .hsw`); if (!w || w.children.length > 1 || w.dataset.b) return;
  w.dataset.b = 1; const { x, ok } = HNX[a] || hmake(a); delete HNX[a]; await ok; delete w.dataset.b; if (!w.isConnected) return;
  // chỉ mờ dần, không phóng to: trình duyệt tự nội suy trên GPU nên không giật
  x.style.opacity = 0; w.append(x); const an = x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  an.onfinish = () => { x.style.opacity = ''; an.cancel(); while (w.firstChild !== x) w.firstChild.remove(); HNX[a] = hmake(a) }; // chuẩn bị sẵn hình kế tiếp
};
// máy có chuột: chỉ đổi ở ô đang được trỏ vào, giữ chuột thì đổi tiếp mỗi 2,6 giây. Máy cảm ứng: tự đổi, mỗi ô một lần mỗi HSEC giây
const HMS = matchMedia('(hover:hover) and (pointer:fine)'); let hvT = 0, hvD = 0, hvE = null;
document.addEventListener('mouseover', e => {
  const t = HMS.matches ? e.target.closest?.('#m [data-hw]') : null; if (t === hvE) return; hvE = t; clearInterval(hvT); clearTimeout(hvD);
  if (!t || !HPL[t.dataset.hw]) return; const a = t.dataset.hw; hvD = setTimeout(() => hswap(a, 900), 90); hvT = setInterval(() => { if (!hvE?.isConnected) { clearInterval(hvT); hvE = null } else if (!document.hidden) hswap(a, 900) }, 2600);
});
document.addEventListener('mouseleave', () => { clearInterval(hvT); hvE = null });
setInterval(() => {
  if (HMS.matches || document.hidden || !document.body.classList.contains('home') || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const K = Object.keys(HPL); hswap(K[HTK++ % K.length], 1400);
}, HSEC * 1000 / Object.keys(HPL).length);
const HI = { heroes: 'swordman', souvenirs: 'gift-trap', items: 'chest-armor', augments: 'upgrade', run: 'camping-tent', bosses: 'crowned-skull', backstage: 'drama-masks', mechanics: 'cogsplosion', build: 'anvil', tree: 'family-tree', comps: 'team-idea', progress: 'trophy' };
const hw = h => h.replace('class="w"', 'class="w hw"');
const TI = ['S+', 'S', 'A', 'B', 'C'];
const rv = (a, u) => a.map((x, i) => `<span class="r${i + 1}">${x}${u}</span>`).join(' / ');
const has = (k, set) => set.has(k) || !!item[k]?.q?.some(r => r.length && r.every(c => has(c, set)));
const CELL = h => `<a href="#hero-${slug(h.n)}" aria-label="${esc(h.n)}, thắng ${pc(h.w)}, ${h.f ? 'miễn phí' : '100 bánh răng'}${won.has(h.c) ? ', đã thắng' : ''}"><span class="pic">${ico(h, h.a)}<i class="ti t${h.t[0]}" title="Hạng ${h.t}">${h.t}</i>${h.f ? '' : `<i class="pr">${GI('coin')}100</i>`}<i class="wr ${h.w >= WR.avg + 1.5 ? 'up' : h.w <= WR.avg - 1.5 ? 'dn' : ''}">${pc(h.w.toFixed(1))}${wrAr(h)}</i>${won.has(h.c) ? '<i class="ok"><span>Đã thắng</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}</span><b>${esc(h.n)}</b></a>`;
const picBtn = o => `<span class="soft sm">Chép ảnh rồi bấm Ctrl+V ở đây, hoặc</span><label class="btn pick">Chọn file<input type="file" accept="image/*" data-pic="${pkey(o)}" id="p-${pkey(o)}"></label>${PICS[pkey(o)] ? `<button class="btn" data-act="nopic" data-v="${pkey(o)}">Bỏ ảnh</button>` : ''}`;
const IC = i => `<a href="#item-${slug(i.n)}"><div class="hr">${ico(i, ik(i))}<div><h3>${esc(i.n)}</h3></div><span class="sun">${num(i.c)}</span></div>${i.d ? `<p class="sm">${esc(i.d.replaceAll(' | ', ' '))}</p>` : i.s.length ? `<p class="sm">${i.s.map(esc).join(', ')}</p>` : ''}${i.a && i.q.length ? `<p class="sm soft mix">${i.q[0].map(k => `<span>${ico(item[k], 's ' + ik(item[k]))} ${esc(item[k].n)}</span>`).join('')}</p>` : ''}${i.w ? `<p class="sm soft">Thắng ${pc(i.w)} số trận có món này</p>` : i.p ? '<p class="sm soft">Trung gian</p>' : ''}</a>`;
const aug = a => D.abilities.find(x => x.h === a.h && x.n.toLowerCase() === a.a.toLowerCase()); // cường hóa dùng chung ảnh với chiêu
const GEN = ['Chỉ số vật phẩm', 'Kích hoạt', 'Thêm lượt dùng', 'Khuếch đại kề bên', 'Khuếch đại toàn món'].map((n, i) => ({ aug: 1, k: 'chung-' + i, i: ['breastplate', 'electric', 'linked-rings', 'big-gear', 'triorb'][i], n }));
// cường hóa gắn vào chính món đồ, không theo tướng
const GTX = () => [
    [0, `Tăng chỉ số cộng sẵn và nội tại của món đang gắn: ${rv([25, 50, 75, 100], '%')}`, 'Món mạnh nhờ chỉ số', `${ich('Daedalus')} cho +88 sức đánh. Gắn bậc Hiếm (75%) thì thành +154.`],
    [1, `Tăng các con số trong phần bấm dùng: ${rv([30, 55, 80, 105], '%')}`, 'Món mua để bấm dùng', `${ich("Shiva's Guard")} bấm dùng gây 225 sát thương. Gắn bậc Hiếm (80%) thì thành 405.`],
    [2, `Thêm một lượt dùng, <span class="r4">chỉ có ở bậc Huyền thoại</span>. Bậc thấp hơn không có tác dụng.`, 'Món cứu mạng hoặc di chuyển', `${ich('Force Staff')} đẩy được hai lần liền.`],
    [4, `Tăng mọi cường hóa khác trên cùng món: <span class="r1">0</span> / ${rv([0, 15, 25, 35], '%').split(' / ').slice(1).join(' / ')}`, 'Món đã có nhiều cường hóa tốt', 'Món có 3 cường hóa khác, gắn bậc Huyền thoại thì cả 3 mạnh thêm 35%.']];
const GENS = (T, DC, q) => `${T.length ? `<h2>Cường hóa chung, gắn vào chính món đồ</h2><p class="soft"><span>Loại này không theo tướng nên ai cũng dùng được.</span></p>
<div class="gns">${T.map(([i, d, w, e]) => `<div><div class="hr">${ico(GEN[i], 'gn1')}<h3>${GEN[i].n}</h3></div><p>${d}</p><p><b>Nên gắn vào:</b> ${w.toLowerCase()}.</p><p class="soft sm">Ví dụ: ${e}</p></div>`).join('')}</div>
${q ? '' : `<p class="soft sm"><span>File game còn loại ${ico(GEN[3], 'kbi')}<b>Khuếch đại kề bên</b> (tăng hai cường hóa ngay trên và dưới ${rv([25, 50, 75, 100], '%')}), nhưng bị đánh dấu là không rơi ra, nên nhiều khả năng bạn sẽ không gặp.</span></p>`}` : ''}
${DC.length ? `<h3 class="gh">Dụng cụ cho cường hóa</h3><div class="gns gnt">${DC.map(x => `<a href="#item-${slug(x.n)}"><div class="hr">${ico(x, 'gn1 ' + ik(x))}<div><b>${esc(x.n)}</b><small class="sun">${num(x.c)} vàng</small></div></div><p class="sm">${esc(x.d)}</p></a>`).join('')}</div>` : ''}`;
const ELG = [['Tốc chạy', '4 / 8 / 12 / 16 / 20', '3%'], ['Sức đánh', '5 / 10 / 15 / 20 / 25', '6% cơ bản'], ['Cường hóa phép', '1 / 2 / 3 / 4 / 5%', '4%'], ['Tốc đánh', '5 / 10 / 15 / 20 / 25', '5%'], ['Máu', '30 / 60 / 90 / 120 / 150', '7%'], ['Mana', '30 / 60 / 90 / 120 / 150', '7%'], ['Một thuộc tính', '3 / 6 / 9 / 12 / 15', '6'], ['Mọi thuộc tính', '2 / 4 / 6 / 8 / 10', '3'], ['Giá shop tăng', '1 / 2 / 3 / 4 / 5%', '3%']];
// [tên, tác dụng, 1 cả lượt / 2 màn kế / 3 một lần], theo dark_carnival_game_mode_modifiers.vdata
const TAR = [['The Fool', 'Cả đội +10% vàng, +10% XP, nhưng quái đông hơn 10%.', 2], ['The Magician', '+6% cường hóa phép, −3 giáp.', 1], ['The High Priestess'], ['The Empress', '+12% cường hóa phép, −12% hồi chiêu, −8% tốc chạy.', 2], ['The Emperor', '+15% sức đánh cơ bản, +15% tốc đánh, −8% tốc chạy.', 2], ['The Hierophant'], ['The Lovers'], ['The Chariot', '+7% tốc chạy, −150 máu.', 1], ['Strength', '+9% sức đánh cơ bản, −3% kháng phép.', 1], ['The Hermit', 'Sát thương nhận vào −20%, vàng −10%, XP −10%.', 2], ['Wheel of Fortune', 'Thêm 1 lượt làm mới shop.', 3], ['Justice'], ['The Hanged Man', '−300 máu. Theo midwaymadness.org thì đổi lại được 1 mạng.', 1], ['Death'], ['Temperance', 'Shop kế tiếp thêm 2 món, giảm giá 15%.', 3], ['The Devil', '+20 tốc đánh, −3 giáp.', 1], ['The Tower', '+200 máu, +100 mana, −10 sức đánh.', 1], ['The Star', '−8% hồi chiêu, −8% tốc đánh.', 1], ['The Moon'], ['The Sun'], ['Judgement', '+100% vàng và XP từ số quái đã hạ, nhận ở cuối màn.', 2], ['The World']];
const ich2 = c => `<a href="#hero-${slug(hero[c].n)}">${esc(hero[c].n)}</a>`;
const ACARD = (b, a, R, nm) => `<div><div class="hr">${b ? `<span class="abs aua" data-ab="${b.k}" tabindex="0" aria-label="${esc(b.n)}"><span class="ak">${ico(b, hero[a.h].a)}${b.y ? `<kbd>${b.y}</kbd>` : ''}${agB(b)}</span></span>` : ''}<h3 style="margin:0">${esc(a.a)}${nm ? `<small class="soft agh">${esc(hero[a.h].n)}</small>` : ''}</h3></div><ul>${R.map(r => `<li>${vals(r)}</li>`).join('')}</ul></div>`;
const AUG = c => `<div class="col">${abOf(c).map(b => [b, D.augments.find(a => a.h === c && aug(a) === b)]).filter(x => x[1]).map(([b, a]) => `<div><div class="hr"><span class="abs aua" data-ab="${b.k}" tabindex="0" aria-label="${esc(b.n)}"><span class="ak">${ico(b, hero[c].a)}${b.y ? `<kbd>${b.y}</kbd>` : ''}${agB(b)}</span></span><h3 style="margin:0">${esc(a.a)}</h3></div><ul>${a.r.map(r => `<li>${vals(r)}</li>`).join('')}</ul></div>`).join('')}</div>`;
/* ---------- cường hóa trong build. b.a là một chuỗi cho mỗi món: mỗi ô ghi mã 3 ký tự + bậc, cách nhau dấu phẩy ---------- */
const HK = (s, n) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36).padStart(7, '0').slice(-n) };
const BRR = ['Thường', 'Lạ', 'Hiếm', 'Huyền thoại'], APR = [500, 1000, 1600, 2400];
const GVL = [[0, 'Chỉ số và nội tại của món (%)', [25, 50, 75, 100]], [1, 'Phần kích hoạt của món (%)', [30, 55, 80, 105]], [2, 'Số lượt dùng', [0, 0, 0, 1]], [4, 'Mọi cường hóa khác trên món (%)', [0, 15, 25, 35]]];
const PLM = {}, apool = b => {
  const key = b.h + '|' + b.s.join(); if (PLM.k === key && PLM.n === D.augments) return PLM.v; const P = {};
  const add = (g, n, o, c, r, x) => { const id = HK((x ? 'c' : g) + n + '|' + r.map(y => y[0]).join('+'), 3); P[id] = { id, g, n, o, c, r, x } };
  D.augments.filter(a => a.h === b.h).forEach(a => { const y = aug(a) || hero[a.h]; a.r.forEach(r => add('s', a.a, y, hero[b.h].a, r)) });
  b.s.forEach(k => { const x = D.souvenirs.find(y => y.k === k); x?.r.forEach(r => add('v', x.n, x, 'so', r)) });
  GVL.forEach(([i, l, v]) => add('g', GEN[i].n, GEN[i], 'no', [[l, v.map(String)]], i + 1));
  PLM.k = key; PLM.n = D.augments; return PLM.v = P;
};
const pv = (y, t) => +(y[1].length > 1 ? y[1][t - 1] : y[1][0]) || 0, pok = (p, t) => p.r.some(y => pv(y, t));
const iact = i => /Kích hoạt/.test((i.f || []).map(x => x[0]).join() + i.d), pfit = (p, i) => p.x !== 2 && p.x !== 3 || iact(i);
const bfm = v => String(+v.toFixed(2)).replace('.', ',').replace('-', '−'), ptx = (p, t) => p.r.map(y => `${y[0]} ${bfm(pv(y, t))}`).join(', ');
const bA = b => { const P = apool(b); return b.i.map((k, n) => { const V = String(b.a?.[n] || '').split(','); return Array.from({ length: sock(k) }, (_, m) => { const x = V[m] || '', p = P[x.slice(0, 3)]; return p && /^[1-4]$/.test(x.slice(3)) && pok(p, +x[3]) && pfit(p, item[k]) ? x : '' }) }) };
const bput = (b, A) => { b.a = A.map(x => x.join(',')) };
// số liệu của một build: món, tổng chỉ số, cường hóa, kháng phép và giáp
const BST = b => {
  const A = bA(b), P = apool(b), BE = beff(b, A, P), its = b.i.map(k => item[k]).filter(Boolean), sum = {}; let mr = .75, ar = +hero[b.h].v.ar || 0;
  its.forEach((i, n) => i.s.forEach(x => { const m = x.match(/^\+([\d.,]+)(%?) (.*)/); if (!m) return; const mc = m[3].match(/^tốc độ chạy \(tướng (cận chiến|đánh xa)/); if (mc && (mc[1] === 'đánh xa') !== !!hero[b.h].v.x) return; const k = mc ? '|tốc chạy' : m[2] + '|' + m[3], v = +m[1].replace(',', '.') * (1 + BE.st[n] / 100); sum[k] = (sum[k] || 0) + v; if (k === '%|kháng phép') mr *= 1 - v / 100; if (k === '|giáp') ar += v }));
  return { b, its, sum, BE, cost: its.reduce((a, i) => a + i.c, 0), got: A.flat().filter(Boolean).length, tot: A.flat().length, mr: 1 - mr, ar }
};
// món boss đó cần mà build đang có (tính cả món đã ghép lên cao hơn), và món còn có thể thêm
const bfit = (b, x) => { const a = hero[b.h].a, has = k => b.i.find(y => y === k) || b.i.find(y => item[y] && rtree(y, a).has(k)), G = GUIDE[x.s].i; return { have: G.map(([k, w]) => [has(k), w, k]).filter(y => y[0]), miss: G.filter(([k]) => !has(k) && canGet(b.h, k)) } };
const BFIT = b => {
  const Z = BST(b), pct = v => Math.round(v * 100) + '%', L = D.bosses.map(x => ({ x, ...bfit(b, x) }));
  return `<h2 id="hop-boss">Build này hợp boss nào?</h2><p class="soft"><span>So món đang lắp với đồ nên mang ở từng trang boss. Build này có ${pct(Z.mr)} kháng phép và ${String(+Z.ar.toFixed(1)).replace('.', ',')} giáp, chưa tính cấp tướng. Độ khó đang xem: ${lvn(S.bl)}.</span></p>
<div class="bfit">${L.map(({ x, have, miss }) => { const u = unit[x.u], h = MHIT[x.s] && BHIT(x, bcalc(x, S.bl).d, 1 - Z.mr, 1 / (1 + .06 * Math.max(0, Z.ar))).sort((p, q) => q[1] - p[1])[0]; return `<section class="bx${have.length ? ' ok1' : ''}"><a class="bfh" href="#boss-${x.s}">${ico(u, 'cap')}<b>${esc(u.n)}</b></a>${have.length ? `<ul>${have.map(([k, w]) => `<li>${il(k)}<span>${esc(w)}</span></li>`).join('')}</ul>` : '<p class="soft sm">Chưa có món nào trong danh sách nên mang.</p>'}${h ? `<p class="sm">Đòn đau nhất: ${esc(h[0])}, mất <b>${num(h[1])}</b> máu</p>` : ''}${miss.length ? `<p class="sm bfm">${have.length ? 'Thêm được' : 'Nên thêm'}: ${miss.map(([k]) => `<a href="#item-${slug(item[k].n)}">${ico(item[k], 's ' + ik(item[k]))}${esc(item[k].n)}</a>`).join('')}</p>` : ''}</section>` }).join('')}</div>`
};
// build để so: mẫu của tướng, build đã lưu, hoặc build đã ghim
const CBT = b => { const v = S.cb || ''; if (v === 'pin') return S.cbp ? { n: 'Build đã ghim', b: S.cbp } : null; if (/^t\d$/.test(v)) { const x = RB[b.h]?.[+v[1]]; if (!x) return null; const g = D.souvenirs.find(y => y.n === x[1]); return { n: 'Mẫu ' + x[1], b: { h: b.h, i: newRun(b.h, +v[1]).i.slice(), s: g ? [g.k] : [], a: [], t: '' } } } const y = builds.find(z => z.id === v && hero[z.h]); return y ? { n: 'Đã lưu, ' + hero[y.h].n, b: { h: y.h, i: (y.i || []).filter(k => item[k]), a: y.a || [], s: y.s || [], t: y.t || '' } } : null };
const BCP = b => {
  const T = CBT(b), full = b.i.length + b.s.length > 0, op = (v, t) => `<option value="${esc(v)}"${(S.cb || '') === v ? ' selected' : ''}>${esc(t)}</option>`;
  const sel = `<h2 id="so-sanh">So sánh với build khác</h2><div class="bar"><select data-in="cb" id="i-cb" aria-label="Chọn build để so">${op('', 'Chọn build để so')}${S.cbp ? op('pin', 'Build đã ghim, ' + hero[S.cbp.h].n) : ''}<optgroup label="Mẫu của ${esc(hero[b.h].n)}">${(RB[b.h] || []).map((x, n) => op('t' + n, x[1] + ', ' + x[0])).join('')}</optgroup>${builds.length ? `<optgroup label="Build đã lưu">${builds.filter(x => hero[x.h]).map((x, n) => op(x.id, `${hero[x.h].n}, ${(x.i || []).length} món${x.t ? ', ' + x.t.slice(0, 24) : ''}`)).join('')}</optgroup>` : ''}</select><button class="btn" data-act="cbpin"${full ? '' : ' disabled'}>Ghim build đang xếp</button></div>`;
  if (!T) return sel + '<p class="soft sm">Chọn một build, hoặc ghim build đang xếp rồi đổi món để thấy khác nhau chỗ nào.</p>';
  const X = [BST(b), BST(T.b)], K = [...new Set(X.flatMap(z => Object.keys(z.sum)))].sort((p, q) => Math.max(...X.map(z => z.sum[q] || 0)) - Math.max(...X.map(z => z.sum[p] || 0))), f1 = v => String(+v.toFixed(1)).replace('.', ',');
  const row = (t, F, V) => { const m = V && V[0] !== V[1] ? Math.max(...V) : null; return `<div class="cqr"><span>${t}</span>${F.map((x, n) => `<span${m !== null && V[n] === m ? ' class="hi"' : ''}>${x}</span>`).join('')}</div>` }, ic = z => z.its.map(i => ico(i, 's ' + ik(i), esc(i.n))).join('') || '<span class="soft">Chưa có món</span>';
  const fit = X.map(z => D.bosses.filter(x => bfit(z.b, x).have.length));
  return sel + `<div class="cq cbx" style="--n:2"><div class="cqr cqh"><span></span><span><b>Đang xếp</b><small class="soft">${esc(hero[b.h].n)}</small></span><span><b>${esc(T.n)}</b><small class="soft">${esc(hero[T.b.h].n)}</small></span></div>
${row('Đồ', X.map(ic))}${row('Tiền đồ', X.map(z => num(z.cost) + ' vàng'))}${row('Quà lưu niệm', X.map(z => z.b.s.map(k => D.souvenirs.find(y => y.k === k)).filter(Boolean).map(y => ico(y, 's so', esc(y.n))).join('') || '0'))}${row('Cường hóa', X.map(z => `${z.got}/${z.tot} ô`))}${row('Kháng phép, cả gốc', X.map(z => Math.round(z.mr * 100) + '%'), X.map(z => Math.round(z.mr * 100)))}${row('Có món hợp boss', fit.map(L => `<span class="cbb">${L.length}/8 ${L.map(x => ico(unit[x.u], 's cap', esc(unit[x.u].n))).join('')}</span>`), fit.map(L => L.length))}${K.map(k => { const [p, n] = k.split('|'), V = X.map(z => +(z.sum[k] || 0).toFixed(1)); return row(esc(n[0].toUpperCase() + n.slice(1)), V.map(v => v ? '+' + f1(v) + p : '0'), V) }).join('')}</div>
<p class="soft sm"><span>Ô xanh là số cao hơn ở dòng đó, không có nghĩa là build đó thắng nhiều hơn. Chưa tính tác dụng riêng của từng món.</span></p><div class="bar"><button class="btn" data-act="cbsw">Mở build kia, ghim build đang xếp</button><button class="btn" data-act="cbno">Bỏ so sánh</button></div>`
};
const beff = (b, A, P) => {
  const T = {}, st = A.map(V => {
    const am = V.reduce((t, x) => t + (x && P[x.slice(0, 3)].x === 5 ? pv(P[x.slice(0, 3)].r[0], +x[3]) : 0), 0); let q = 0;
    V.forEach(x => { if (!x) return; const p = P[x.slice(0, 3)], k = p.x === 5 || p.x === 3 ? 1 : 1 + am / 100; if (p.x === 1) q += pv(p.r[0], +x[3]) * k; if (p.x) return; const t = T[p.id] ??= [p, p.r.map(() => 0)]; p.r.forEach((y, n) => { t[1][n] += pv(y, +x[3]) * k }) }); return q;
  }), M = new Map();
  Object.values(T).forEach(([p, V]) => { const m = M.get(p.n) || [p, []]; p.r.forEach((y, n) => { if (V[n]) m[1].push([y[0], V[n]]) }); M.set(p.n, m) });
  return { st, L: [...M.values()] };
};
const BPICK = (b, A, P, [n, m]) => {
  const i = item[b.i[n]], cur = A[n][m], t = S.bt || 3, g = S.bg2 || 's', L = Object.values(P).filter(p => p.g === g), core = new Set((RB[b.h] || []).filter(x => b.s.some(k => D.souvenirs.find(y => y.k === k)?.n === x[1])).map(x => x[0]));
  return `<section class="bx bpk"><div class="bph">${ico(i, ik(i))}<h2>${esc(i.n)}, ô ${m + 1}/${A[n].length}</h2><button class="btn" data-act="bsk" data-v="">Đóng</button></div>
<div class="bar"><span role="group" aria-label="Bậc" class="bpt">${BRR.map((x, k) => `<button data-act="btr" data-v="${k + 1}" class="r${k + 1}" aria-pressed="${t === k + 1}">${x}</button>`).join('')}</span><span role="group" aria-label="Nhóm">${[['s', 'Kỹ năng'], ['v', 'Quà đã chọn'], ['g', 'Chung']].map(([k, x]) => `<button data-act="bgr" data-v="${k}" aria-pressed="${g === k}">${x}</button>`).join('')}</span>${cur ? `<button data-act="bdel">Gỡ khỏi ô này</button><button data-act="bfil"${A[n].includes('') ? '' : ' disabled'}>Gắn giống vậy vào ô trống của món</button>` : ''}</div>
${L.length ? `<div class="bpl">${L.map(p => { const f = pfit(p, i), ok = f && pok(p, t); return `<button data-act="bpp" data-v="${p.id}"${ok ? '' : ' disabled'} aria-pressed="${cur === p.id + t}">${ico(p.o, p.c)}<span><b>${esc(p.n)}${p.g === 's' && core.has(p.n) ? '<em>Hợp quà đã chọn</em>' : ''}</b><small>${!f ? 'Món này không có phần bấm dùng' : ok ? p.r.filter(y => pv(y, t)).map(y => `${esc(y[0])} <span class="r${t}">${bfm(pv(y, t))}</span>`).join(', ') : `Bậc ${BRR[t - 1]} chưa có tác dụng`}</small></span></button>` }).join('')}</div>` : '<p class="soft">Chưa chọn quà lưu niệm nào có cường hóa. Chọn quà ở cuối trang, cường hóa của nó sẽ hiện ở đây.</p>'}</section>`;
};
// mã chia sẻ: MM1.tướng.món(4)+ô..._món.quà(4)....ghi chú
const benc = b => { const A = bA(b); return ['MM1', b.h, b.i.map((k, n) => HK(k, 4) + A[n].map(x => x || '-').join('')).join('_'), b.s.map(k => HK(k, 4)).join(''), b.t ? encodeURIComponent(b.t).replace(/\./g, '%2E') : ''].join('.').replace(/\.+$/, '') };
const bdec = c => {
  const [v, h, I = '', Q = '', t = ''] = c.trim().split('.'); if (v !== 'MM1' || !hero[h]) return null;
  const b = { h, i: [], s: [], t: '', a: [] }; let bad = 0;
  (Q.match(/.{4}/g) || []).forEach(q => { const x = D.souvenirs.find(y => HK(y.k, 4) === q && y.h.includes(h)); x && !b.s.includes(x.k) ? b.s.push(x.k) : bad++ });
  I.split('_').filter(Boolean).slice(0, 6).forEach(q => { const x = D.items.find(y => HK(y.k, 4) === q.slice(0, 4)); if (!x || !canUse(h, x.k) || b.i.includes(x.k)) return bad++; b.i.push(x.k); b.a.push((q.slice(4).match(/-|[^-]{4}/g) || []).map(y => y === '-' ? '' : y).join(',')) });
  try { b.t = decodeURIComponent(t).slice(0, 600) } catch { bad++ } bput(b, bA(b)); return [b, bad];
};
const hselB = () => hsel('bh').replace(/ selected/, '').replace(`value="${S.b.h}"`, `value="${S.b.h}" selected`);
/* ---------- kỹ năng, mô tả đầy đủ, khung nổi khi rê chuột ---------- */
// Số thật từ midwaywiki.com 28/12 cho ba tướng; tướng khác dùng đội thắng và tỉ lệ thắng Cổ vật chung
const POP = {
  LC: [["Watcher's Gaze", 77, 19], ['Treads of Ermacor', 71, 15], ['Slippers of the Abyss', 73, 9], ['Daedalus', 72, 55], ['Sabatons of Mordiggian', 72, 30], ["Ristul's Devotion", 69, 29], ['Echo Sabre', 72, 27], ['Satanic', 73, 25]],
  MC: [['Treads of Ermacor', 67, 18], ['Slippers of the Abyss', 68, 9], ['Penta-Edged Sword', 77, 8], ['Daedalus', 68, 65], ["Aghanim's Scepter", 68, 43], ['Satanic', 70, 33], ['Sabatons of Mordiggian', 70, 28], ['Echo Sabre', 66, 23]],
  KK: [['Spell Prism', 68, 15], ['Treads of Ermacor', 57, 12], ["Watcher's Gaze", 65, 8], ["Aghanim's Scepter", 59, 38], ['Daedalus', 58, 36], ["Ristul's Devotion", 58, 29], ['Octarine Core', 61, 28], ['Sabatons of Mordiggian', 60, 25]]
};
const PAIR = [['MC', 'WR', 54], ['MC', 'MS', 52.1], ['MC', 'TB', 51.5]];
const BEL = Object.fromEntries([
  ['Q', 'Quick', 'sprint', 'Chạy và đánh nhanh hơn.'],
  ['S', 'Shock', 'lightning-arc', 'Cứ 2 giây gọi một tia sét trong tầm 450: nổ bán kính 250 sau 1 giây, 140 sát thương, choáng 0,35 giây. Kèm sóng xung kích bán kính 550 làm chậm 5 đến 15%.'],
  ['B', 'Burning', 'flame', 'Để lại vệt lửa 6 giây, đốt 6,6% máu tối đa mỗi giây. Ai đứng trong 350 chịu thêm 20 sát thương mỗi giây. Chạy nhanh hơn 10%.'],
  ['F', 'Freezing', 'snowflake-1', 'Đòn đánh làm chậm 25% tốc chạy, giảm 50 tốc đánh và 50% hồi máu trong 4 giây. Khi chết để lại vùng băng bán kính 500 trong 10 giây: mất 2% máu mỗi giây và choáng 1 giây.'],
  ['M', 'Meteoric', 'meteor-impact', 'Cứ 10 giây gọi một thiên thạch: báo trước 2,5 giây, bán kính 275, mất 50% máu tối đa và choáng 1 giây.'],
  ['L', 'Flickering', 'teleport', 'Cứ 8 giây dịch chuyển ra xa 450 khi có tướng lại gần trong 500.']
].map(([k, n, i, d]) => [k, { k: 'mod-' + n.toLowerCase(), n, i, d }]));
const belTip = m => `<div class="th">${ico(m, 'b42 mod')}<h3 class="sun">${esc(m.n)}</h3></div><div class="tb"><p>${chip(m.d, m.n)}</p></div>`;
const bcalc = (b, lvl) => {
  const u = unit[b.u], agh = b.st === 4, cog = b.st === 3, min = agh ? 6 : 1, d = Math.max(min, Math.min(100, Math.round(+lvl) || 1)), iv = Math.max(0, d - 5), n = d - 1, cap = x => Math.min(90, x);
  const full = u.hp + b.hg * n, hp = cog ? (d < 4 ? full : full * (.6 + .03 * iv)) : full * (1 + .03 * iv), hp2 = cog ? (u.hp + b.hg * (n + 1)) * (d < 4 ? 1 : .4 + .03 * iv) : agh ? (u.hp + b.hg * (n + 1)) * (1 + .03 * iv) : 0;
  const ar = +u.ar + b.ag * (d - 1), mr = cap(parseInt(u.mr) + b.mg * (d - 1)), ph = cap(100 * .06 * ar / (1 + .06 * ar));
  return { agh, cog, min, d, iv, hp, hp2, ar, mr, ph, f: x => num(Math.floor(x + 1e-6)) }
};
const BCARD = b => { const u = unit[b.u], c = bcalc(b, S.bl); return `<div class="bc${b.st > 2 ? ' fin' : ''}"><a class="bi" href="#boss-${b.s}" aria-hidden="true" tabindex="-1">${ico(u, 'cap')}</a><div class="bn"><h3><a href="#boss-${b.s}">${esc(u.n)}</a></h3><p class="soft sm">${esc(b.sub) || 'Chỉ có ở Điên rồ, tính từ độ khó 6'}</p></div>
<dl><div><dt>Máu${c.cog && c.d > 3 ? ' hai pha' : ''}</dt><dd>${c.cog && c.d > 3 ? c.f(c.hp) + ' + ' + c.f(c.hp2) : c.f(c.hp) + (b.u.includes('life_stealer') ? ' × 2' : '')}</dd></div><div><dt>Giáp</dt><dd>${c.ar}</dd></div><div><dt>Kháng phép</dt><dd>${c.mr}%</dd></div></dl>
<div class="ba">${b.ab.map(a => `<span data-ab="${a.k}" tabindex="0" aria-label="${esc(a.n)}">${ico(a, 'cap')}</span>`).join('')}</div><p class="bt1">${esc(GUIDE[b.s].o)}</p></div>` };
const DPK = () => { const d = +S.bl; return `<section class="bx dpk"><p class="dfl">Độ khó <b>${d > 5 ? 'Điên rồ (Insanity) ' + (d - 5) : DIF[d - 1]}</b></p><div class="bgs">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => `<button class="bg1${x > 5 ? ' ins' : ''}" data-act="bl" data-v="${x}" aria-pressed="${x === d}" aria-label="Độ khó ${x}"><span>${x}</span></button>`).join('')}</div><div class="dfi"><button data-act="bl" data-v="${d - 1}"${d < 2 ? ' disabled' : ''} aria-label="Giảm độ khó">−</button><label class="bg1 ins${d > 10 ? ' sel' : ''}"><input data-in="bl" id="i-bl" type="text" inputmode="numeric" maxlength="3" placeholder="∞" value="${d > 10 ? d : ''}" aria-label="Nhập độ khó từ 1 đến 100"></label><button data-act="bl" data-v="${d + 1}"${d > 99 ? ' disabled' : ''} aria-label="Tăng độ khó">+</button></div></section>` };
// bảng so sánh: loại sát thương nào bị chặn ít hơn thì nên đánh loại đó, chênh dưới 5% coi như ngang nhau
const BCMP = () => `<h2>So sánh các boss</h2><p class="soft"><span>Theo độ khó đang chọn ở trên. Cột Nên đánh so phần sát thương bị giáp chặn với phần bị kháng phép chặn, chưa tính đồ và chiêu giảm giáp hay giảm kháng phép của đội.</span></p>${table(['Boss', '>Máu', '>Giáp chặn vật lý', '>Kháng phép', 'Nên đánh', 'Eldritch có thể nhận'], D.bosses.map(b => { const c = bcalc(b, S.bl), ph = Math.round(c.ph), g = ph - c.mr, u = unit[b.u];
  return [`<a class="bcn" href="#boss-${b.s}">${ico(u, 'cap')}<span>${esc(u.n)}<small>${{ 1: 'Màn 4', 2: 'Màn 9', 3: 'Màn 14, 15', 4: 'Màn bí mật' }[b.st]}${c.min > c.d || c.min > S.bl ? ', số của độ khó 6' : ''}</small></span></a>`, c.cog && c.d > 3 ? `${c.f(c.hp)} + ${c.f(c.hp2)}` : c.f(c.hp) + (b.u.includes('life_stealer') ? ' × 2' : ''), `${ph}% <small class="soft">(${c.ar} giáp)</small>`, c.mr + '%', Math.abs(g) < 5 ? '<b>Loại nào cũng được</b>' : g > 0 ? '<b class="bcp">Phép</b>' : '<b class="bcv">Vật lý</b>', b.el ? `<span class="bce">${[...b.el].map(k => `<span data-bm="${BEL[k].k}" tabindex="0" aria-label="${BEL[k].n}">${ico(BEL[k], 'md1 mod')}</span>`).join('')}</span>` : '<span class="soft">Không</span>'] }), 'stack bct')}`;
// chuyển boss trước / sau, theo thứ tự gặp trong trận; Encore đứng sau pha 1 của Cogliacci
const BNAV = k => { const L = D.bosses.flatMap(b => [[b.s, b, ''], ...(b.p2 ? [[b.s + '-2', b, '_transformed']] : [])]), i = L.findIndex(x => x[0] === k);
  const c = (x, d) => { if (!x) return '<span></span>'; const u = unit[x[1].u + x[2]]; return `<a class="bnv ${d}" href="#boss-${x[0]}" rel="${d}">${ico(u, 'cap')}<span><small>${d === 'prev' ? '‹ Boss trước' : 'Boss sau ›'}</small><b>${esc(unit[x[1].u].n)}${x[2] ? ', pha 2' : ''}</b><small>${x[2] ? 'Màn 15' : { 1: 'Màn 4', 2: 'Màn 9', 3: 'Màn 14', 4: 'Màn bí mật' }[x[1].st]}</small></span></a>` };
  return `<nav class="bnw" aria-label="Chuyển boss">${c(L[i - 1], 'prev')}${c(L[i + 1], 'next')}</nav>` };
// từ điển trang Cơ chế: [từ, nghĩa, trang, chữ của đường dẫn]
const GLOS = [
  ['Eldritch (kẻ địch)', 'Captain hoặc boss mạnh hơn bình thường, mang thêm một hiệu ứng như Shock hay Freezing. Hạ captain Eldritch thì rơi hòm.', 'run', 'Màn chơi'],
  ['Eldritch (đồ)', 'Cường hóa hoặc quà lưu niệm mạnh nhưng kèm một điểm trừ, ví dụ mất máu hay tốc chạy. Có từ Hề quậy.', 'augments', 'Cường hóa'],
  ['Encore', 'Cogliacci đứng dậy đánh tiếp pha 2 ngay sau khi gục, từ Hề mặt nạ trở lên.', 'boss-cogliacci-the-puppet-king-2', 'Cách đánh pha 2'],
  ['Điên rồ (Insanity)', 'Từ độ khó 6 trở lên, tăng mãi không có điểm dừng. Mở sau khi thắng Vua rối.', 'comps', 'Đội hình'],
  ['Màn bí mật', 'Trận gặp Aghanim, chỉ có ở Điên rồ, khoảng 25% số lượt chơi.', 'boss-aghanim-the-apex-mage', 'Aghanim'],
  ['Cổ vật', 'Món riêng của Midway, mạnh hơn đồ thường. Phải gặp công thức ở shop rồi ghép từ nguyên liệu.', 'items', 'Vật phẩm'],
  ['Quà lưu niệm', 'Món đổi cách hoạt động của tướng hoặc chiêu, nhiều món chỉ dành cho một tướng.', 'souvenirs', 'Quà lưu niệm'],
  ['Cường hóa', 'Gắn vào món đồ để tăng chỉ số hoặc tăng sức mạnh một chiêu. Có bốn bậc.', 'augments', 'Cường hóa'],
  ['Thanh tẩy', 'Dùng Augment Cleanser lên cường hóa Eldritch. Cường hóa thường bị nhiễm thì mất phần Eldritch, còn cường hóa Eldritch hoàn toàn thì bị phá hủy.', 'augments', 'Cường hóa'],
  ['Ghim', 'Giữ một món trong shop để mua sau. Ưu đãi ngắn hạn không ghim được.', '', ''],
  ['Ưu đãi ngắn hạn', 'Ô riêng trong shop, luôn giảm giá, bỏ qua là mất.', '', ''],
  ['Mục tiêu phụ', 'Nhiệm vụ thêm trong màn, mỗi chặng một lần. Làm xong thì cứu được một NPC.', 'round-7', 'Sáu loại'],
  ['Captain', 'Quái mạnh dẫn đầu mỗi đợt, có chiêu riêng.', 'run', 'Danh sách captain'],
  ['Màn phụ', 'Trò chơi nhỏ sau chặng 1 và chặng 2, chết ở đây không mất mạng.', 'round-5', 'Màn phụ 1'],
  ['Hậu trường', 'Chỗ nghỉ và mua đồ giữa hai màn, nơi gặp các NPC.', 'backstage', 'Hậu trường'],
  ['Bánh răng', 'Tiền giữ lại sau mỗi lượt chơi, dùng để mở tướng và mua điểm nâng cấp.', 'tree', 'Cây nâng cấp'],
  ['Baby Roshan', 'Phần thưởng khi thắng Vua rối bằng đủ 31 tướng.', 'progress', 'Tiến độ']];
// đội hình: tướng đã mở, loại sát thương theo các bộ đồ gợi ý, và gợi ý tướng
const cokey = L => L.filter(Boolean).slice().sort().join(), cosame = L => { const k = cokey(L); return teams.some(x => cokey(x.c) === k) };
// đọc mã đội: nhận mã hai chữ, hoặc tên tướng nằm trong đoạn chữ dán vào
const coread = t => { const A = [...new Set((t.toUpperCase().match(/(?<![A-Z])[A-Z]{2}(?![A-Z])/g) || []).filter(k => hero[k]))]; if (A.length > 1 || A.length && t.trim().length < 4) return A.slice(0, 4); const q = ' ' + fold(t) + ' '; return D.heroes.map(h => [q.indexOf(fold(h.n)), h.c]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 4) };
const cown = h => !!h.f || won.has(h.c) || got.has('h:' + h.c);
const CDT = { V: ['Vật lý', 'dV'], P: ['Phép', 'dP'], B: ['Tùy bộ đồ', 'dT'], H: ['Thiên hỗ trợ', 'soft'] };
const cdt = h => { const L = [...(RB[h.c] || []), ...(RB2[h.c] || [])].map(x => x[2]), a = L.includes('a'), m = L.includes('m'); return a && m ? 'B' : a ? 'V' : m ? 'P' : 'H' };
const CSUG = (T, miss, all) => { const avg = D.heroes.reduce((n, h) => n + h.w, 0) / D.heroes.length, K = T.map(cdt), noP = T.length && !K.some(k => k === 'P' || k === 'B'), noV = T.length && !K.some(k => k === 'V' || k === 'B'), lc = T.some(h => h.c === 'LC');
  return D.heroes.filter(h => !T.includes(h) && (all || cown(h))).map(h => { const R = h.ro.filter(r => miss.includes(r)), n = D.comps.filter(c => c[0].includes(h.c) && T.every(t => c[0].includes(t.c))).length, k = cdt(h), W = []; let p = (h.w - avg) * .5 + R.length * 3 + Math.min(n, 4) * 1.2;
    if (R.length) W.push('Bù ' + R.map(r => RO[r].toLowerCase()).join(', ')); if (n && T.length) W.push(`Có mặt cùng đội bạn trong ${n} đội mạnh`); if (lc && h.lc) { p += (h.lc - 54) * .35; if (h.lc >= 56) W.push(`Đi với Legion Commander thắng ${pc(h.lc)}`) }
    if (noP && (k === 'P' || k === 'B')) { p += 1.5; W.push('Thêm sát thương phép') } else if (noV && (k === 'V' || k === 'B')) { p += .8; W.push('Thêm sát thương vật lý') } if (W.length < 2) W.push(`Tỉ lệ thắng ${pc(h.w)}`); return [h, p, W.slice(0, 3)] }).sort((a, b) => b[1] - a[1]).slice(0, 5) };
const CDMG = T => { const K = T.map(cdt), v = K.filter(k => k === 'V' || k === 'B').length, p = K.filter(k => k === 'P' || k === 'B').length;
  const row = (t, st) => { const c = bcalc(D.bosses.find(b => b.st === st && !b.u.includes('life_stealer')), S.bl), a = Math.round(c.ph), g = a - c.mr, w = Math.abs(g) < 5 ? '' : g > 0 ? 'P' : 'V', ok = !w || (w === 'P' ? p : v) > 0;
    return [t, `${a}%`, `${c.mr}%`, !w ? 'Loại nào cũng được' : w === 'P' ? '<b class="bcp">Phép</b>' : '<b class="bcv">Vật lý</b>', !v && !p ? '<b class="dn">Thiếu người gây sát thương</b>' : ok ? `<b class="up">Có ${w ? w === 'P' ? p : v : Math.max(v, p)} người</b>` : `<b class="dn">Chưa có ai đánh ${w === 'P' ? 'phép' : 'vật lý'}</b>`] };
  return `<div class="cod">${T.map((h, i) => `<span>${av(h, 's')}${esc(h.n)} <b class="${CDT[K[i]][1]}">${CDT[K[i]][0]}</b></span>`).join('')}</div>${DPK()}${table(['Boss', '>Giáp chặn vật lý', '>Kháng phép chặn', 'Nên đánh', 'Đội bạn'], [row('Boss màn 4', 1), row('Boss màn 9', 2), row('Cogliacci', 3)], 'stack')}<p class="soft sm" style="margin-top:10px"><span>Loại sát thương xếp theo các bộ đồ gợi ý ở trang từng tướng. Chưa tính đồ và chiêu giảm giáp, giảm kháng phép.</span></p>` };
// hướng dẫn chi tiết của boss (FIGHT trong diagrams.js)
// Cogliacci: số tính sẵn cho đúng độ khó đang chọn. Dưới 50% máu ở độ khó 1-3 boss mạnh lên một bậc nên cộng hai nửa riêng
const KNUM = (b, p2, d, up) => { const i = Math.min(d - 1 + !!up, 5), A = bcalc(b, d), N = bcalc(b, d + 1), X = p2 ? [[A.hp2, N]] : d < 4 ? [[A.hp / 2, A], [A.hp2 / 2, N]] : [[A.hp, A]], sum = g => X.reduce((a, [h, c]) => a + h / g(c), 0), k3 = x => num(Math.round(x / 1000) * 1000);
  const whip = 2100 + 200 * i, bike = 1820 + 260 * i, wheel = 1500 + 100 * i, keep = m => num((Math.floor(Math.max(whip * (1 - m), bike / 1.6, wheel) / 50) + 1) * 50), out = m => (3000 / ((3000 * (31 + 2 * i) / 100 + 120 + 10 * i) * (1 - m))).toFixed(1).replace('.', ',') + ' giây';
  const L = [['Sát thương cần để hạ', p2 ? 'Riêng pha 2, đội chưa có đồ trừ giáp hay giảm kháng phép.' : d < 4 ? 'Cả trận, đội chưa có đồ trừ giáp hay giảm kháng phép. Đã tính phần mạnh lên dưới 50% máu.' : 'Riêng pha 1, đội chưa có đồ trừ giáp hay giảm kháng phép.', [['Thuần', k3(sum(() => 1))], ['Phép', k3(sum(c => 1 - c.mr / 100))], ['Vật lý', k3(sum(c => 1 - c.ph / 100))]]],
    ['Máu nên giữ', 'Đủ sống qua một đòn mạnh nhất khi có ít nhất 10 giáp. Roi có ba nhát, trúng hai nhát liền vẫn chết.', [['25% kháng phép', keep(.25)], ['45% trở lên', keep(.45)]]],
    ['Đứng ngoài vùng sáng sống được', 'Với tướng 3.000 máu, không hồi máu. Mất theo phần trăm nên mua thêm máu gần như không giúp, kháng phép mới có ích.', [['25% kháng phép', out(.25)], ['45%', out(.45)], ['60%', out(.6)]]],
    ['Khác', '', [['Kháng hiệu ứng của boss', 20 + 10 * i + '%'], ['Lao xe khi bạn có 10 giáp', num(Math.round(bike / 1.6))], ['Lao xe khi bạn có 20 giáp', num(Math.round(bike / 2.2))], ...(p2 ? [['Đứng trọn một đám lửa tím', num((700 + 50 * i) * 3.5)]] : []), ['Máu hộp cứu đồng đội', num(28000 + 2000 * d)], ['Giá một mạng', num(Math.min(800, 400 + 100 * d)) + ' vàng']]]];
  return KBOX(d, `${p2 ? ', đã tính pha 2 mạnh hơn một bậc' : up ? ', lúc boss dưới 50% máu' : ''}. Chưa cộng phần chiêu mạnh dần khi dùng lại.`, L) };
// Aghanim: file game chỉ có số chiêu tới bậc 6, hệ số 1,15 ở độ khó 8 đo từ thương và tia trong trận
const ANUM = (b, d) => { const k = 1 + .075 * Math.min(2, d - 6), A = bcalc(b, d), N = bcalc(b, d + 1), k3 = x => num(Math.round(x / 1000) * 1000), sum = g => A.hp / 2 / g(A) + A.hp2 / 2 / g(N), hit = x => num((Math.floor(x * k / 50 + 1e-6) + 1) * 50), out = m => (1 / (.45 * k * (1 - m))).toFixed(1).replace('.', ',') + ' giây';
  return KBOX(d, d === 6 ? '. Số chiêu lấy từ file game.' : `. Từ Điên rồ 2 chiêu đau hơn số trong file game, nên sát thương ở đây là ước tính${d > 8 ? ', lấy theo độ khó 8, thực tế có thể cao hơn' : d === 8 ? ' theo trận đã đo' : ''}.`, [['Sát thương cần để hạ', 'Cả đội cộng lại, chưa có đồ trừ giáp hay giảm kháng phép. Đã tính phần mạnh lên dưới 50% máu.', [['Thuần', k3(sum(() => 1))], ['Phép', k3(sum(c => 1 - c.mr / 100))], ['Vật lý', k3(sum(c => 1 - c.ph / 100))]]],
    ['Máu nên giữ', 'Đủ sống sau một lần trúng.', [['Thương, 25% kháng phép', hit(2400)], ['Thương, 45%', hit(1760)], ['Dộng trượng, 25%', hit(3675)], ['Dộng trượng, 45%', hit(2695)], ['Một mảnh tinh thể', hit(3250)]]],
    ['Đứng trong tia sống được', 'Tính từ đầy máu. Tia mất theo phần trăm nên thêm máu không giúp, chỉ kháng phép mới có ích.', [['25% kháng phép', out(.25)], ['45%', out(.45)], ['60%', out(.6)]]],
    ['Khác', '', [['Choáng khi trúng thương', '2,5 giây'], ['Choáng khi bị dộng trượng', '7 giây'], ['Tốc chạy để bỏ xa tia', 'trên 420'], ['Số cổng golem', '8'], ['Giá một mạng', '800 vàng']]]]) };
// boss người máy: đòn đau nhất [chiêu, dòng số liệu, tên hiện] và số riêng của từng con
const MHIT = {
  'mechanical-messiah': [[['nether_blast', 'Sát thương mỗi vụ nổ', 'Nether Blast'], ['decrepify', 'Sát thương đạn', 'Decrepify Waves']], [['Ngắt Life Drain cần', '2.000 sát thương'], ['Phá một trụ', '4 phát đánh']]],
  'maelrawns-fabrication': [[['gush', 'Sát thương', 'Gush'], ['ravage', 'Sát thương', 'Ravage'], ['backstroke', 'Sát thương', 'Backstroke'], ['anchor_smash', 'Sát thương', 'Anchor Smash']], [['Phá mỏ neo', '3 đòn']]],
  'toothy-toothums-mk2-teethy-teethums': [[['infest', 'Sát thương nổ', 'Infest nổ'], ['infest_ally', 'Sát thương nổ', 'Infest Partner nổ'], ['swipe', 'Sát thương khi nổi điên', 'Swipe lúc nổi điên']], []],
  'construct-of-ethreain': [[['chain_frost_linear', 'Sát thương', 'Linear Chain Frost'], ['icicle_bomb', 'Sát thương nổ', 'Icicle Bomb']], [['Phá cột băng', '4 đòn']]],
  'rogue-replica': [[['cleaving_strike', "Sát thương khi God's Strength", "Cleaving Strike lúc God's Strength"], ['cleave_wave', 'Sát thương', 'Cleave Wave'], ['storm_hammer', 'Sát thương', 'Storm Hammer']], []],
  'elemental-mimictron': [[['agi_adaptive_strike', 'Sát thương', 'Adaptive Strike'], ['tidal_wave', 'Sát thương sóng', 'Tidal Wave'], ['str_waveform', 'Sát thương', 'Waveform']], []]
};
const BHIT = (b, d, mr, ph) => MHIT[b.s][0].map(([k, l, n]) => { const a = b.ab.find(x => x.k.endsWith('automaton_' + k)), L = a.r.find(x => x[0] === l)[1]; return [n, Math.round(L[Math.min(d - 1, L.length - 1)] * (a.t === 'Vật lý' ? ph : mr))] });
const MNUM = (b, d) => { const [H, X] = MHIT[b.s], c = bcalc(b, d), two = b.u.includes('life_stealer'), hp = c.hp * (two ? 2 : 1), P = hp / (1 - c.mr / 100), V = hp / (1 - c.ph / 100), r1 = x => num(Math.round(x / 100) * 100), r2 = x => num(Math.ceil(x / 5) * 5);
  return KBOX(d, d > 5 ? '. File game chỉ ghi số chiêu tới độ khó 5.' : '.', [['Sát thương cần để hạ', `${two ? 'Tính cả hai con. ' : ''}Đội chưa có đồ trừ giáp hay giảm kháng phép.`, [['Thuần', r1(hp)], ['Phép', r1(P)], ['Vật lý', r1(V)]]],
    ['Cần mỗi giây để kịp giờ', 'Trận có 120 giây. Thực tế nên cao hơn, vì có lúc phải né và không đánh được.', [['Phép, cả đội', r2(P / 120)], ['Phép, mỗi người', r2(P / 480)], ['Vật lý, cả đội', r2(V / 120)], ['Vật lý, mỗi người', r2(V / 480)]]],
    ['Trúng một đòn mất', 'Khi bạn có 25% kháng phép và 10 giáp.', BHIT(b, d, .75, .625).map(h => [h[0], num(h[1]) + ' máu'])],
    ['Khác', '', [...(two ? [['Một con nổi điên khi mất', num(Math.round(c.hp * .3)) + ' máu']] : []), ...X, ['Eldritch khi còn 50% máu', d > 3 ? 'Có' : 'Không'], ['Giá một mạng', num(Math.min(800, 400 + 100 * d)) + ' vàng']]]]) };
// bấm vào ảnh boss để đổi sang boss khác, giữ nguyên độ khó
const BSW = (b, u) => `<details class="bsw"><summary aria-label="Chọn boss khác" title="Chọn boss khác"><span class="bi">${ico(u, 'cap')}</span><em>Đổi boss</em></summary><nav aria-label="Chọn boss">${[[1, 'Màn 4'], [2, 'Màn 9'], [3, 'Hồi kết'], [4, 'Boss ẩn']].map(([n, t]) => `<div><b>${t}</b>${D.bosses.filter(x => x.st === n).map(x => `<a href="#boss-${x.s}"${x === b ? ' aria-current="page"' : ''}>${ico(unit[x.u], 'cap')}<span>${esc(unit[x.u].n)}</span></a>`).join('')}</div>`).join('')}</nav></details>`;
const HSW = h => `<details class="bsw hpck"><summary aria-label="Chọn tướng khác" title="Chọn tướng khác">${av(h, 'l hh')}<em>Đổi tướng</em></summary><nav aria-label="Chọn tướng">${HSO().map(G => `<div><b class="atc">${ATI(G[0].a)}${AT[G[0].a]}</b><div>${G.map(x => `<a href="#hero-${slug(x.n)}"${x === h ? ' aria-current="page"' : ''}>${av(x)}<span>${esc(x.n)}</span></a>`).join('')}</div></div>`).join('')}</nav></details>`;
document.addEventListener('click', e => { document.querySelectorAll('.bsw[open]').forEach(x => { if (!x.contains(e.target) || e.target.closest('.bsw a')) x.open = false }) });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const x = document.querySelector('.bsw[open]'); if (x) { x.open = false; x.querySelector('summary').focus() } } });
// tướng hợp từng boss: [nên cần gì, [[tướng, vì sao]], [cần cân nhắc]]. Danh sách dựa trên các trang hướng dẫn, lý do đối chiếu với chiêu và chỉ số
const BHR = {
  'mechanical-messiah': ['Người dồn được sát thương nhanh để ngắt Life Drain, và người đánh nhanh để phá trụ. Boss chỉ gây sát thương phép.', [['SN', 'Boss đi rất chậm nên bắn được gần cả trận, tầm xa phá trụ an toàn'], ['LN', 'Dồn sát thương phép lớn cùng lúc, đủ sức ngắt hút máu'], ['GY', 'Vừa chạy vừa bắn nhiều mục tiêu, né Nether Blast mà vẫn đánh được trụ']], ['AX', 'Đỡ đòn bằng giáp gần như vô ích vì boss gây sát thương phép.']],
  'maelrawns-fabrication': ['Người đánh được khi đang di chuyển, và người giải hiệu ứng cho đồng đội.', [['LC', 'Press The Attack giải làm chậm và khống chế cho đồng đội'], ['GY', 'Vừa né khe Ravage vừa bắn, không phải đứng yên'], ['LN', 'Đánh từ xa, dồn hết chiêu ngay sau khi Ravage qua']], null],
  'toothy-toothums-mk2-teethy-teethums': ['Một người nhiều giáp đứng trước, còn lại đánh từ xa. Hai con gây sát thương vật lý là chính.', [['TB', 'Reactive Armor cộng giáp mỗi lần bị đánh, đứng trước rất lâu'], ['LC', 'Đứng trước được, lại hồi máu cho người vừa trúng Infest'], ['HW', 'Làm chậm và chạy nhanh, dẫn con nổi điên chạy vòng'], ['VN', 'Sát thương theo thời gian giúp hạ máu hai con đều nhau']], null],
  'construct-of-ethreain': ['Tay dài, vì boss đứng trên bệ và đổi chỗ xa. Có thêm người hồi máu cho lúc bị đóng băng.', [['SN', 'Tầm đánh dài nhất, boss đổi bệ vẫn bắn tới'], ['MU', 'Đánh từ xa bằng phép, chọn chỗ đứng lệch hướng cầu băng'], ['LG', 'Hồi máu và cho cả đội kháng làm chậm, đỡ hẳn sau Hypothermia'], ['LC', 'Press The Attack giải làm chậm cho người sắp trúng cầu băng']], null],
  'rogue-replica': ["Tay dài hoặc người nhiều giáp. Nhát chém vật lý gấp đôi sát thương khi boss bật God's Strength.", [['GY', 'Bắn khi đang chạy, luôn đứng ngoài tầm chém 500'], ['VN', "Đánh từ xa, độc vẫn trừ máu lúc phải lùi vì God's Strength"], ['HW', 'Cơ động, giữ khoảng cách dễ'], ['TB', 'Nhiều giáp nhờ Reactive Armor, là người cận chiến chịu nhát chém tốt nhất']], ['UR', "Cận chiến thuần phải bỏ boss suốt lúc God's Strength."]],
  'elemental-mimictron': ['Đội có chiêu dễ né, vì boss chép chiêu của chính bạn.', [['SN', 'Boss gần như đứng yên khi trở lại hình Morphling, tha hồ bắn'], ['LG', 'Hồi máu, tăng tốc chạy cho cả đội né vòng hồng'], ['MC', 'Bám boss nhanh sau mỗi lần nó lướt, chia khiên cho đồng đội']], ['CM', 'Freezing Field bị chép là một vùng băng rất rộng. Ghostship của Kunkka và Homing Missile của Gyrocopter cũng phiền.', 'KK', 'GY']],
  'cogliacci-the-puppet-king': ['Sát thương phép hoặc thuần. Boss có 65 giáp trở lên nên đánh thường rất yếu nếu không có đồ trừ giáp.', [['MU', 'Pierce the Veil biến đòn đánh thành sát thương phép, bỏ qua giáp'], ['TB', 'Chakram và Whirling Death gây sát thương thuần, không bị giáp hay kháng phép chặn'], ['VN', 'Độc vẫn trừ máu lúc phải bỏ đánh để né'], ['LG', 'Hồi máu và tăng tốc chạy cho cả đội né bánh xe'], ['LC', 'Tỉ lệ thắng cao nhất, giải hoảng sợ và làm chậm cho đồng đội']], ['SN', 'Đánh thường, chỉ mạnh khi đội có đồ trừ giáp.', 'GY']],
  'aghanim-the-apex-mage': ['Tướng chạy nhanh hoặc có chiêu lướt. Giáp và kháng phép của boss đều rất cao nên sát thương thuần có lợi.', [['TB', 'Sát thương thuần, Timber Chain kéo ra khỏi tia và thương'], ['WR', 'Windrun tăng tốc chạy, bỏ xa tia, rồi bắn từ xa'], ['MR', 'Leap nhảy ra khỏi vùng thương và tăng tốc chạy 5 giây'], ['VS', 'Dissimilate và Astral Step đổi chỗ liên tục'], ['LC', 'Tốc chạy gốc 325, cao nhất trong 31 tướng']], ['CM', 'Tốc chạy gốc chỉ 280, rất khó chạy thoát tia nếu thiếu đồ cơ động.', 'IV']]
};
const BHB = b => { const [n, L, x] = BHR[b.s], a = c => `<a class="ch" href="#hero-${slug(hero[c].n)}">${ico(hero[c], 'av xs ' + hero[c].a)}${esc(hero[c].n)}</a>`; return `<h2>Tướng hợp với boss này</h2><p><span>${esc(n)}</span></p><div class="bhx">${L.map(([c, w]) => `<a href="#hero-${slug(hero[c].n)}">${av(hero[c])}<span><b>${esc(hero[c].n)}</b><small>${esc(w)}</small></span></a>`).join('')}</div>${x ? `<p class="soft sm bhy"><span><b>Cân nhắc:</b> ${[x[0], ...x.slice(2)].map(a).join(' ')} ${esc(x[1])}</span></p>` : ''}<p class="soft sm"><span>Đây là gợi ý, không phải điều bắt buộc. Tướng nào cũng hạ được boss nếu né tốt.</span></p>` };
const KBOX = (d, note, L) => `<div data-live><h2>Số cần nhớ ở ${esc(d > 5 ? 'Điên rồ ' + (d - 5) : DIF[d - 1].split(' (')[0])}</h2><p class="soft"><span>Theo độ khó ${d} đang chọn ở đầu trang${note}</span></p><div class="kns">${L.map(([t, p, R]) => `<section class="bx"><h3>${t}</h3><dl>${R.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>${p ? `<p class="soft sm">${p}</p>` : ''}</section>`).join('')}</div></div>`;
const FGT = (F, d, u, items, nums = '') => { const c = t => chip(f4(t), u.n), R = F.r[+S.frl] || F.r[0], XS = [].concat(F.x || []);
  return `<h2>Cách đánh</h2><p class="key">${esc(F.i)}</p><ol class="fgm${F.m.length > 4 ? ' fgm5' : ''}">${F.m.map(([t, x], i) => `<li><i>${i + 1}</i><h3>${esc(t)}</h3><p>${c(x)}</p></li>`).join('')}</ol>
${nums}${(F.lp || []).map(X => `<h2>${esc(X.n)}</h2><p class="soft"><span>${c(X.p)}</span></p>${table(X.h, X.q, 'fgl fgo')}`).join('')}${F.lp ? '<div style="height:16px"></div>' : ''}
${XS.length > 1 ? '<div class="fg2">' : ''}${XS.map(X => { const q = X.q?.find(y => y[0] === d); return `<section class="bx fgx${X.q ? '' : ' one'}"><div><h3>${esc(X.n)}</h3><p>${c(X.p)}</p><ol>${X.s.map(x => `<li>${c(x)}</li>`).join('')}</ol>${X.e ? `<p class="sm"><b>Lưu ý:</b> ${c(X.e)}</p>` : ''}</div>${X.q ? `<div>${table(X.h, X.q.map(y => [DIF[y[0] - 1], y[1], esc(y[2])]), 'fgq').replace(/<tr>/g, (n => m => X.q[n++ - 1]?.[0] === d ? '<tr class="cur">' : m)(0))}${q ? '' : `<p class="soft sm">${esc(X.u)}</p>`}</div>` : ''}</section>` }).join('')}${XS.length > 1 ? '</div>' : ''}
${F.cp ? `<h2>${esc(F.cp.n)}</h2>${table(F.cp.h, F.cp.q.map(y => y.map(c)), 'stack fgc')}<p class="soft sm" style="margin-top:10px"><span>${esc(F.cp.e)}</span> <button class="lnk2" data-act="mjp" data-v="mimc">Chọn đội</button></p>` : ''}
<div class="hbn"><h2 style="margin:0">Đánh theo vai</h2><div class="bar">${btns('frl', F.r.map((x, i) => [i, x.n]))}</div></div><p class="soft"><span>${c(R.d)}</span></p>
<div class="fgr"><section class="bx"><h3>Từng giai đoạn</h3><ol class="fgp">${R.t.map(([t, x]) => `<li><b>${esc(t)}</b><span>${c(x)}</span></li>`).join('')}</ol></section>
<div><section class="bx"><h3>${R.ln || 'Khi nào phải lùi'}</h3><ul>${R.l.map(x => `<li>${c(x)}</li>`).join('')}</ul></section><section class="bx no"><h3>Lỗi hay gặp</h3><ul>${R.e.map(x => `<li>${c(x)}</li>`).join('')}</ul></section></div>
<div><section class="bx"><h3>Lên đồ theo vai này</h3><p data-live>${c([].concat(R.g).length > 1 ? R.g.find(y => d <= y[0])[1] : R.g)}</p></section>${items}</div></div>
${F.tl ? `<h2>${esc(F.tl.n)}</h2><p class="soft">${c(F.tl.p)}</p>${table(F.tl.h, F.tl.q.map(y => y.slice(0, F.tl.h.length).map((x, i) => i === 1 && y[F.tl.h.length] ? `<b class="sun">${esc(x)}</b>` : esc(x))), 'fgl')}<p class="soft sm" style="margin-top:10px"><span>${c(F.tl.e)}</span></p>` : ''}
<h2>Phối hợp đội</h2><section class="bx fgt"><p>${c(F.tm[0])}</p><ul>${F.tm[1].map(x => `<li>${c(x)}</li>`).join('')}</ul><p class="soft sm">${c(F.tm[2])}</p></section>` };
const FGW = F => `<p class="soft sm" style="margin-top:14px"><span>${esc(F.w[0])} Nguồn: ${F.w[1].map(([t, h]) => `<a href="${h}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}.</span></p>`;
const BTILE = b => { const u = unit[b.u]; return `<a class="bt${b.st > 2 ? ' fin' : ''}" href="#boss-${b.s}"><span class="pic">${ico(u, 'cap')}<i class="pr">${{ 1: 'Màn 4', 2: 'Màn 9', 3: 'Hồi kết', 4: 'Ẩn' }[b.st]}</i></span><b>${esc(u.n)}</b></a>` };
const bHead = a => `<div class="th">${ico(a, 'abi cap')}<h3>${esc(a.n)}</h3></div>`;
const DT = { 'Phép': 'Magical', 'Vật lý': 'Physical', 'Thuần': 'Pure' };
const bBody = (a, lv = L => `<b>${L.map(f4).join(' / ')}</b>`) => { const c = a.t ? 'd' + a.t[0] : '', row = ([l, v]) => [l, /^Sát thương(?! cần)/.test(l) && c ? `<span class="dm ${c}">${lv(v)}</span>` : lv(v)]; return `<ul class="kv">${kv([['Cách dùng', a.b], ['Loại sát thương', a.t ? `<b class="${c}">${a.t} (${DT[a.t]})</b>` : 'Không gây sát thương trực tiếp']])}</ul><p>${chip(f4(a.d), a.n)}</p>${HOW[a.k.slice(14)] ? `<p class="how"><b>Cách né</b>${chip(f4(HOW[a.k.slice(14)]), a.n)}</p>` : ''}<ul class="kv nu">${kv([['Chuẩn bị', a.w && lv(a.w) + ' giây'], ['Vận chiêu', a.ch && lv(a.ch) + ' giây'], ...a.r.map(row)])}</ul>${a.cd ? `<div class="cs"><span title="Hồi chiêu">${ico('hourglass', 'xi')}${lv(a.cd)}&nbsp;giây</span></div>` : ''}` };
// chiêu nguy hiểm nhất của từng boss, chọn theo sát thương và khống chế trong file game
const MUST = new Set('pugna_automaton_life_drain pugna_automaton_nether_blast tidehunter_automaton_ravage tidehunter_automaton_gush life_stealer_automaton_infest life_stealer_automaton_swipe lich_automaton_chain_frost_linear lich_automaton_icicle_bomb sven_automaton_cleaving_strike sven_automaton_storm_hammer morphling_automaton_agi_adaptive_strike morphling_automaton_str_waveform cogliacci_wheel_of_wonder cogliacci_unicycle_move aghanim_shard_attack aghanim_staff_beams'.split(' ')), mus = a => MUST.has(a.k.slice(14));
const bsort = L => [...L.filter(mus), ...L.filter(a => !mus(a))], WIDE = matchMedia('(min-width:701px)'), BOP = new Set(); // BOP: thẻ đang mở số liệu trên điện thoại
WIDE.addEventListener('change', () => { if (hero && /^#boss-/.test(location.hash)) keep(show) });
document.addEventListener('toggle', e => { const k = e.target.dataset?.bn; if (k && !WIDE.matches) e.target.open ? BOP.add(k) : BOP.delete(k) }, true);
const bCard = (a, lv, sg) => { const c = a.t ? 'd' + a.t[0] : '', how = HOW[a.k.slice(14)], row = ([l, v]) => [l, /^Sát thương(?! cần)/.test(l) && c ? `<span class="dm ${c}">${lv(v)}</span>` : lv(v)];
  const N = kv([['Chuẩn bị', a.w && lv(a.w) + ' giây'], ['Vận chiêu', a.ch && lv(a.ch) + ' giây'], ...a.r.map(row), ['Hồi chiêu', a.cd && lv(a.cd) + ' giây'], ['Cách dùng', a.b]]);
  return `<article class="ac bac${mus(a) ? ' mst' : ''}" id="ab-${a.k}"><div><div class="th">${ico(a, 'abi cap')}<div><h3>${esc(a.n)}</h3><p class="bat">${mus(a) ? '<b class="mstg">Phải né</b>' : ''}${a.t ? `<span class="${c}">${a.t} (${DT[a.t]})</span>` : '<span>Không gây sát thương trực tiếp</span>'}</p></div></div>${sg ? `<dl class="fgs"><div><dt>Dấu hiệu</dt><dd>${esc(sg[0])}</dd></div>${sg[1] ? `<div><dt>Thời gian né</dt><dd>${esc(sg[1])}</dd></div>` : ''}</dl>` : ''}${how ? `<p class="how"><b>Cách né</b>${chip(f4(how), a.n)}</p>` : ''}<p>${chip(f4(a.d), a.n)}</p></div><details class="bnm" data-bn="${a.k}"${WIDE.matches || BOP.has(a.k) ? ' open' : ''}><summary>Số liệu</summary><ul class="kv nu">${N}</ul></details></article>` };
// Mimictron: chiêu chép từ đội, chọn tối đa 4 tướng để chỉ xem chiêu có thể gặp
const MIM = (b, d) => { const T = S.mt, L = b.mo.map(([c, n, l]) => [c, n, l.length ? l[Math.min(d - 1, l.length - 1)] : '']).filter(x => !T.length || T.includes(x[0])).sort((x, y) => (+y[2] || 0) - (+x[2] || 0));
  return `<h2 id="mimc">Chiêu nó có thể chép từ đội bạn</h2><p class="soft"><span>Nó hóa thành một tướng trong đội và dùng chiêu của tướng đó. Chọn tối đa 4 tướng của đội để chỉ xem chiêu có thể gặp. Số bên phải là sát thương mỗi lần trúng ở độ khó đang chọn, chiêu đau nhất xếp trước.</span></p><div class="hb" role="group" aria-label="Chọn tướng trong đội">${['str', 'agi', 'int', 'uni'].map(a => `<div>${D.heroes.filter(x => x.a === a).sort((x, y) => y.runs - x.runs).map(x => `<button data-act="mtog" data-v="${x.c}" data-ht="${x.c}" aria-pressed="${T.includes(x.c)}" aria-label="${esc(x.n)}"${T.length && !T.includes(x.c) ? ' class="dim"' : ''}>${av(x)}</button>`).join('')}</div>`).join('')}</div><div class="bar"><b>Đội: ${T.length}/4</b><button data-act="mtog" data-v=""${T.length ? '' : ' disabled'}>Bỏ chọn</button></div>
<div class="mcg">${L.map(([c, n, x]) => `<a href="#hero-${slug(hero[c].n)}">${av(hero[c])}<span><b>${esc(n)}</b><small>${esc(hero[c].n)}</small></span><i>${x ? num(+x) : 'Không rõ'}</i></a>`).join('')}</div>` };
const bossTip = b => { const u = unit[b.u]; return `<div class="th">${ico(u, 'b42 cap')}<div><h3>${esc(u.n)}</h3><span class="soft">${esc(b.sub || 'Boss ẩn')}</span></div></div><div class="tb"><dl class="bs"><div><dt>Máu</dt><dd>${num(u.hp)}</dd></div><div><dt>Sức đánh</dt><dd>${+u.dm[1] ? u.dm[0] + '–' + u.dm[1] : 'Bằng chiêu'}</dd></div><div><dt>Giáp</dt><dd>${u.ar}</dd></div><div><dt>Kháng phép</dt><dd>${parseInt(u.mr)}%</dd></div><div><dt>Tốc chạy</dt><dd>${u.ms === '0' ? 'Đứng yên' : u.ms}</dd></div></dl></div>` };
const NPCR = () => NPCL ??= [...NPC2.map(x => [x[0], 1, 'Tới khi bạn cứu', x[1]]), ...NPC.map(x => [x[0], 0, x[1], x[2]])].map(([n, g, w, d]) => ({ s: slug(n), k: 'npc-' + (n === 'Automaton Bristleback' ? 'bristleback-nguoi-may' : slug(n)), n, i: 'drama-masks', g, w, d })); let NPCL;
const npl = ([n, ...L]) => [`<a href="#npc-${slug(n)}">${esc(n)}</a>`, ...L];
const npcTip = x => `<div class="th">${ico(x, 'b42 npi')}<div><h3>${esc(x.n)}</h3><span class="soft">${esc(x.w)}</span></div></div><div class="tb"><p>${esc(NPCD[x.s].d)}</p><ul class="npo">${NPCD[x.s].o.map(o => `<li>${esc(o[0])}</li>`).join('')}</ul></div>`;
const npcs = (L = NPCR()) => `<div class="npcs">${L.map(x => `<a class="np${x.g ? ' vip' : ''}" href="#npc-${x.s}" data-np="${x.k}">${ico(x, 'np1 npi')}${esc(x.n)}</a>`).join('')}</div>`;
const itBy = s => D.items.find(x => slug(x.n) === s) || SPEC.find(x => slug(x.n) === s || slug0(x.n) === s);
const hbar = (act, cur) => `<div class="hb" role="group" aria-label="Lọc theo tướng">${['str', 'agi', 'int', 'uni'].map(a => `<div>${D.heroes.filter(x => x.a === a).sort((x, y) => y.runs - x.runs).map(x => `<button data-act="${act}" data-v="${x.c}" data-ht="${x.c}" aria-pressed="${cur === x.c}" aria-label="${esc(x.n)}"${cur && cur !== x.c ? ' class="dim"' : ''}>${av(x)}</button>`).join('')}</div>`).join('')}</div>`;
const topH = i => `<span class="tph">${(i.top || []).map(([c, w]) => `<a href="#hero-${slug(hero[c].n)}" title="${esc(hero[c].n)}">${av(hero[c], 's')}${w}%</a>`).join('')}</span>`;
let USE = {}; // tướng dùng được món: có trong kho shop, hoặc là nguyên liệu của món trong kho
const canUse = (c, k) => { if (!USE[c]) { const U = USE[c] = new Set(), go = x => { if (U.has(x)) return; U.add(x); item[x]?.q.forEach(r => r.forEach(go)) }; D.items.forEach(i => { if (i.h.includes(c)) go(i.k) }) } return USE[c].has(k) };
const SP = (g, k, n, c, i, t, f, w, b2, top) => ({ sp: 1, g, k, n, c, i, d: f, f: [[t, f]], s: [], q: [], h: [], a: 0, p: 0, cd: '', w: w || 0, b2, top });
const SPEC = [
  SP('gear', 'gear_1', 'Cường hóa Thường', 500, 'cog', '', 'Bậc thấp nhất, ra nhiều nhất: khoảng 61% số cường hóa trong shop. Kéo vào ô trống của vật phẩm để dùng.'),
  SP('gear', 'gear_2', 'Cường hóa Lạ', 1000, 'cog', '', 'Chiếm 30% số cường hóa trong shop.'),
  SP('gear', 'gear_3', 'Cường hóa Hiếm', 1600, 'cog', '', 'Chiếm 8% số cường hóa trong shop.'),
  SP('gear', 'gear_4', 'Cường hóa Huyền thoại', 2400, 'cog', '', 'Chiếm khoảng 1% số cường hóa trong shop, cơ hội tăng dần tới khi ra.'),
  SP('gear', 'gear_5', 'Cường hóa Cổ đại', 0, 'cog', '', 'Bậc 5, trên Huyền thoại. Không ra trong shop, chỉ có nhờ nâng cấp.'),
  SP('gear', 'gear_div', 'Cường hóa Thần thánh', 0, 'cog', '', 'Bậc 6, trên Cổ đại.'),
  SP('gear', 'gear_imm', 'Cường hóa Bất tử', 0, 'cog', '', 'Bậc cao nhất, từ cấp 7 trở lên.'),
  SP('gear', 'gear_6', 'Cường hóa Eldritch', 0, 'bleeding-eye', '', 'Xuất hiện từ Hề quậy trở lên. Trừ chỉ số của bạn, kể cả khi món đồ nằm trong ba lô. Có thể chiếm riêng một ô hoặc bám vào cường hóa thường.'),
  SP('spec', 'fragile_egg', 'Fragile Egg', 0, 'easter-egg', 'Nội tại: Fragile', 'Giảm 25% mọi lượng hồi máu bạn nhận. Vỡ nếu bạn chết. Giữ tới sau boss kế tiếp rồi mang về cho Eggmund để nhận thưởng.'),
  SP('spec', 'scroll_of_aghanim', 'Scroll of Aghanim', 0, 'tied-scroll', 'Dùng: Consume', "Có hiệu ứng nâng cấp của Aghanim's Shard trong 3 màn."),
  SP('spec', 'tome_of_aghanim', 'Tome of Aghanim', 0, 'spell-book', 'Dùng: Consume', "Có hiệu ứng nâng cấp của Aghanim's Scepter trong 3 màn.", 2.3, 3584, [['LC', 5], ['SN', 1], ['KK', 1]]),
  SP('spec', 'unwavering_condition', 'Unwavering Condition', 0, 'devil-mask', 'Nội tại: Unwavering', 'Máu tối đa không vượt quá 1.800.', 37.9, 160923, [['SN', 38], ['LN', 39], ['LC', 42]]),
  SP('spec', 'augment_extractor', 'Augment Extractor', 500, 'auto-repair', 'Dùng: Extract', 'Tháo một cường hóa khỏi ô và trả về túi đồ. Kéo món này lên cường hóa đã gắn.'),
  SP('spec', 'augment_cleanser', 'Augment Cleanser', 625, 'soap', 'Dùng: Cleanse', 'Tẩy Eldritch. Cường hóa thường mất phần Eldritch, cường hóa hoàn toàn Eldritch thì bị hủy.'),
  SP('spec', 'augment_upgrader', 'Augment Upgrader', 1500, 'upgrade', 'Dùng: Upgrade', 'Chọn một cường hóa để nâng lên một bậc.'),
  SP('spec', 'augment_duplicator', 'Augment Duplicator', 3125, 'duality', 'Dùng: Duplicate', 'Chọn một cường hóa để nhân đôi.')
];
const heTip = h => `<div class="th">${av(h, 'hh')}<div><h3>${esc(h.n)}</h3><span class="cog">${h.f ? 'Miễn phí' : GI('coin') + '100 bánh răng'}</span></div></div><div class="tb"><div class="abs">${abOf(h.c).map(a => `<span class="ak">${ico(a, h.a)}${a.y ? `<kbd>${a.y}</kbd>` : ''}${agB(a)}</span>`).join('')}</div><dl class="tst"><div><dt>Tỉ lệ thắng</dt><dd class="${h.w > WR.avg ? 'up' : 'dn'}">${pc(h.w.toFixed(1))}${wrAr(h)}</dd></div><div><dt>Tỉ lệ chọn</dt><dd>${pc((h.runs / WR.n * 100).toFixed(1))}</dd></div><div><dt>Giờ thắng</dt><dd>${h.tm}</dd></div></dl></div>`;
const mates = c => {
  const L = (c === 'LC' ? D.heroes.filter(h => h.lc).map(h => [h.c, h.lc]) : [['LC', hero[c].lc], ...PAIR.filter(p => p.includes(c)).map(p => [p[0] === c ? p[1] : p[0], p[2]])]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => [x[0], x[1].toFixed(1), 'khi đi đôi']);
  for (const [T, w] of [...D.comps].sort((a, b) => b[1] - a[1])) if (T.includes(c)) for (const x of T) if (L.length < 4 && x !== c && !L.some(y => y[0] === x)) L.push([x, w.toFixed(1), 'trong đội 4 người']);
  return L
};
let RX; // tên tướng và món đồ trong câu thành liên kết có ảnh, mỗi tên một lần
const chip = (t, self) => {
  RX ??= new RegExp('(?<![\\p{L}\\d])(' + [...new Set([...D.items.filter(i => i.n.length > 4), ...D.heroes, ...D.abilities.filter(a => a.n.length > 4)].map(o => esc(o.n)))].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ the /gi, ' [Tt]he ')).join('|') + ')(?![\\p{L}\\d])', 'gu');
  const seen = new Set([esc(self).toLowerCase()]), pg = location.hash.match(/^#hero-(.+)$/)?.[1]; if (pg) seen.add(pg.replace(/-/g, ' ')); 
  return esc(t).replace(/(?<![\p{L}\d&#])[+−]?\d[\d.,/]*(?:%|(?<=\d))/gu, m => { const e = m.match(/[.,/]+$/)?.[0] || ''; return `<span class="n">${e ? m.slice(0, -e.length) : m}</span>${e}` })
    .replace(/sát thương (phép|vật lý|thuần)/g, (_, a) => `sát thương <span class="d${{ 'phép': 'P', 'vật lý': 'V', 'thuần': 'T' }[a]}">${a}</span>`)
    .split(' | ').map(p => p.replace(RX, k => { const l = k.toLowerCase(); return seen.has(l) ? k : (seen.add(l), chipOf(k)) })).join('<br>')
};
const chipOf = k => {
  const l = k.toLowerCase(), f = x => esc(x.n).toLowerCase() === l, i = D.items.find(f), h = !i && D.heroes.find(f), a = !i && !h && D.abilities.find(f);
  if (i) return `<a class="ch" href="#item-${slug(i.n)}">${ico(i, 'xs ' + ik(i))}${k}</a>`; if (h) return `<a class="ch" href="#hero-${slug(h.n)}">${ico(h, 'av xs ' + h.a)}${k}</a>`;
  return a ? `<a class="ch" data-ab="${a.k}" href="#hero-${slug(hero[a.h].n)}">${ico(a, 'xa ' + hero[a.h].a)}${k}</a>` : k
};
const kv = L => L.filter(x => x[1]).map(([a, b]) => `<li><span>${esc(a)}:</span> ${b}</li>`).join('');
const cost = o => `${o.cd && o.cd !== '0' ? `<span title="Hồi chiêu">${ico('hourglass', 'xi')}${esc(o.cd).replace(/\.0$/, '')} giây</span>` : ''}${o.mp || o.mc ? `<span class="mn" title="Mana">${ico('water-drop', 'xi')}${esc(o.mp || o.mc)} mana</span>` : ''}${o.cr ? `<span title="Tầm dùng">${ico('target-shot', 'xi')}tầm ${esc(o.cr)}</span>` : ''}`;
const abHead = a => `<div class="th"><span class="ak">${ico(a, 'abi ' + hero[a.h].a)}${a.y ? `<kbd>${a.y}</kbd>` : ''}${agB(a)}</span><h3>${esc(a.n)}</h3>${a.in ? '<small>Bẩm sinh</small>' : ''}${a.g ? `<small>Cần Aghanim's ${a.g}</small>` : ''}</div>`;
const abBody = a => `<ul class="kv">${kv([['Cách dùng', a.b], ['Tác dụng lên', a.a], ['Sát thương', a.t && `<b class="d${a.t[0]}">${a.t}</b>`], ['Xuyên miễn hiệu ứng xấu', a.p], ['Hóa giải được', a.x]])}</ul><p${a.m ? ' class="vi"' : ''}>${chip(a.d, a.n)}</p><ul class="kv nu">${kv(a.s.map(([l, v]) => [l, `<b>${esc(v)}</b>`]))}</ul>${a.cd || a.mp || a.cr ? `<div class="cs">${cost(a)}</div>` : ''}${a.sc ? `<div class="sx"><b>Aghanim's Scepter</b><p>${chip(a.sc, a.n)}</p></div>` : ''}${a.sh ? `<div class="sx"><b>Aghanim's Shard</b><p>${chip(a.sh, a.n)}</p></div>` : ''}`;
// bản gọn ở trang tướng: mô tả, hồi chiêu và nâng cấp hiện sẵn, thông số bấm mới mở
const abShort = a => `<p class="abt">${[a.b, a.t && `Sát thương <b class="d${a.t[0]}">${a.t}</b>`].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p><p${a.m ? ' class="vi"' : ''}>${chip(a.d, a.n)}</p>${a.cd || a.mp || a.cr ? `<div class="cs">${cost(a)}</div>` : ''}${a.s.length || a.a || a.p || a.x ? `<details class="abd" data-nk${S.abx ? ' open' : ''}><summary>Thông số</summary><ul class="kv nu">${kv(a.s.map(([l, v]) => [l, `<b>${esc(v)}</b>`]))}</ul><ul class="kv">${kv([['Tác dụng lên', a.a], ['Xuyên miễn hiệu ứng xấu', a.p], ['Hóa giải được', a.x]])}</ul></details>` : ''}${a.sc ? `<div class="sx"><b>Aghanim's Scepter</b><p>${chip(a.sc, a.n)}</p></div>` : ''}${a.sh ? `<div class="sx"><b>Aghanim's Shard</b><p>${chip(a.sh, a.n)}</p></div>` : ''}`;
const HSO = () => ['str', 'agi', 'int', 'uni'].map(a => D.heroes.filter(x => x.a === a).sort((x, y) => x.n.localeCompare(y.n)));
const HSTRIP = c => { const L = HSO().flat(), i = L.findIndex(x => x.c === c), at = k => L[(k + L.length) % L.length], go = (x, t, l) => `<a class="hsn" href="#hero-${slug(x.n)}" aria-label="${l}: ${esc(x.n)}">${t}</a>`; return `<nav class="hsp" aria-label="Chuyển tướng"><a class="hsa" href="#heroes">Tất cả</a>${go(at(i - 1), '‹', 'Tướng trước')}<div class="hsl">${HSO().map((G, n) => `<span class="hg${n}">${G.map(x => `<a href="#hero-${slug(x.n)}" aria-label="${esc(x.n)}"${x.c === c ? ' aria-current="page"' : ''}>${av(x)}</a>`).join('')}</span>`).join('')}</div>${go(at(i + 1), '›', 'Tướng sau')}</nav>` };
// các bộ của Trợ lý, chia theo thứ tự mua
/* ---------- Dota 2 thường: tướng, chiêu, vật phẩm. Dữ liệu ở data/d2, dựng bằng data/d2/build.txt ---------- */
const D2C = {}, d2get = k => {
  if (D2C[k]?.d) return D2C[k].d; if (D2C[k]) return; D2C[k] = {};
  fetch(`data/d2/${k}.json`).then(r => r.ok ? r.json() : Promise.reject()).then(d => { D2C[k].d = d; if (/^#dota-/.test(location.hash) || k === 'heroes' || k === 'items') { if (/^#(dota-|heroes|items|hero-|item-)/.test(location.hash)) keep(show); if (!$('qr').hidden) res(1) } }).catch(() => { if (/^#dota-/.test(location.hash)) { D2C[k].err = 1; keep(show) } setTimeout(() => delete D2C[k], 4000) })
};
const D2W = (t, k) => page(t, '', `<p class="soft">${D2C[k]?.err ? 'Chưa tải được dữ liệu. Hãy thử tải lại trang.' : 'Đang tải dữ liệu Dota 2…'}</p>`);
// thanh chọn Midway / Dota 2. a = [mã, tên trong địa chỉ] khi đứng ở trang chi tiết; bên kia không có thì không hiện
const D2B = (w, on, a) => {
  let m = '#' + w, d = '#dota-' + w;
  if (a) { m = a[1] && `#${w}-${a[1]}`; const X = on ? 1 : d2get(w === 'hero' ? 'heroes' : 'items'), k = a[0].replace(/^dc_/, '').replace(/_[2-5]$/, ''); d = on || X && (w === 'hero' ? X.h.some(h => h.k === k) : X.i[k]) ? `#dota-${w}-${k}` : ''; if (!m || !d) return on ? `<nav class="bar d2b" aria-label="Chế độ"><a class="btn" href="#${w === 'hero' ? 'heroes' : 'items'}">Midway of Madness</a><a class="btn" href="#dota-${w === 'hero' ? 'heroes' : 'items'}" aria-current="true">Dota 2</a></nav>` : '' }
  return `<nav class="bar d2b" aria-label="Chế độ"><a class="btn" href="${m}"${on ? '' : ' aria-current="true"'}>Midway of Madness</a><a class="btn" href="${d}"${on ? ' aria-current="true"' : ''}>Dota 2</a></nav>`
};
const D2T = (h, w, on) => h.replace(/<div class="w[^>]*>/, m => m + D2B(w, on));
// hình: có sẵn trong wiki thì dùng luôn, không thì lấy từ máy chủ ảnh của dota2.com; không có hình thì hiện chữ đầu
const dini = n => esc(n.split(/[\s-]+/).filter(x => /^[A-Za-z]/.test(x)).map(x => x[0]).slice(0, 2).join('').toUpperCase() || '?');
const dimg = (p, c, n, alt) => window.claude ? `<span class="ic dtx ${c}" aria-hidden="true">${dini(n)}</span>` : `<span class="ic ph ${c}" aria-hidden="true"><img src="${VCD}${p}.png" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="${alt ? `if(!this.dataset.f){this.dataset.f=1;this.src='${VCD}${alt}.png'}else ` : ''}{this.parentNode.classList.add('dtx');this.replaceWith('${dini(n)}')}"></span>`;
const D2P = (h, c) => { const x = D.heroes.find(y => y.k === h.k); return x ? ico(x, 'av ' + c) : dimg('heroes/' + h.k, 'av ' + c.replace(/\b(str|agi|int|uni)\b/, ''), h.n) };
const D2G = (k, c) => { const i = D2C.items?.d?.i[k], x = i && pitem(i.n); return x ? ico(x, ik(x) + ' ' + c) : dimg('items/' + k, 'itm ' + c, i?.n || k) };
const D2M = a => a.mi || !(a.in || a.sb || a.g);
const D2AI = (a, h, c, n) => { if (a.in && !n) return '<span class="ic abi inn" aria-hidden="true"><img src="img/innate.webp" alt=""></span>'; const x = hero && window.claude && D.abilities.find(y => y.n === a.n && hero[y.h].k === h); return x ? ico(x, 'abi ' + c) : dimg('abilities/' + a.k, 'abi', a.n) };
const D2R = { Carry: 'Carry', Support: 'Hỗ trợ', Nuker: 'Dồn sát thương', Disabler: 'Khống chế', Jungler: 'Đi rừng', Durable: 'Chống chịu', Escape: 'Thoát thân', Pusher: 'Đẩy trụ', Initiator: 'Mở giao tranh' }, d2n = x => String(x).replace('.', ','), D2D = d => d.split('-').reverse().join('/');
const D2S = X => `<p class="soft sm d2s"><span>Số liệu theo file game Dota 2 ngày ${D2D(X.d)}, cùng nguồn với <a href="https://www.dota2.com/heroes?l=vietnamese">dota2.com</a>. Đây là Dota 2 thường, trong Midway có thể khác.</span></p>`;
const D2HL = () => {
  const X = d2get('heroes'); if (!X) return D2T(D2W('Tướng Dota 2', 'heroes'), 'heroes', 1);
  const q = fold(S.dq), L = X.h.filter(h => (!q || (q.length < 3 ? [2, 3, 0, 1, 5].includes(srk(fold(h.n), d2al(h), q)) : srk(fold(h.n), d2al(h), q) >= 0)) && (S.df2 === 'all' || S.df2 === 'ml' && h.ml || S.df2 === 'rg' && !h.ml || h.ro.some(r => r[0] === S.df2)));
  const cell = h => `<a href="#dota-hero-${h.k}"><span class="pic">${D2P(h, h.a)}${D.heroes.some(x => x.k === h.k) ? '<i class="dmw" title="Có trong Midway of Madness">Midway</i>' : ''}</span><b>${esc(h.n)}</b></a>`;
  return D2T(hw(page(`${X.h.length} tướng Dota 2`, 'Chỉ số, kỹ năng và cây tiềm năng của Dota 2 thường. Bấm một tướng để xem.', `<div class="bar"><input data-in="dq" id="i-dq" type="search" placeholder="Lọc tên tướng" value="${esc(S.dq)}" aria-label="Lọc tướng Dota 2"></div>
<div class="bar fl">${btns('df2', [['all', 'Tất cả'], ['ml', 'Cận chiến'], ['rg', 'Đánh xa'], ...Object.entries(D2R).filter(([k]) => k !== 'Jungler')])}</div>
${L.length ? Object.entries(AT).map(([a, t]) => { const G = L.filter(h => h.a === a); return G.length ? `<h2 class="at">${ATI(a)}${t} <span class="soft sm">${G.length} tướng</span></h2><div class="hg d2g">${G.map(cell).join('')}</div>` : '' }).join('') : '<p>Không có tướng nào khớp. Thử bỏ bớt bộ lọc.</p>'}${D2S(X)}`)), 'heroes', 1)
};
const d2p = t => t.split('\n').map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');
const d2kv = L => L.map(([l, v, w]) => `<li><span>${esc(l)}:</span> <b>${esc(v)}</b>${w ? ` <small class="d2w">${w === 'sc' ? 'Scepter' : 'Shard'}</small>` : ''}</li>`).join('');
const d2cost = a => `${cost(a)}${a.ch ? `<span title="Số lượt dùng">${esc(a.ch[0])} lượt${a.ch[1] ? `, hồi ${esc(a.ch[1])} giây` : ''}</span>` : ''}`;
const D2VD = () => VCD.replace('/images/', '/videos/'), D2X = {};
// tướng cử động như dota2.com: video nền trong suốt của Valve. Safari chỉ trong suốt với .mov, trình duyệt khác với .webm. Ảnh tĩnh đứng thay tới khi video chạy
const D2AN = h => matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData ? '' : `<video src="${D2VD()}heroes/renders/${h.k}.${'GestureEvent' in window ? 'mov' : 'webm'}" muted autoplay loop playsinline preload="auto" tabindex="-1" aria-hidden="true" disablepictureinpicture onplaying="this.parentNode.classList.add('rvid')" onerror="this.parentNode.classList.remove('rvid');this.remove()"></video>`;
const D2TI = W => [...W.ab.filter(a => D2M(a) && !a.in).map(a => ({ id: a.k, a })), ...W.ab.filter(a => a.sb && a.k.startsWith('invoker_')).map(a => ({ id: a.k, a })),
  ...[['sh', 'Shard'], ['sc', 'Scepter']].map(([id, n], i) => { const a = W.ab.find(x => x.k === W.up[i]), f = (x, y) => (y === a) - (x === a); return a && { id, n, a, G: W.ab.filter(x => x.g === n).sort(f), U: W.ab.filter(x => x[id] && x.g !== n).sort(f) } }).filter(Boolean)];
const D2TS = (h, W) => { const T = D2TI(W); return T.find(t => t.id === D2X[h.k]) || T[0] };
const d2ft = (a, w) => { const f = [['Kỹ năng', a.b], ['Tác động', a.af], ['Loại sát thương', a.t && `<i class="d${a.t[0]}">${a.t}</i>`], ['Xuyên miễn nhiễm bùa hại', a.p], ['Có thể hóa giải', a.x]].filter(x => x[1]), v = (a.s || []).filter(x => w ? x[2] === w || a.g : !x[2]);
  return `${f.length && !(w && !a.g) ? `<dl class="d2f">${f.map(([l, x]) => `<div><dt>${l}:</dt><dd>${x}</dd></div>`).join('')}</dl>` : ''}${v.length ? `<ul class="d2vl">${d2kv(v.map(x => x.slice(0, 2)))}</ul>` : ''}${(a.g || !w) && (a.cd || a.mp || a.cr || a.ch) ? `<div class="cs">${d2cost(a)}</div>` : ''}` };
const D2UI = (a, h) => a.in && !a.mi && !window.claude ? `<span class="ic ph abi" aria-hidden="true"><img src="${VCD}abilities/${a.k}.png" alt="" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='img/innate.webp';this.parentNode.classList.add('inn')"></span>` : D2AI(a, h.k, h.a, a.mi);
const d2hd = (a, h, d) => `<header class="d2ph"><span class="ak">${D2UI(a, h)}${a.y ? `<kbd>${a.y}</kbd>` : ''}</span><div><h3>${esc(a.n)}</h3><div class="d2d">${d2p(d)}</div></div></header>`;
const d2nl = a => a.nt ? `<details class="abd"><summary>Lưu ý (${a.nt.length})</summary><ul>${a.nt.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : '';
const D2PN = (t, h) => t.n ? `<p class="d2tg">Nâng cấp Aghanim's ${t.n}</p>${t.G.map(a => `<div class="d2u">${d2hd(a, h, a.d)}<div class="d2pb"><p class="d2nw">Chiêu mới, chỉ có khi đã có ${t.n}.</p>${d2ft(a, t.id)}${d2nl(a)}</div></div>`).join('')}${t.U.map(a => { const b = d2ft(a, t.id); return `<div class="d2u">${d2hd(a, h, a[t.id])}${b ? `<div class="d2pb">${b}</div>` : ''}</div>` }).join('')}`
  : (a => `<div class="d2u">${d2hd(a, h, a.d)}<div class="d2pb">${d2ft(a)}${a.sc || a.sh ? `<div class="bar d2up">${a.sc ? '<button class="btn" data-act="gods" data-v="sc">Xem nâng cấp Scepter</button>' : ''}${a.sh ? '<button class="btn" data-act="gods" data-v="sh">Xem nâng cấp Shard</button>' : ''}</div>` : ''}${d2nl(a)}${a.lo ? `<p class="d2lo">${esc(a.lo)}</p>` : ''}</div></div>`)(t.a);
const D2LD = '<svg class="d2pl" viewBox="0 0 780 200" aria-hidden="true"><circle class="l t3" cx="260" cy="129" r="65"/><circle class="l t2" cx="260" cy="129" r="65"/><circle class="l t1" cx="260" cy="129" r="65"/><circle class="r t3" cx="520" cy="129" r="65"/><circle class="r t2" cx="520" cy="129" r="65"/><circle class="r t1" cx="520" cy="129" r="65"/><circle class="l" cx="260" cy="129" r="65"/><circle class="m" cx="390" cy="129" r="65"/><circle class="r" cx="520" cy="129" r="65"/></svg>';
const D2VO = (t, h) => { const u = `${D2VD()}abilities/${h.k}/${t.n ? `${h.k}_aghanims_${t.n.toLowerCase()}` : t.a.k}`, no = window.claude, mo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<div class="d2fb${no ? '' : ' off'}">${D2P(h, 'bgp')}<span>${D2UI(t.a, h)}<b>${t.n ? "Aghanim's " + t.n : esc(t.a.n)}</b>${window.claude ? '<small>Video chiêu hiện trên trang chính</small>' : '<small>Chưa tải được video</small>'}</span></div>${no ? '' : `<video src="${u}.mp4" muted loop playsinline ${mo ? 'controls' : 'autoplay'} preload="auto" aria-label="Video ${t.n ? 'nâng cấp ' + t.n : esc(t.a.n)}"></video><span class="d2wt on ld" role="status">${D2LD}<span>Đang tải video…</span></span>`}` };
const d2vsw = (t, h) => { const o = $('d2vo'), K = [...o.querySelectorAll('video')].filter(v => v.readyState > 1).pop();
  [...o.children].forEach(e => { if (e === K) return; if (e.tagName === 'VIDEO') { e.removeAttribute('src'); e.load() } e.remove() });
  if (K) { K.className = 'ov'; K.pause() } o.insertAdjacentHTML('beforeend', D2VO(t, h)) };
const d2ve = e => { const v = e.target, o = v.parentNode; if (o?.id !== 'd2vo' || v.className === 'ov' || !v.getAttribute('src')) return; const w = o.querySelector('.d2wt'), off = () => { w.className = 'd2wt'; o.querySelector('.ov')?.remove() };
  if (e.type === 'loadeddata') off(); else if (e.type === 'playing') off(); else if (e.type === 'waiting') { if (v.currentTime > .2) w.className = 'd2wt on' }
  else if (e.type === 'loadedmetadata') setTimeout(() => { if (v.isConnected && v.paused && v.className !== 'ov') { v.controls = true; off() } }, 2500);
  else { off(); o.querySelector('.d2fb').classList.remove('off'); w.remove(); v.remove() } };
['loadedmetadata', 'loadeddata', 'playing', 'waiting', 'error'].forEach(n => document.addEventListener(n, d2ve, true));
const D2VP = (h, W) => { const c = D2TS(h, W); return `<section class="d2vp" id="d2vp"><div class="d2vl1"><div class="d2vo" id="d2vo">${D2VO(c, h)}</div><div class="d2tt" role="group" aria-label="Chọn chiêu để xem">${D2TI(W).map(t => `<button data-act="gods" data-v="${t.id}" aria-pressed="${t === c || t.id === c.id}" title="${t.n ? "Nâng cấp Aghanim's " + t.n : esc(t.a.n)}" aria-label="${t.n ? "Nâng cấp Aghanim's " + t.n : esc(t.a.n)}">${D2UI(t.a, h)}${t.n ? `<img class="d2ov" src="img/up-${t.id}.webp" alt="">` : ''}</button>`).join('')}</div></div><div class="d2pn" id="d2pn">${D2PN(c, h)}</div></section>` };
const d2pick = (v, go) => { const k = location.hash.replace('#dota-hero-', ''), h = D2C.heroes?.d?.h.find(x => x.k === k), W = h && D2C['ab-' + h.a]?.d?.[k]; if (!W || !$('d2vp')) return; const t0 = D2TS(h, W).id; D2X[k] = v; const t = D2TS(h, W);
  if (t.id !== t0) { d2vsw(t, h); $('d2pn').innerHTML = D2PN(t, h); $('d2vp').querySelectorAll('.d2tt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === t.id)) }
  if (go) $('d2dt')?.scrollIntoView({ behavior: 'instant', block: 'start' }) };
const D2H = k => {
  const X = d2get('heroes'); if (!X) return D2W('Tướng Dota 2', 'heroes');
  const i = X.h.findIndex(h => h.k === k), h = X.h[i]; if (!h) return V.none();
  const A = d2get('ab-' + h.a), W = A?.[k], at = n => X.h[(n + X.h.length) % X.h.length], x = D.heroes.find(y => y.k === k), g = h.s.map(d2n);
  const ro = Object.fromEntries(h.ro), d1 = x => d2n(+x.toFixed(1)), kv = (t, L) => `<div><h3>${t}</h3><dl>${L.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`, sd = (y, t, c) => `<a class="${c}" href="#dota-hero-${y.k}">${window.claude ? D2P(y, 'l') : `<img src="${D2VD()}heroes/renders/${y.k}.png" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`}<span><small>${t}</small><b>${esc(y.n)}</b><i>${ATI(y.a)}${y.ml ? 'Cận chiến' : 'Đánh xa'}</i></span></a>`;
  return `<div class="w d2">${D2B('hero', 1, [k, x ? slug(x.n) : ''])}<nav class="bar d2v" aria-label="Chuyển tướng"><a class="btn" href="#dota-heroes">Tất cả</a><a class="btn" href="#dota-hero-${at(i - 1).k}" aria-label="Tướng trước: ${esc(at(i - 1).n)}">‹</a><select data-dh id="i-dh" aria-label="Chọn tướng">${X.h.map(y => `<option value="${y.k}"${y === h ? ' selected' : ''}>${esc(y.n)}</option>`).join('')}</select><a class="btn" href="#dota-hero-${at(i + 1).k}" aria-label="Tướng sau: ${esc(at(i + 1).n)}">›</a></nav>
<section class="d2x${window.claude ? ' nor' : ''}"><div class="d2i"><p class="d2a1">${ATI(h.a)}${AT[h.a]}</p><h1>${esc(h.n)}</h1>${h.e ? `<p class="d2e">${esc(h.e)}</p>` : ''}${h.hy ? `<p class="d2y">${esc(h.hy).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>` : ''}<p class="sm d2bl"><a href="https://www.dota2.com/hero/${encodeURI(h.n.toLowerCase().replace(/ /g, ''))}?l=vietnamese">Đọc tiểu sử trên dota2.com</a></p>
<dl class="d2m"><div><dt>Loại tấn công</dt><dd>${h.ml ? 'Cận chiến' : 'Đánh xa'}</dd></div><div><dt>Độ phức tạp</dt><dd class="d2z" aria-label="${h.c}/3">${[1, 2, 3].map(n => `<i${n <= h.c ? ' class="on"' : ''}></i>`).join('')}</dd></div></dl></div>
<div class="d2r">${window.claude ? D2P(h, 'l hh') : `<img src="${VCD.replace('/images/', '/videos/')}heroes/renders/${h.k}.png" alt="${esc(h.n)}" referrerpolicy="no-referrer" onerror="this.remove()">${D2AN(h)}`}</div>
${W ? `<div class="d2sk"><h2>Kỹ năng</h2><div class="abs"><button data-act="d2tip" data-v="godt" data-dt="${h.a}/${k}" aria-label="Cây tiềm năng">${window.claude ? ico('family-tree', 'abi rnd tln') : dimg('icons/talents', 'abi rnd', 'Cây Tiềm').replace('talents.png', 'talents.svg')}</button>${[...W.ab.filter(a => a.in).map(a => [a, 0]), ...W.ab.filter(D2M).map(a => [a, 1])].map(([a, n]) => `<button data-act="${n && !a.in ? 'goda' : 'd2tip'}" data-v="${n ? '' : '~'}${a.k}" data-da="${h.a}/${k}/${a.k}" aria-label="${esc(a.n)}${n ? '' : ', chiêu bẩm sinh'}">${D2AI(a, k, '', n)}${n && a.y ? `<kbd>${a.y}</kbd>` : ''}</button>${n ? '' : '<i class="d2sp1"></i>'}`).join('')}</div></div>` : ''}</section>
<section class="d2bd"><div><h2>Thuộc tính</h2><div class="d2at"><div class="d2hp">${D2P(h, 'l')}<p class="hp" title="Máu và máu hồi mỗi giây">${num(h.hp)}<small>+${d1(h.hr)}</small></p><p class="mp" title="Mana và mana hồi mỗi giây">${num(h.mp)}<small>+${d1(h.mr)}</small></p></div><ul>${['str', 'agi', 'int'].map((a, n) => `<li title="${AT[a]}, tăng ${g[n]} mỗi cấp">${ATI(a)}<b>${h.b[n]}</b><small>+${g[n]}</small></li>`).join('')}</ul></div></div>
<div><h2>Vai trò</h2><ul class="d2ro">${['Carry', 'Support', 'Nuker', 'Disabler', 'Jungler', 'Durable', 'Escape', 'Pusher', 'Initiator'].map(z => `<li class="${ro[z] ? '' : 'rz'}" aria-label="${D2R[z]}: ${ro[z] || 0}/3">${D2R[z]}<i><s style="width:${(ro[z] || 0) / 3 * 100}%"></s></i></li>`).join('')}</ul></div>
<div><h2>Chỉ số</h2><div class="d2c3">${kv('Công', [['Sức đánh', h.d.join('–')], ['Nhịp đánh', d2n(h.bt) + ' giây'], ['Tầm đánh', h.g], ...(h.ml ? [] : [['Tốc độ đạn', num(h.ps)]])])}${kv('Thủ', [['Giáp', d1(h.ar)], ['Kháng phép', h.mg + '%']])}${kv('Cơ động', [['Tốc chạy', h.ms], ['Tốc độ quay', d2n(h.tr)], ['Nhìn ngày', num(h.v[0])], ['Nhìn đêm', num(h.v[1])]])}</div></div></section>
${W ? `<h2 id="d2dt" class="d2th">Chi tiết kỹ năng</h2>${D2VP(h, W)}` : `<p class="soft">${D2C['ab-' + h.a]?.err ? 'Chưa tải được kỹ năng. Hãy thử tải lại trang.' : 'Đang tải kỹ năng…'}</p>`}<nav class="d2nv" aria-label="Tướng khác">${sd(at(i - 1), 'Tướng trước', 'pv')}<a class="al" href="#dota-heroes"><i>${'<s></s>'.repeat(6)}</i>Tất cả tướng</a>${sd(at(i + 1), 'Tướng kế tiếp', 'nx')}</nav>${D2S(X)}</div>`
};
const D2TT = v => { const [t, h] = v.split('/'), L = D2C['ab-' + t]?.d?.[h]?.tl; return L && `<div class="d2tp"><h3>Cây tiềm năng</h3>${[...L].reverse().map(([l, a, b]) => `<div><span>${esc(b)}</span><b>${l}</b><span>${esc(a)}</span></div>`).join('')}</div>` };
const D2AT = v => { const [t, h, k] = v.split('/'), a = D2C['ab-' + t]?.d?.[h]?.ab.find(x => x.k === k); return a && `<div class="th"><span class="ak">${D2AI(a, h, t, a.mi)}${a.y ? `<kbd>${a.y}</kbd>` : ''}</span><h3>${esc(a.n)}</h3>${a.in ? '<small>Bẩm sinh</small>' : ''}</div><div class="tb">${d2p(a.d)}${a.s ? `<ul class="kv nu">${d2kv(a.in ? a.s : a.s.slice(0, 8))}</ul>` : ''}${a.cd || a.mp || a.cr || a.ch ? `<div class="cs">${d2cost(a)}</div>` : ''}${a.in && a.nt ? `<div class="sx"><b>Lưu ý</b><ul>${a.nt.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>` };
// mô tả đồ: dòng "## ..." là tên tác dụng
const d2sec = d => { const O = []; for (const l of d.split('\n')) { const x = l.trim(); if (!x) continue; if (x.startsWith('## ')) O.push([x.slice(3), []]); else (O.length ? O : (O.push(['', []]), O)).at(-1)[1].push(x) } return O.map(([t, L]) => `<div class="sx${/^Kích hoạt|^Bật/.test(t) ? ' on' : ''}">${t ? `<b>${esc(t)}</b>` : ''}${L.map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('') };
const d2st = i => i.st ? `<ul class="kv nu">${i.st.map(x => `<li>${esc(x).replace(/^([+-][^A-Za-zÀ-ỹ]+)/, '<b>$1</b>')}</li>`).join('')}</ul>` : '';
const D2IT = k => { const i = D2C.items?.d?.i[k]; return i && `<div class="th">${D2G(k, '')}<div><h3>${esc(i.n)}</h3>${i.c ? `<span class="sun">${num(i.c)} vàng</span>` : ''}</div></div><div class="tb">${d2st(i)}${i.d ? d2sec(i.d) : ''}${i.s ? `<ul class="kv nu">${d2kv(i.s)}</ul>` : ''}${cost(i) ? `<div class="cs">${cost(i)}</div>` : ''}${i.q ? `<p class="mix">${i.q[0].map(c => `<span>${D2G(c, 'xs')}${esc(D2C.items.d.i[c]?.n || c)}</span>`).join('')}${i.r ? `<span>Công thức ${num(i.r)}</span>` : ''}</p>` : ''}</div>` };
const D2IG = { basics: 'Phụ kiện', support: 'Hỗ trợ', weapons: 'Vũ khí', defense: 'Giáp', magics: 'Phép thuật', artifacts: 'Bảo vật', consumables: 'Tiêu hao', attributes: 'Thuộc tính', weapons_armor: 'Trang bị', misc: 'Linh tinh', secretshop: 'Cửa hàng bí mật' };
const D2IL = () => {
  const X = d2get('items'); if (!X) return D2T(D2W('Vật phẩm Dota 2', 'items'), 'items', 1);
  const q = fold(S.diq), hit = k => { const i = X.i[k]; return !q || (' ' + d2ia(k, i.n) + ' ').includes(' ' + q + ' ') || fold(i.n + ' ' + (i.d || '') + ' ' + (i.st || []).join(' ')).includes(q) }, G = Object.fromEntries(X.g);
  const cell = k => `<a class="${hit(k) ? '' : 'off'}" href="#dota-item-${k}" data-di="${k}" aria-label="${esc(X.i[k].n)}">${D2G(k, '')}</a>`, grp = g => `<section class="sg"><h3>${D2IG[g]}</h3><div>${(G[g] || []).map(cell).join('')}</div></section>`;
  const n = new Set(X.g.flatMap(x => x[1])).size;
  return `<div class="w shop d2">${D2B('items', 1)}<div class="bar sh"><h1>Vật phẩm Dota 2</h1><input data-in="diq" id="i-diq" type="search" placeholder="Lọc tên, tác dụng, chỉ số" value="${esc(S.diq)}" aria-label="Lọc vật phẩm Dota 2"></div>
<div class="sp d2sp"><section class="bx"><h2>Đồ ghép</h2><div class="sgs c3">${['basics', 'support', 'weapons', 'defense', 'magics', 'artifacts'].map(grp).join('')}</div></section></div>
<section class="bx"><h2>Nguyên liệu và đồ tiêu hao</h2><div class="sgs c5">${['consumables', 'attributes', 'weapons_armor', 'misc', 'secretshop'].map(grp).join('')}</div></section>
<section class="bx d2nt"><h2>Đồ trung lập</h2>${X.nt.map(([t, s, A, E]) => `<div class="d2n"><h3>Bậc ${t} <span class="soft sm">từ phút ${parseInt(s)}</span></h3><div class="sg"><div>${A.map(cell).join('')}</div></div><p class="soft sm">Phù phép đi kèm</p><div class="sg"><div>${E.map(cell).join('')}</div></div></div>`).join('')}</section>
<p class="soft sm"><span>${n} món trong cửa hàng. ${HOV.matches ? 'Rê chuột lên món để xem nhanh, bấm để mở trang riêng.' : 'Bấm vào món để xem chi tiết.'}</span></p>${D2S(X)}</div>`
};
const D2IF = (k, i, X, nt) => { const g = X.g.filter(x => x[1].includes(k)).map(x => x[0]), L = [];
  if (nt.length) L.push(['Loại', `Đồ trung lập bậc ${nt.join(', ')}`]); else if (g.length) L.push(['Nhóm trong cửa hàng', D2IG[g[0]]], ['Mua ở', g.includes('secretshop') ? 'Cửa hàng bí mật' : 'Cửa hàng chính']);
  if (i.c) L.push(['Giá', `${num(i.c)} vàng${i.r ? ` <small>công thức ${num(i.r)}</small>` : ''}`]); else if (g.length) L.push(['Giá', 'Miễn phí']);
  if (i.ns) L.push(['Bán lại', 'Không bán được']); else if (i.c) L.push(['Bán lại', `${num(Math.floor(i.c / 2))} vàng <small>trong 10 giây đầu hoàn đủ tiền</small>`]);
  if (i.sk) { const [m, t, b] = i.sk; L.push(['Trong kho', `Tối đa ${m} <small>thêm 1 mỗi ${t < 60 ? t + ' giây' : `${Math.floor(t / 60)} phút${t % 60 ? ' ' + t % 60 + ' giây' : ''}`}${b > 0 ? `, đầu trận có ${b}` : ''}</small>`]) }
  if (i.q) L.push(['Tháo rời', i.ds ? 'Được' : 'Không']); if (i.se) L.push(['Dùng chung', 'Cho đồng đội dùng được']);
  return L.length ? `<dl class="d2if">${L.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '' };
const D2I = k => {
  const X = d2get('items'); if (!X) return D2W('Vật phẩm Dota 2', 'items'); const i = X.i[k]; if (!i) return V.none();
  const x = pitem(i.n), up = Object.entries(X.i).filter(([, y]) => y.q?.some(r => r.includes(k))), nt = X.nt.filter(t => t[2].includes(k) || t[3].includes(k)).map(t => t[0]), R = i.q?.[Math.min(S.rw, i.q.length - 1)], nm = c => X.i[c]?.n || c;
  const row = c => `<a class="d2c" href="#dota-item-${c}" data-di="${c}">${D2G(c, '')}<span><b>${esc(nm(c))}</b>${X.i[c]?.c ? `<small>${num(X.i[c].c)} vàng</small>` : ''}</span></a>`;
  const tree = (L, f, n) => `<div class="d2q${n ? ' sub' : ''}">${L.map(c => row(c) + (X.i[c]?.q && n < 3 ? tree(X.i[c].q[0], X.i[c].r, n + 1) : '')).join('')}${f ? `<span class="d2c">${dimg('items/recipe', 'itm', 'CT')}<span><b>Công thức</b><small>${num(f)} vàng</small></span></span>` : ''}</div>`;
  return `<div class="w d2">${D2B('item', 1, [k, x ? slug(x.n) : ''])}<p><a href="#dota-items">Tất cả vật phẩm Dota 2</a></p>
<section class="bx ih"><div class="hd2">${D2G(k, 'l')}<div><h1>${esc(i.n)}</h1>${i.lo ? `<p class="d2lq">${esc(i.lo).replace(/\n/g, '<br>')}</p>` : ''}</div></div>${D2IF(k, i, X, nt)}
<div class="i2"><div>${d2st(i)}${i.d ? d2sec(i.d) : i.st ? '' : '<p class="soft">Món này không có mô tả riêng.</p>'}${i.s ? `<ul class="kv nu">${d2kv(i.s)}</ul>` : ''}${cost(i) ? `<div class="cs" style="margin-top:12px">${cost(i)}</div>` : ''}${i.nt ? `<h3 class="gh">Lưu ý</h3><ul class="d2l">${i.nt.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : ''}</div>
${R || up.length ? `<div class="tw lf">${R ? `<h3>Ghép từ</h3>${i.q.length > 1 ? `<div class="bar ways">${i.q.map((_, n) => `<button data-set="rw" data-v="${n}" aria-pressed="${R === i.q[n]}">Cách ${n + 1}</button>`).join('')}</div>` : ''}${tree(R, i.r, 0)}` : ''}${up.length ? `<h3>Ghép thành</h3><div class="d2q">${up.map(([c]) => row(c)).join('')}</div>` : ''}</div>` : ''}</div></section>${D2S(X)}</div>`
};
const HPLAY = h => {
  const B = RB[h.c], n = Math.min(S.hpb[h.c] || 0, B.length - 1), b = B[n], r = newRun(h.c, n), P = rplan(r), so = D.souvenirs.filter(x => x.h.includes(h.c)), g = so.find(x => x.n === b[1]), ab = abOf(h.c).find(x => x.n === b[0]), u = D.augments.find(a => a.h === h.c && a.a.toLowerCase() === b[0].toLowerCase());
  let old = []; const st = P.map(p => { const L = p.t.filter((k, i) => k && k !== old[i]); old = p.t; return L });
  const it = k => { const x = item[k]; return `<a class="tl" href="#item-${slug(x.n)}" data-it="${k}">${ico(x, ik(x))}<b>${esc(x.n)}</b><small>${num(x.c)}</small></a>` };
  return `<section class="bx hpl"><div class="hth"><h2>Chơi thế nào</h2><p class="soft sm">${esc(h.r)}</p></div>
<div class="hpq" role="group" aria-label="Chọn lối chơi">${B.map((x, i) => { const y = so.find(z => z.n === x[1]); const z = abOf(h.c).find(w => w.n === x[0]); return `<button data-act="hpb" data-v="${h.c}|${i}" aria-pressed="${i === n}">${z ? ico(z, h.a) : y ? ico(y, 'so') : ''}<span><b>${esc(x[0])}</b><small>${RTY[x[2]][0]}${i < 2 ? '<i>Ưu tiên</i>' : ''}</small><small>Quà hợp: ${esc(x[1])}</small></span></button>` }).join('')}</div>
<div class="hpg"><div class="hpi">${g ? `<h3 class="gh">Nếu có quà ${esc(g.n)}</h3><p>${chip(g.d, g.n)}</p>` : ''}<p class="soft sm">Hướng đồ: ${RTY[b[2]][1].toLowerCase()}.</p>${u && ab ? `<h3 class="gh">Cường hóa ưu tiên: ${esc(b[0])}</h3><ul class="hpu">${u.r.map(x => `<li>${vals(x)}</li>`).join('')}</ul>` : ''}</div>
<div class="hpo">${st.map((L, i) => L.length ? `<div><h3 class="gh">${i + 1}. ${RST[i][0]} <span class="soft sm">${RST[i][1]}</span></h3><div class="tg">${L.map(it).join('')}</div></div>` : '').join('')}</div></div>
<div class="bar hpb"><button class="btn go" data-act="hpa" data-v="${h.c}|${n}">Dùng bộ này trong Trợ lý</button><button class="btn" data-act="hpw" data-v="${h.c}|${n}">Đưa vào Xếp build</button><span class="soft sm">Bộ đồ do trang tự xếp từ kho đồ và tỉ lệ thắng từng món, không phải thống kê đội hình thật.</span></div></section>`
};
const secs = i => (i.f || [['', i.d]]).map(([t, x]) => `<div class="sx${/^Kích hoạt|^Bật/.test(t) ? ' on' : ''}">${t ? `<b>${esc(t)}</b>` : ''}<p>${chip(x, i.n)}</p></div>`).join('');
const itTip = i => `<div class="th">${ico(i, 'itm ' + ik(i))}<div><h3>${esc(i.n)}</h3>${i.c ? `<span class="sun">${num(i.c)} vàng</span>` : ''}${i.b2 ? ` <span class="soft">thắng ${pc(i.w.toFixed(1))}, ghép ${num(i.b2)} lần</span>` : ''}</div></div><div class="tb">${i.s.length ? `<ul class="kv nu">${i.s.map(x => `<li>${esc(x).replace(/^(\+\S+)/, '<b>$1</b>')}</li>`).join('')}</ul>` : ''}${i.f || i.d ? secs(i) : ''}${cost(i) ? `<div class="cs">${cost(i)}</div>` : ''}${i.q.length ? `<p class="mix">${i.q[0].map(k => `<span>${ico(item[k], 'xs ' + ik(item[k]))}${esc(item[k].n)}</span>`).join('')}</p>` : ''}</div>`;
/* ---------- Patch: dữ liệu ở data/patch, chỉ tải bản đang xem ---------- */
const pvh = v => v.replace('.', '-'); let PIX = null, PNW = null, PLT = null; const PDT = {};
const pget = k => {
  if (PDT[k]?.d) return PDT[k].d; if (PDT[k]) return; PDT[k] = {};
  fetch(`data/patch/${k}.json?v=f9f74f50fe`).then(r => r.ok ? r.json() : Promise.reject()).then(d => { PDT[k].d = d; if (k === 'index') PIX = d; if (k === 'news') PNW = d; if (k === 'latest') { PLT = d; TICK(); NBG(); if (/^#patch-(news|midway)/.test(location.hash)) keep(show) } else if (/^#patch/.test(location.hash)) keep(show) }).catch(() => { PDT[k].err = 1; if (/^#patch/.test(location.hash)) keep(show) })
};
const phero = n => D.heroes.find(h => h.n === n), pitem = n => D.items.find(i => i.n === n), PAR = { u: ['up', '▲', 'Mạnh lên'], d: ['dn', '▼', 'Yếu đi'], c: ['pcg', '●', 'Đổi'] };
const prow = r => r.length === 2 ? `<li class="tx">${esc(r[1])}</li>` : `<li><span class="${PAR[r[4]][0]}" title="${PAR[r[4]][2]}" aria-label="${PAR[r[4]][2]}">${PAR[r[4]][1]}</span><span>${esc(r[1])}</span><span class="ov"><s>${esc(r[2])}</s> → <b>${esc(r[3])}</b></span></li>`;
// hình của bản vá: tướng, chiêu, đồ, quái không có trong Midway lấy thẳng từ máy chủ ảnh của dota2.com; không tải được thì tự ẩn (trang trên Claude chặn ảnh ngoài nên bỏ qua)
const VCD = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/';
const vimg = (p, c, f) => window.claude ? '' : `<span class="ic ph ${c}" aria-hidden="true"><img src="${VCD}${esc(p)}.png" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="${f ? `if(!this.dataset.f){this.dataset.f=1;this.src='${VCD}icons/innate_icon.png'}else ` : ''}this.parentNode.remove()"></span>`;
const vabi = (u, a) => { const I = pget('icons') || { x: {}, n: [] }, k = I.x[u]?.[a] || u + '_' + a.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); return vimg('abilities/' + k, 'pta', I.n.includes(k)) };
const punit = ([t, u, n, R, c], v) => {
  const h = t === 'h' && phero(n), i = t === 'i' && pitem(n), G = new Map(); R.forEach(r => { G.has(r[0]) || G.set(r[0], []); G.get(r[0]).push(r) });
  const hd = h ? `<a href="#hero-${slug(n)}">${av(h)}<h3>${esc(n)}</h3></a>` : i ? `<a href="#item-${slug(n)}">${ico(i, ik(i))}<h3>${esc(n)}</h3></a>` : n ? `<div class="ptx">${u ? vimg(t === 'h' ? 'heroes/' + u : t === 'i' ? 'items/' + u : 'units/' + u, t === 'i' ? 'pti' : 'av') : ''}<h3>${esc(n)}</h3></div>` : '';
  return `<article class="ptu">${hd ? `<div class="ptn">${hd}</div>` : ''}${[...G].map(([a, L]) => { const x = a && h && D.abilities.find(y => y.h === h.c && y.n === a); return `${a ? `<h4>${x ? ico(x, 'pta') : t === 'h' && u ? vabi(u, a) : ''}${esc(a)}</h4>` : ''}<ul>${L.map(prow).join('')}</ul>` }).join('')}${c ? `<p class="soft sm">${R.length ? 'Thêm ' : ''}${c} thay đổi về cách hoạt động, <a href="https://www.dota2.com/patches/${v}?l=vietnamese">xem bản gốc</a>.</p>` : ''}</article>`
};
const PBODY = (v, P, X) => {
  const q = fold(S.pq || ''), f = S.pf || 'a', mw = S.pm2, T = { g: 'Thay đổi chung', i: 'Vật phẩm', c: 'Quái rừng và đơn vị', h: 'Tướng' };
  if (!X[2] && !X[3]) return `<p>File game không có ghi chú của bản này, vì Valve công bố nó trên một trang riêng. <a href="https://www.dota2.com/patches/${v}?l=vietnamese">Xem bản gốc</a>.</p>`;
  const U = P.u.filter(x => (f === 'a' || (f === 'o' ? x[0] === 'g' || x[0] === 'c' : x[0] === f)) && (!mw || x[0] === 'h' && phero(x[2]) || x[0] === 'i' && pitem(x[2])) && (!q || fold(x[2] + ' ' + x[3].map(r => r[0] + ' ' + r[1]).join(' ')).includes(q)));
  return `<div class="bar"><input data-in="pq" id="i-pq" type="search" placeholder="Lọc tướng, đồ, chiêu" value="${esc(S.pq || '')}" aria-label="Lọc trong bản vá">${btns('pf', [['a', 'Tất cả'], ['h', 'Tướng'], ['i', 'Vật phẩm'], ['o', 'Khác']])}<button data-act="pmw" aria-pressed="${!!mw}">Chỉ tướng và đồ có trong Midway</button></div>
<p class="soft sm ptl"><span class="up">▲</span> mạnh lên <span class="dn">▼</span> yếu đi <span class="pcg">●</span> chỉnh lại. Số liệu là của Dota 2 thường, trong Midway có thể khác.</p>
${P.s && f === 'a' && !q && !mw ? `<h2>Điểm chính</h2><div class="pts">${P.s.map(([t, L]) => `<section class="bx"><h3>${t}</h3><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div>` : ''}
${['g', 'h', 'i', 'c'].map(t => { const L = U.filter(x => x[0] === t); return L.length ? `<h2>${T[t]}${t === 'g' ? '' : ` <span class="soft sm">${L.length}</span>`}</h2><div class="ptg${t === 'g' ? ' one' : ''}">${L.map(x => punit(x, v)).join('')}</div>` : '' }).join('') || '<p>Không có mục nào khớp.</p>'}`
};
const NKD = { m: 'Midway', b: 'Bản vá', f: 'Sửa lỗi' };
// dòng thời gian: tin và bản vá cùng đợt nằm chung một mục. n = tin, p = bản vá Dota, m = bản vá Midway
const PNEWS = () => {
  if (!PNW) { pget('news'); return '<p class="soft">Đang tải…</p>' } if (!PLT) pget('latest');
  const q = fold(S.nq || ''), f = S.nf || 'a', had = new Set(PNW.map(x => x[2])), old = Math.min(...PNW.map(x => +dkey(x[0]))), by = (a, b) => dkey(b.y) - dkey(a.y);
  const row = v => PIX.find(x => x[0] === v), ok = x => (f === 'a' || (f === 'm' ? x.w : f === 'b' ? x.p || x.m : x.n && !x.p)) && (!q || fold([x.y, x.p && 'bản vá ' + x.p[0], x.m && x.m.t + x.m.L().flat().join(' ').replace(/<[^>]+>/g, ' '), ...(x.n ? [x.n[1], x.n[5], ...x.n[4].flatMap(g => [g[0], ...g[1]])] : [])].join(' ')).includes(q));
  const M = [...PNW.filter(x => x[6] === 'm').map(n => ({ y: n[0], n, w: 1 })), ...MPS().map(m => ({ y: m.y, m, w: 1 }))].filter(ok).sort(by), R = [...PNW.filter(x => x[6] !== 'm').map(n => ({ y: n[0], n, p: n[2] && row(n[2]) })), ...PIX.filter(p => !had.has(p[0]) && dkey(p[1]) >= old).map(p => ({ y: p[1], p }))].filter(ok).sort(by);
  let op = q ? 3 : 1; const isN = x => SWAS && (x.n && dkey(x.n[0]) > SWAS.n || x.p && dkey(x.p[1]) > SWAS.p || x.m && dkey(x.m.y) > SWAS.m), cnt = p => `${[[p[4], 'tướng'], [p[5], 'vật phẩm'], [p[2] + p[3], 'thay đổi']].filter(y => y[0]).map(([a, b]) => num(a) + ' ' + b).join(', ')}`;
  const hd = (x, k, l, t, d) => `<span class="nwd">${x.y}</span><span class="nwk">${l}</span><span class="nwt"><b>${esc(t)}${isN(x) ? ' <i class="nwm">Mới</i>' : ''}</b><small>${esc(d)}</small></span>`;
  const art = x => {
    if (!x.n) return x.p ? `<a class="nw1 nwa nk-b" href="#patch-${pvh(x.p[0])}">${hd(x, 'b', 'Bản vá', 'Bản ' + x.p[0], cnt(x.p))}</a>` : `<a class="nw1 nwa nk-m" href="#patch-midway">${hd(x, 'm', 'Midway', 'Bản cân bằng', x.m.t)}</a>`;
    const [, t, v, n, G, tom, k] = x.n;
    return `<details class="nw1 nk-${k}"${op-- > 0 ? ' open' : ''}><summary>${hd(x, k, NKD[k], t, tom)}</summary>${x.p ? `<a class="nwp" href="#patch-${pvh(v)}"><b>Bản vá ${v}</b><span>${cnt(x.p)}</span><i>Xem số liệu ›</i></a>` : ''}${G.map(([g, l]) => `<h3>${esc(g)}</h3><ul>${(q ? [...l].sort((a, b) => fold(b).includes(q) - fold(a).includes(q)) : l).map(y => `<li${q && fold(y).includes(q) ? ' class="hit"' : ''}>${chip(y, "")}</li>`).join('')}</ul>`).join('')}<p class="soft sm">${n ? `Bài gốc có khoảng ${n} mục.` : 'Bài gốc chỉ dẫn tới ghi chú bản vá.'}</p></details>`
  };
  const tl = L => { let mo = ''; return `<div class="nwl">${L.map(x => { const m = x.y.slice(3), h = m !== mo ? `<h3 class="nwo">Tháng ${m.replace(/^0/, '')}</h3>` : ''; mo = m; return h + art(x) }).join('')}</div>` };
  return `<div class="bar"><input data-in="nq" id="i-nq" type="search" placeholder="Tìm tướng, đồ, nội dung" value="${esc(S.nq || '')}" aria-label="Tìm trong tin cập nhật">${btns('nf', [['a', 'Tất cả'], ['m', 'Midway'], ['b', 'Bản vá'], ['f', 'Chỉ sửa lỗi']])}</div>
${M.length ? `<h2>Midway of Madness</h2>${tl(M)}` : ''}${R.length ? `<h2>Dota 2</h2>${tl(R)}` : ''}${M.length + R.length ? '' : '<p>Không có tin nào khớp.</p>'}<p class="soft ptold"><a href="#patch">Các bản vá cũ hơn</a> · <a href="https://www.dota2.com/news/updates?l=vietnamese">Đọc đầy đủ trên dota2.com</a></p>`
};
// dấu "Mới": nhớ trên máy ngày mới nhất đã xem của từng loại. Lần đầu mở trang thì coi như đã xem hết. SWAS = mốc lúc vừa mở trang
let SWAS = null;
const NBG = () => {
  if (!PLT) return; const mx = (...a) => String(Math.max(0, ...a.filter(Boolean).map(d => +dkey(d)))), c = { n: mx(PLT.nw?.d?.[0], PLT.nw?.m?.[0]), p: mx(PLT.d), m: mx(MPS()[0].y) };
  let s = LS.get('mom-seen'); if (!s || !s.n) { s = c; LS.set('mom-seen', s) } SWAS ||= { ...s };
  const h = location.hash.slice(1), hit = h === 'patch-news' ? 'npm' : h === 'patch-midway' ? 'm' : h === 'patch' || h === 'patch-' + pvh(PLT.v) ? 'p' : '';
  if ([...hit].some(k => c[k] > s[k])) { s = { ...s }; for (const k of hit) s[k] = c[k]; LS.set('mom-seen', s) }
  const nw = k => c[k] > s[k], any = nw('n') || nw('p') || nw('m'), put = (e, on) => { if (!e) return; let b = e.querySelector('.nwm'); if (on && !b) { b = document.createElement('i'); b.className = 'nwm'; b.textContent = 'Mới'; e.append(b) } else if (!on) b?.remove() };
  const a = document.querySelector('.tabs a[href="#patch"]'); put(a, any); put(a?.closest('.ng')?.querySelector('.ngb'), any);
  document.querySelectorAll('.ptt a').forEach(e => put(e, nw({ '#patch': 'p', '#patch-news': 'n', '#patch-midway': 'm' }[e.hash])))
};
const PMID = () => MPS().map((c, i) => `<section class="bx"><h2>${esc(c.y)}: ${esc(c.t)}</h2><ul>${c.L().map(([a, b]) => `<li>${a} ${b}</li>`).join('')}${c.own ? `<li>Cũng mạnh lên: ${["Imperator's Regalia", 'Autocannon', 'Restless Round', 'Rocket Rig'].map(sch).join(' ')}</li>` : ''}${c.own && !i ? '<li>Từ 17/12 tới 27/12 không có bản cân bằng nào khác được ghi nhận.</li>' : ''}</ul></section>`).join('');
// dòng chữ chạy: mỗi tướng, món đồ một thay đổi đầu tiên của bản vá mới nhất
const PTK = () => PLT ? PLT.u.map(([t, u, n, R]) => { const r = R[0], h = t === 'h' && phero(n), i = t === 'i' && pitem(n), a = r[0] ? esc(r[0]) + ': ' : ''; return [h ? hch(h.c) : i ? ich(n) : n || 'Chung', r.length === 2 ? a + esc(r[1]) : `${a}${esc(r[1])} ${esc(r[2])} → <b class="${PAR[r[4]][0]}">${esc(r[3])}</b>${R.length > 1 ? ` <i>+${R.length - 1}</i>` : ''}`] }) : [];
const gsz = () => { for (const k of got) if (k[1] !== ':') return true; return false }; // đã đánh dấu quà lưu niệm nào chưa
const PBAR = (n, m) => `<div class="gpb" role="progressbar" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${n}"><i style="width:${n / m * 100}%"></i></div>`;
const GBT = (k, n, big) => `<button class="${big ? 'btn ' : ''}gbt" data-act="got" data-v="${k}" aria-pressed="${got.has(k)}"${gotR ? '' : ' disabled'}${big ? '' : ` aria-label="Đã có ${esc(n)}"`}>${big ? got.has(k) ? '✓ Đã có, bấm để bỏ' : 'Đánh dấu đã có' : '✓'}</button>`;
const GROW = L => { const n = L.filter(x => got.has(x.k)).length; return S.gm ? `<button class="grw" data-act="gotrow" data-v="${L[0]?.h[0]}">${n === L.length ? 'Bỏ hàng' : 'Cả hàng'}</button>` : gsz() ? `<small class="grn${n === L.length ? ' full' : ''}">${n}/${L.length}</small>` : '' };
const GPAN = h => { const N = D.souvenirs.length, n = gotN(), mh = h ? D.souvenirs.filter(x => x.h.includes(h.c) && !got.has(x.k)).length : 0;
  return `<section class="bx gpn"><div class="gph"><b>Đã sưu tập <span>${n}/${N}</span></b>${PBAR(n, N)}</div><div class="bar"><span class="soft glb">Lọc</span>${btns('gf', [['a', 'Tất cả'], ['n', `Còn thiếu ${N - n}`], ['y', `Đã có ${n}`]])}<button class="btn go" data-act="gm" aria-pressed="${!!S.gm}"${gotR ? '' : ' disabled'}>${S.gm ? 'Đánh dấu xong' : 'Đánh dấu món đã có'}</button>${S.gm ? `<button data-act="gotall" data-v="1">Có hết</button><button data-act="gotall" data-v="">Bỏ hết</button><button data-act="gotun"${gotU ? '' : ' disabled'}>Hoàn tác</button>` : ''}</div>
<p class="soft sm"><span>${S.gm ? 'Bấm vào món để đánh dấu, bấm lần nữa để bỏ. Có nhiều rồi thì bấm Có hết, sau đó bỏ những món còn thiếu.' : h ? `${esc(h.n)} gặp được ${mh} món bạn còn thiếu.` : n ? where() : 'Bạn chưa đánh dấu món nào. Bấm Đánh dấu món đã có rồi dùng bộ lọc để xem món còn thiếu.'}</span></p></section>` };
const soTip = x => `<div class="th">${ico(x, 'so')}<h3>${esc(x.n)}</h3></div><div class="tb"><p>${chip(x.d, x.n)}</p>${x.r.length ? `<div class="sx"><b>Cường hóa</b><ul>${x.r.map(r => `<li>${vals(r)}</li>`).join('')}</ul></div>` : ''}<p class="soft">${x.h.length === 1 ? 'Chỉ dành cho ' + esc(hero[x.h[0]].n) : x.h.length + ' tướng gặp được'}${got.has(x.k) ? ' · <b class="up">Đã có</b>' : gsz() ? ' · Chưa có' : ''}</p></div>`;
const TP = [0, 1].map(n => { const e = document.createElement('div'); e.className = 'tip'; e.id = 'tip' + n; e.setAttribute('role', 'tooltip'); e.hidden = true; document.body.append(e); return e });
let tipT, tipA = [];
const tipOff = n => { for (let i = n; i < 2; i++) { TP[i].hidden = true; tipA[i] = null } };
const tipFor = t => {
  if (t.dataset.di) return D2IT(t.dataset.di); if (t.dataset.da) return D2AT(t.dataset.da); if (t.dataset.dt) return D2TT(t.dataset.dt);
  if (t.dataset.so) return soTip(D.souvenirs.find(x => x.k === t.dataset.so));
  if (t.dataset.it) return itTip(item[t.dataset.it]);
  if (t.dataset.ab) { const a = D.abilities.find(x => x.k === t.dataset.ab), z = !a && D.bosses.flatMap(x => /-2$/.test(location.hash) && x.p2 || x.ab).find(x => x.k === t.dataset.ab); return z ? bHead(z) + `<div class="tb">${bBody(z)}</div>` : a && abHead(a) + `<div class="tb">${abBody(a)}</div>` }
  if (t.dataset.ht) return heTip(hero[t.dataset.ht]); if ((t.getAttribute('href') || '').startsWith('#hero-')) { const h = D.heroes.find(x => slug(x.n) === t.getAttribute('href').slice(6)); return h && heTip(h) } if (t.dataset.bm) return belTip(Object.values(BEL).find(m => m.k === t.dataset.bm)); if (t.dataset.np) return npcTip(NPCR().find(x => x.k === t.dataset.np)); if ((t.getAttribute('href') || '').startsWith('#boss-')) { const b = D.bosses.find(x => x.s === t.getAttribute('href').slice(6)); return b && bossTip(b) }
  const h = t.getAttribute('href') || '', v = t.dataset.v, k = t.dataset.act;
  const i = h.startsWith('#item-') ? itBy(h.slice(6)) : k === 'slot' ? item[v] : 0; if (i) return itTip(i);
  const x = h.startsWith('#souvenir-') ? D.souvenirs.find(y => y.k === h.slice(10)) : k === 'sou' ? D.souvenirs.find(y => y.k === v) : 0; return x && soTip(x)
};
const TSEL = '[data-di],[data-da],[data-dt],[data-so],[data-it],[data-ab],[data-bm],[data-ht],a[href^="#hero-"]:not(.btn),[data-np],a[href^="#boss-"],a[href^="#item-"],a[href^="#souvenir-"],button[data-act=slot],button[data-act=sou]';
const TPK = 'Rê vào từng chiêu rồi bấm Ctrl+V để đổi ảnh';
function tipOn(t, n) {
  const h = tipFor(t); if (!h) return; const e = TP[n]; tipOff(n); tipA[n] = t; e.innerHTML = h + (n || !SUA || !/class="abs"/.test(h) ? '' : `<p class="tpk">${TPK}</p>`); e.classList.remove('dwn'); e.classList.toggle('wd', !!t.dataset.dt); e.hidden = false; e.scrollTop = 0;
  const b = t.getBoundingClientRect(), w = e.offsetWidth, H = e.offsetHeight, W = document.documentElement.clientWidth, Y = innerHeight; let x, y;
  if (n) { const o = TP[0].getBoundingClientRect(); x = o.right + 6 + w <= W ? o.right + 6 : o.left - 6 - w; if (x < 8) x = Math.max(8, W - w - 8); y = b.top - 40 }
  else if (t.closest('.d2sk') && b.top - H - 14 >= 8) { x = b.left + b.width / 2 - w / 2; y = b.top - H - 14; e.style.setProperty('--ax', b.left + b.width / 2 - Math.max(8, Math.min(x, W - w - 8)) + 'px') }
  else { e.classList.remove('wd'); if (t.dataset.dt) e.classList.add('wd', 'dwn'); x = b.left + b.width / 2 - w / 2; y = b.bottom + 8; if (y + H > Y - 8) y = b.top - H - 8 >= 8 ? b.top - H - 8 : (x = b.right + 10 + w <= W ? b.right + 10 : b.left - 10 - w, b.top) }
  e.style.left = Math.max(8, Math.min(x, W - w - 8)) + 'px'; e.style.top = Math.max(8, Math.min(y, Y - H - 8)) + 'px'
}
const HOV = matchMedia('(hover:hover)');
addEventListener('mouseover', e => {
  if (!hero || !HOV.matches || pm || S.srt && e.target.closest?.('.uq') || S.sab && e.target.closest?.('.abs')) return; clearTimeout(tipT); const T = e.target; if (!T.closest) return; const in1 = TP[1].contains(T), in0 = TP[0].contains(T), t = T.closest(TSEL);
  if (in1) return; if (in0) { if (t) { if (tipA[1] !== t) tipT = setTimeout(() => tipOn(t, 1), 120) } else tipT = setTimeout(() => tipOff(1), 250); return }
  if (t && M.contains(t)) { if (tipA[0] !== t) tipT = setTimeout(() => tipOn(t, 0), tipA[0] ? 60 : 160) } else tipT = setTimeout(() => tipOff(0), 220)
});
let menu = false; // đang mở menu chuột phải trong khung nổi: giữ khung để chép được ảnh
addEventListener('contextmenu', e => { menu = TP.some(x => x.contains(e.target)); if (menu) clearTimeout(tipT) }); addEventListener('mousemove', () => { menu = false }, true);
document.documentElement.addEventListener('mouseleave', () => { if (menu) return; tov = ''; tipOff(0) });
addEventListener('scroll', e => { if (!TP.includes(e.target) && performance.now() > holdT) tipOff(0) }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') tipOff(0) });
addEventListener('pointerdown', e => { if (!HOV.matches && tipA[0] && !tipA[0].contains(e.target) && !TP.some(x => x.contains(e.target))) tipOff(0) }, true);
addEventListener('focusin', e => { const t = e.target.closest?.(TSEL); if (hero && !S.srt && !S.sab && t && M.contains(t) && t.matches(':focus-visible')) tipOn(t, 0); else if (!TP.some(x => x.contains(e.target))) tipOff(0) });

// sáu loại mục tiêu phụ: [icon, tên, cách làm, số cần biết, có ra ở bản đồ hành lang không]. Loại và số lấy từ file game
const OBJV = [
  ['cage', 'Phá lồng cứu người', 'Đánh vỡ chiếc lồng đang nhốt NPC.', 'Lồng có 1.150 máu ở cấp 1, thêm 1.150 mỗi cấp, không có giáp hay kháng phép.', 1],
  ['sprint', 'Hộ tống', 'Đi cùng NPC tới điểm cuối, dọn quái chặn đường.', 'NPC có 2.500 máu ở cấp 1, 5 giáp, đi với tốc độ 300. Đừng để nó chết.', 0],
  ['target-shot', 'Chiếm điểm', 'Đứng trong vòng tròn cho tới khi thanh đầy.', 'Dọn quái quanh vòng trước, rồi một hai người đứng giữ.', 1],
  ['anchor', 'Kéo mỏ neo', 'Nhặt mỏ neo và kéo về chỗ NPC.', 'Người kéo chỉ chạy được tối đa 280, nên cần đồng đội mở đường.', 0],
  ['crystal-shine', 'Vận chiêu ở trạm', 'Đứng cạnh trạm và vận chiêu, như chiếm Outpost trong Dota thường.', 'Người vận chiêu không đánh được, cử người đứng che.', 1],
  ['boot-stomp', 'Đứng giữ nút', 'Bước lên các nút tròn dưới sàn.', 'Nút nằm rải khắp phòng, mỗi người nhận một nút.', 0]
];
const OBJR = n => n < 4 ? 'màn 2 hoặc 3' : n < 10 ? 'một trong các màn 6, 7, 8' : 'một trong các màn 11, 12, 13';
// chuẩn bị cho ba màn cuối
const FINP = {
  14: [['Trước khi vào', ['Shop sau màn 13 là lần mua đồ cuối cùng.', 'Mua mạng cho đủ và mua thuốc, vì trận này không có giếng.', 'Mang ít nhất một món lướt hoặc đẩy để né bánh xe.', 'Từ Hề mặt nạ, chừa vàng để mua mạng cho pha 2.']], ['Thắng rồi thì sao', ['Hề xiếc, Hề cười, Hề quậy: hạ Cogliacci là thắng cả lượt.', 'Từ Hề mặt nạ: boss đứng dậy ngay thành pha 2, tức màn 15.', 'Đưa Tome of Aghanim cho Rubick sau màn 13 thì vào màn bí mật, bỏ qua màn 14 và 15.']]],
  15: [['Khi nào có', ['Chỉ từ Hề mặt nạ (độ khó 4) trở lên, nối ngay sau màn 14.', 'Không có shop và không được hồi đầy máu ở giữa.', 'Máu, giáp, kháng phép và chiêu của boss đều mạnh hơn một bậc.']], ['Việc đầu tiên', ['Chữ "The Encore" hiện lên là chạy về mép dưới sân. Bánh xe lăn ra sau 2 giây.', 'Giữ chiêu lớn cho lúc quan tài mọc, khoảng giây 14.', 'Hạ được là thắng cả lượt.']]],
  16: [['Cách mở', ['Chỉ có từ độ khó 6 và khoảng 25% số lượt.', 'Rubick có mặt sau màn 1 thì lượt đó mở được. Mua Tome of Aghanim và giữ lại.', 'Sau màn 13 đưa Tome cho Rubick, rồi cả đội đứng lên các tấm đạp khoảng 6 giây.']], ['Trước khi vào', ['Mua mạng cho đầy, vì trận này dài.', 'Black King Bar chặn được gần như mọi chiêu của Aghanim.', 'Vào đây là bỏ qua cả hai pha của Cogliacci. Hạ Aghanim là thắng lượt.']]]
};
const EI = { bonus_unicycle_race: 'unicycle', bonus_tight_rope: 'tightrope', bonus_rolling_globe: 'world', bonus_player_battle: 'boxing-ring', bonus_hero_cannonball: 'human-cannonball', bonus_mystery_box: 'card-random', combat_13_holdout_stadium: 'arena', combat_15_cogliacci: 'jester-hat', combat_16_cogliacci_transformed: 'jester-hat', combat_15_aghanim: 'wizard-staff', combat_4_pugna_automaton: 'skull-staff', combat_4_tidehunter_automaton: 'anchor', combat_4_life_stealer_automaton: 'fangs', combat_9_lich_automaton: 'frozen-orb', combat_9_sven_automaton: 'two-handed-sword', combat_9_morphling_automaton: 'splash' };
const SIDE = {
  bonus_unicycle_race: 'Chạy càng nhiều vòng càng tốt, nhặt xu, tránh vỏ chuối. Phần lớn vàng đến từ số vòng.', bonus_tight_rope: 'Đi hết dây mà không ngã. Mỗi lượt thử còn lại cho 200 vàng.', bonus_rolling_globe: 'Nhặt xu, né bom, coi chừng gió.',
  bonus_player_battle: 'Cả đội đánh nhau. 20% sát thương gây ra đổi thành vàng, tối đa 3.500.', bonus_hero_cannonball: 'Bắn mình từ đại bác vào mục tiêu, tránh mục tiêu đỏ.', bonus_mystery_box: '24 hộp, lộ quà 6 giây rồi xáo 3 lượt chậm và 4 lượt nhanh. Mỗi người mở 3 hộp. Luôn có 1 mạng, 4 sách (+3 mọi thuộc tính mỗi quyển), 12 hộp 500 vàng và 7 hộp 150 vàng. Nên chia nhau: một người theo hộp mạng, những người khác theo sách.',
  combat_13_holdout_stadium: 'Thủ sân 120 giây, luôn có khoảng 80 quái. Hai đợt nặng ở giây 60 và 90.'
};
const ELD = [['Nhanh nhẹn, Chết chóc', 'Chạy nhanh hoặc đánh đau hơn. Giữ một chiêu khống chế.'], ['Sốc điện', 'Chết thì phóng điện làm chậm. Đánh từ xa ở nhát cuối.'], ['Đốt cháy', 'Đứng xa, đừng dồn cả đội vào cận chiến.'], ['Băng giá', 'Làm chậm, giảm hồi máu; chết thì đóng băng quanh nó.'], ['Thiên thạch', 'Nhìn vệt báo dưới đất và di chuyển liên tục.'], ['Lập lòe, Mập mờ', 'Dịch chuyển hoặc tàng hình. Dùng sát thương diện rộng.'], ['Vững chãi, Phản phép', 'Có khiên hoặc phản phép đơn mục tiêu. Thử bằng một chiêu nhỏ trước.'], ['Cuồng nộ', 'Tăng tốc và hút máu cho cả bầy. Giết nó trước.'], ['Khống chế', 'Sóng nổ câm lặng, khóa đồ và nội tại. Tản ra.'], ['Thối rữa', 'Đứng gần thì mất Sức mạnh dần.'], ['Đông cứng', 'Đừng nhìn vào nó quá lâu, sẽ hóa đá.'], ['Hậu đậu', 'Ném lưới trói chân. Giữ đường thoát.'], ['Tung banh, Bất ổn', 'Nổ khi chết. Lùi ra trước nhát cuối.'], ['Tái sinh, Bầy đàn, Xỉn', 'Sống lại, gọi thêm quân hoặc đi khó đoán. Để dành sát thương cho lượt hai.']];
const NPC = [['Automaton Bristleback', 'Sau màn thường và màn phụ', 'Shop vật phẩm và mạng'], ['Crumpy', 'Đầu lượt và sau mỗi boss', 'Chọn quà lưu niệm; sau boss có thêm cường hóa Hiếm hoặc Huyền thoại cho quà lưu niệm, hoặc đổi món'], ['Asmodeal', 'Màn 2 đến 9', 'Đổi 1 ô mạng tối đa lấy vàng, hoặc giảm 10% giá shop (trừ 15% mana tối đa), hoặc Unwavering Condition'], ['Shifty', 'Màn 5 đến 10', 'Giữ món đồ của bạn, 2 màn sau trả lại với mọi ô trống đã có cường hóa'], ['Ditto', 'Màn 7 đến 13', 'Nhân bản một cường hóa ngẫu nhiên trên món bạn đưa'], ['Smitty', 'Màn 8 đến 13', 'Chuyển mọi cường hóa trên một món sang cùng một kỹ năng hoặc quà lưu niệm ngẫu nhiên, giữ nguyên bậc'], ['Recycleseus', 'Màn 9 đến 13', 'Tách hết cường hóa ra khỏi một món, món đó bị hủy'], ['Doozy', 'Màn 12 và 13', 'Cường hóa thêm lượt dùng, hoặc khuếch đại cường hóa'], ['Eggmund', '50% sau màn 1 và 6, từ độ khó 2', 'Giao trứng: mang nguyên vẹn qua boss kế thì cả đội có vàng. Có thể cược gấp đôi tới boss sau'], ['Rubick', 'Màn 1 và 13, 25% số lượt Điên rồ', 'Bán Scroll và Tome of Aghanim, mua lại cường hóa thừa, sau màn 13 mở cổng tới Aghanim']];
const NPC2 = [['Pogo', 'Cường hóa ngẫu nhiên, nâng một cường hóa lên 1 bậc, hoặc thanh tẩy Eldritch'], ['Tubby', '+25% máu tối đa và −15 tốc chạy; hoặc +65 tốc chạy và −10% máu; hoặc vàng'], ['Fortuna', 'Ngẫu nhiên 100 đến 1.000 vàng, hoặc chắc chắn 300 vàng'], ['Keeno', '9% giảm hồi chiêu và −30 phạm vi; hoặc +65 phạm vi và −8% giảm hồi chiêu; hoặc vàng'], ['Bashy', 'Gây thêm 10% và nhận thêm 10% sát thương; hoặc vàng'], ['Splashy', '+30 một thuộc tính và −20 thuộc tính khác; hoặc +10 và −5; hoặc vàng'], ['Zappy', '+8% cường hóa phép, +15% kháng phép, hoặc vàng']];

/* ---------- ảnh người xem tự chọn: thu nhỏ rồi lưu riêng ---------- */
let picMsg = '';
/* ---------- màn chơi và captain ---------- */
const FAC = { Clown: 'Phe Hề', Frog: 'Phe Ếch', Cosmic: 'Phe Vũ trụ' }, RBG = { b: 'Boss', s: 'Màn phụ', f: 'Hồi kết' };
const rkind = n => n === 4 || n === 9 ? 'b' : n === 5 || n === 10 ? 's' : n > 13 ? 'f' : 'n';
const rdf = () => { const d = +S.bl, lv = d < 6 ? d - 1 : 4 + (d - 5) / 3; return { hp: 1 + .09 * lv, dm: 1 + .06 * lv } };
const capt = u => D.captains.find(c => c.u === u), capA = (a, u) => ({ b: 1, k: 'cap-' + slug(u.n) + '-' + a.k.split('-').slice(1).join('-'), n: a.n, i: a.i, bn: u.n });
const crds = u => D.rounds.flatMap((r, i) => r.e.filter(e => e.u.some(x => x[0] === u)).map(e => ({ n: i + 1, e })));
const cfac = u => crds(u).map(x => x.e.t).find(Boolean) || 'Clown';
const ebos = e => D.bosses.find(b => b.u === 'npc_dota_' + e.k.replace(/^combat_\d+_/, '') || /cogliacci/.test(e.k) && /cogliacci/.test(b.u) || /aghanim/.test(e.k) && /aghanim/.test(b.u));
const OBJB = n => `<section class="bx"><h2>Mục tiêu phụ</h2><p>Mỗi chặng có đúng một mục tiêu phụ, rơi vào ${OBJR(n)}. Nó hiện ra sau khoảng 15 giây, tên nằm cạnh nhiệm vụ chính ở góc trái trên. Làm xong thì cứu được một NPC, và NPC đó chờ sẵn ở hậu trường để thưởng cho từng người. Thắng lượt thì mỗi mục tiêu phụ còn thêm 3 bánh răng.</p><div class="oqs">${OBJV.map(([i, t, h]) => `<div>${ico(i, 'mki')}<span><b>${t}</b><small>${h}</small></span></div>`).join('')}</div><p class="soft sm" style="margin:10px 0 0">Ra ngẫu nhiên một trong sáu loại. <a href="#mechanics" data-jump="mk-phu">Xem kỹ từng loại</a></p></section>`;
const RCARD = n => {
  const x = D.rounds[n - 1], K = rkind(n), U = [...new Set(x.e.flatMap(e => { const b = ebos(e); return b ? [b.u + (b.p2 && n === 15 ? '_transformed' : '')] : e.u.map(y => y[0]).filter(capt) }))];
  return `<a class="rcd k${K}" href="#round-${n}"><span><span class="rno">R${n}</span>${RBG[K] ? `<span class="rbd k${K}">${RBG[K]}</span>` : ''}</span><b>${esc(x.n)}</b>${U.length ? `<span class="rcu">${U.reduce((a, u) => { const p = PICS[pkey(unit[u])], o = p && a.find(x => x.p === p); o ? o.n.push(unit[u].n) : a.push({ u, p, n: [unit[u].n] }); return a }, []).map(x => `<span title="${esc(x.n.join(', '))}">${ico(unit[x.u], 'cap')}</span>`).join('')}</span>` : `<small class="soft">${K === 's' ? '3 trò chơi, rút một' : 'Thủ sân 120 giây'}</small>`}<small class="rft">${K === 'f' ? 'Không giới hạn giờ' : K === 'b' ? 'Sau màn gặp Crumpy' : `Shop tới ${num(x.s)} vàng`}</small></a>`
};
// icon của đội quái: ảnh riêng nếu đã dán, không thì mượn ảnh boss hoặc captain trong đội
const encO = e => ({ k: 'enc-' + e.k, n: e.n, i: EI[e.k] || (e.t === 'Frog' ? 'frog' : e.t === 'Cosmic' ? 'octopus' : 'clown') });
const encI = e => {
  const o = encO(e), c = EI[e.k] ? 'so' : 'cap'; if (hasP(pkey(o))) return ico(o, c);
  const b = unit['npc_dota_' + e.k.replace(/^combat_\d+_/, '')] || unit['npc_dota_boss_' + (e.k.match(/cogliacci_transformed|cogliacci|aghanim/) || [])[0]], L = [b, ...e.u.map(x => unit[x[0]]).filter(x => x?.cap).reverse()].filter(Boolean), p = L.find(x => hasP(pkey(x)));
  return p ? ico(p, c).replace(/data-pk="[^"]*"/, `data-pk="${pkey(o)}"`) : ico(o, c);
};
const ALLP = () => [...D.rounds.flatMap(r => r.e.filter(e => SIDE[e.k]).map(encO)), ...D.captains.flatMap(c => c.ab.map(a => capA(a, unit[c.u]))), ...D.heroes, ...D.abilities, ...D.items, ...SPEC, ...D.souvenirs, ...GEN, ...D.units.filter(u => capt(u.k) || u.cap), ...D.bosses.flatMap(b => [...b.ab, ...(b.p2 || []).slice(0, 1)]), ...NPCR(), ...Object.values(BEL), ...Object.keys(TNI).map(tup)];
const nameOf = k => ALLP().find(o => pkey(o) === k)?.n || '';
const pcol = () => base() + '/lists/pics';
async function shrink(f) {
  const u = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    let d = c.toDataURL('image/webp', .82); if (!okPic(d)) d = c.toDataURL('image/jpeg', .82); return d
  } finally { URL.revokeObjectURL(u) }
}
async function setPic(k, f) {
  let d; try { d = await shrink(f) } catch { return false }
  return putPic(k, d)
}
async function putPic(k, d) {
  if (!SUA) return false;
  const had = k in OWN, old = OWN[k], undo = () => { had ? OWN[k] = old : delete OWN[k]; mix() }; OWN[k] = d; mix();
  if (mode === 'db') { try { await db.doc(pcol() + '/' + k).set({ id: k, d }); return true } catch { undo(); return false } }
  try { localStorage.setItem('mom-pics', JSON.stringify(OWN)); return true } catch { undo(); return false }
}
function next(first) { // món kế tiếp trong nhóm chưa có ảnh
  const L = ALLP().map(pkey).filter(k => k.startsWith(S.pg + '-')), i = first ? -1 : L.indexOf(S.pt); S.pt = [...L.slice(i + 1), ...L.slice(0, i + 1)].find(k => !PICS[k]) || L[Math.max(0, i)]
}
let over = '', tov = '';
const pkAt = e => { const c = e?.closest?.('[data-pk]') || e?.closest?.('#m a, #m button, #m .hr, #m td')?.querySelector('[data-pk]'); return c ? c.dataset.pk : '' };
addEventListener('mouseover', e => { if (!SUA) return; if (!document.hasFocus()) window.focus(); if (TP.some(x => x.contains(e.target))) { // trong khung nổi: ô đang rê là ô nhận ảnh
    const k = e.target.closest('[data-pk]')?.dataset.pk || '', c = TP[0].querySelector('.tpk'); tov = over = k || over; if (!k) tov = ''; if (c) c.innerHTML = k ? `<b>${esc(nameOf(k))}</b>: bấm Ctrl+V để đổi ảnh` : TPK; return
  }
  tov = ''; over = M.contains(e.target) ? pkAt(e.target) : '' });
// chế độ dán ảnh: bấm món để chọn thay vì mở trang, dán xong tự sang món kế chưa có ảnh
let pm = false, ps = '';
const pmBtn = () => !SUA ? '' : `<button data-act="pm" aria-pressed="${pm}">${pm ? 'Xong, thôi dán ảnh' : 'Dán ảnh'}</button>`;
const PB = document.createElement('div'); PB.className = 'pb'; PB.hidden = true; PB.setAttribute('role', 'status'); document.body.append(PB);
const mark = () => { document.body.classList.toggle('pm', pm); PB.hidden = !pm; if (!pm) return; M.querySelectorAll('.pks').forEach(x => x.classList.remove('pks')); if (ps) M.querySelectorAll(`[data-pk="${ps}"]`).forEach(x => x.classList.add('pks')); PB.innerHTML = ps ? `Đang chọn <b>${esc(nameOf(ps))}</b>. Chép ảnh ở trang kia rồi về đây bấm Ctrl+V.` : 'Bấm vào món cần đổi ảnh.' };
const pmNext = () => { const L = [...M.querySelectorAll('.rcd [data-pk],.cpr [data-pk],.cph [data-pk],.cab [data-pk],.sg [data-pk],.bcs [data-pk],.npcs [data-pk],.sv a.so1 [data-pk],.sc1 .hr [data-pk],.hg [data-pk],.g>a [data-pk],.tnd [data-pk]')], i = L.findIndex(x => x.dataset.pk === ps), n = [...L.slice(i + 1), ...L.slice(0, i + 1)].find(x => !PICS[x.dataset.pk]); if (n) { ps = n.dataset.pk; n.scrollIntoView({ block: 'nearest' }) } mark() };
M.addEventListener('click', e => { if (!pm || e.target.closest('[data-act=pm],[data-set],input,select,label')) return; const k = pkAt(e.target); if (k) { e.preventDefault(); e.stopPropagation(); ps = k; mark() } }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && pm) { pm = false; keep(show) } });
const target = () => tov ? tov : pm ? ps || over : location.hash === '#pictures' ? S.pt : over || pkAt(document.activeElement) || M.querySelector('.ic.l[data-pk]')?.dataset.pk || '';
async function put(f, k) {
  if (!k) return say('Đưa chuột lên tướng hoặc món đồ cần đổi rồi dán lại.'); if (!mode) return say('Đang mở nơi lưu, thử lại sau vài giây.');
  say('Đang lưu ảnh…'); const ok = await setPic(k, f); if (ok && location.hash === '#pictures' && k === S.pt) next(); keep(show); if (ok && pm) { ps = k; pmNext() } say(ok ? 'Đã đổi ảnh: ' + nameOf(k) : 'Không lưu được ảnh này')
}
addEventListener('paste', e => {
  if (!SUA || !hero) return; const c = e.clipboardData, f = [...(c?.items || [])].find(x => x.kind === 'file' && x.type.startsWith('image/'))?.getAsFile();
  if (f) { e.preventDefault(); return put(f, target()) }
  if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && c?.types.length) say('Chưa thấy ảnh. Hãy nhấp phải vào ảnh rồi chọn Sao chép hình ảnh.')
});
addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault() });
addEventListener('drop', e => { const f = [...e.dataTransfer.files].find(x => x.type.startsWith('image/')); if (SUA && f && hero) { e.preventDefault(); put(f, location.hash === '#pictures' ? S.pt : pkAt(e.target) || target()) } });
async function many(files) {
  const by = Object.fromEntries(ALLP().slice().reverse().map(o => [slug(o.n.replace(/ \(.*\)$/, '')).replace(/-/g, ''), o])); let n = 0; const miss = [];
  for (const f of files) { const nm = slug(f.name.replace(/\.[^.]+$/, '')).replace(/-/g, ''), o = by[nm]; if (o && await setPic(pkey(o), f)) n++; else miss.push(f.name); const e = $('pm'); if (e) e.textContent = `Đang gắn ảnh, xong ${n}/${files.length}…` }
  picMsg = `Đã gắn ${n} ảnh.` + (miss.length ? ` Chưa gắn được: ${miss.slice(0, 8).join(', ')}${miss.length > 8 ? ` và ${miss.length - 8} ảnh khác` : ''}. Hãy kiểm tra tên file.` : ''); keep(show)
}

/* ---------- điều hướng ---------- */
let lastH;
function show() {
  tipOff(0); if (lastH !== location.hash) { S.rw = 0; lastH = location.hash }
  const h = decodeURIComponent(location.hash.slice(1)) || 'home', m = h.match(/^(dota-hero|dota-item|hero|item|souvenir|boss|npc|round|captain|patch)-(.+)$/);
  document.body.classList.toggle('home', h === 'home'); document.body.classList.toggle('cpt', h === 'advisor' && CPT);
  const sr = document.querySelector('.sr'); if (sr.parentNode.id === 'hs') document.querySelector('.hd').append(sr);
  M.innerHTML = m ? V[m[1]](m[2]) : (V[h] && !['dota-hero', 'dota-item', 'hero', 'item', 'souvenir', 'boss', 'npc', 'round', 'captain', 'none'].includes(h) ? V[h]() : V.none());
  { const b = SYB() + BKN(); if (b) M.querySelector('.w')?.insertAdjacentHTML('afterbegin', b) }
  if ($('hs')) $('hs').append(sr);
  mark(); { const e = M.querySelector('.hsl [aria-current]'), p = e?.closest('.hsl'); if (p) p.scrollLeft = e.offsetLeft - p.clientWidth / 2 + e.offsetWidth / 2 }
  const tab = m ? { 'dota-hero': 'heroes', 'dota-item': 'items', hero: 'heroes', item: 'items', souvenir: 'souvenirs', boss: 'bosses', npc: 'backstage', round: 'run', captain: 'run', patch: 'patch' }[m[1]] : h === 'pictures' || h === 'compare' || h === 'dota-heroes' ? 'heroes' : h === 'dota-items' ? 'items' : h;
  document.querySelectorAll('.tabs a').forEach(a => { const on = a.hash === '#' + tab; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) { const G = a.closest('.ng'); document.querySelectorAll('.ngb').forEach(b => { const me = b.parentElement === G; b.classList.toggle('cur', me); b.querySelector('span').textContent = me ? a.firstChild.textContent : b.dataset.t; b.setAttribute('aria-expanded', 'false') }); document.querySelectorAll('.ng').forEach(x => x.classList.remove('op')); if (h === 'home') document.querySelectorAll('.ngb').forEach(b => b.classList.remove('cur')) } if (on && a.dataset.on !== tab) { const n = a.closest('.tabs'); n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.clientWidth / 2 } });
  PLT ? NBG() : pget('latest');
}
// vẽ lại trang mà vẫn giữ khung nổi khi chuột đang ở trong khung (vừa dán ảnh cho một chiêu)
let holdT = 0;
function keep(f) {
  const t = tov && !TP[0].hidden && tipA[0]; keep0(f); if (!t || f !== show) return;
  const h = tipFor(t), c = TP[0].querySelector('.tpk')?.outerHTML || ''; if (!h) return; holdT = performance.now() + 250; clearTimeout(tipT); TP[0].innerHTML = h + c; TP[0].hidden = false; tipA[0] = t
}
function keep0(f) { const bt = $('i-bkt')?.value, a = document.activeElement, id = a?.id, p = a?.selectionStart, y = scrollY, act = a?.dataset?.act, v = a?.dataset?.v, op = [...M.querySelectorAll('details')].map(d => d.open); f(); const ds = M.querySelectorAll('details'); if (ds.length === op.length) ds.forEach((d, i) => { if (!('nk' in d.dataset)) d.open = op[i] }); if (bt && !BKB && $('i-bkt')) $('i-bkt').value = bt; const e = id && $(id) || act && [...M.querySelectorAll('[data-act]')].find(x => x.dataset.act === act && x.dataset.v === v); if (e) { e.focus({ preventScroll: true }); if (p != null) try { e.setSelectionRange(p, p) } catch { } } scrollTo(0, y) }
document.addEventListener('click', e => { const a = e.target.closest?.('a[data-jump]'); if (a) setTimeout(() => act.mjp(a.dataset.jump), 120) });
addEventListener('hashchange', () => { if (!hero) return; for (const k in HNOW) delete HNOW[k]; for (const k in HNX) delete HNX[k]; pm = false; ps = ''; S.srt = S.sab = S.gm = S.gi = false; show(); $('qr').hidden = true; $('q').value = ''; scrollTo(0, 0); if (!tkE) TICK() });

const soft = () => { const m = location.hash.match(/^#boss-(.+)$/); if (!m) return keep(show); const d = document.createElement('div'); d.innerHTML = V.boss(m[1]); const N = d.querySelectorAll('[data-live]'); M.querySelectorAll('[data-live]').forEach((x, i) => { if (N[i]) x.replaceWith(N[i]) }) };
M.addEventListener('input', e => { const t = e.target; if (t.dataset.in === 'bl') { if ('soft' in t.dataset) { setBl(t.value); soft() } } else if (t.dataset.in) { S[t.dataset.in] = t.dataset.in === 'iv' ? Math.min(99, Math.max(1, +t.value || 1)) : t.value; if (t.dataset.in !== 'iv') keep(show) } else if ('note' in t.dataset) S.b.t = t.value; else if ('bc' in t.dataset) { const v = t.value.trim(); if (!v) return; const d = bdec(v); if (d) { S.b = d[0]; S.bk = null; S.bm = `Đã mở build ${hero[d[0].h].n}: ${d[0].i.length} món, ${d[0].s.length} quà lưu niệm.${d[1] ? ` Bỏ qua ${d[1]} thứ trang không nhận ra.` : ''}`; t.value = '' } else S.bm = 'Mã này không đúng. Mã build bắt đầu bằng MM1, hãy chép lại cả dòng.'; if (d) return keep(show); const e = M.querySelector('.tms'); e.hidden = false; e.textContent = S.bm } else if ('rg' in t.dataset) { const v = t.value.replace(/\D/g, ''); const q = rget(); q.g = v === '' ? null : +v; q.gd = rrd(q); rsave(); keep(show) } });
M.addEventListener('change', e => { if ('bkf' in e.target.dataset) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 4e6) return say('File lớn quá, không phải file sao lưu của trang này.'); f.text().then(bkrd, () => say('Không đọc được file này')); return } if ('dh' in e.target.dataset) { location.hash = 'dota-hero-' + e.target.value; return } if ('pv' in e.target.dataset) { location.hash = 'patch-' + pvh(e.target.value); return }
  if ('rl' in e.target.dataset) { setBl(e.target.value); return keep(show) }
  const t = e.target, d = t.dataset;
  if (t.dataset.in === 'bl') { const v = Math.round(+t.value); if (v >= 1) setBl(v); keep(show) }
  else if (t.type === 'file') { const F = [...t.files]; if (!F.length) return; if (!mode) return say('Đang mở nơi lưu, thử lại sau vài giây.'); if ('pics' in d) many(F); else put(F[0], d.pic) }
  else if (d.sel === 'bh') { if (t.value !== S.b.h) { const K = S.b.i.map((k, n) => [k, S.b.a?.[n] || '']).filter(x => canUse(t.value, x[0])); S.bk = null; S.bm = ''; S.b = { h: t.value, i: K.map(x => x[0]), a: K.map(x => x[1]), s: S.b.s.filter(k => D.souvenirs.find(x => x.k === k)?.h.includes(t.value)), t: S.b.t } } keep(show) }
  else if (d.sel) { S[d.sel] = d.sel === 'df' ? +t.value : t.value; keep(show) }
  else if (d.in === 'iv') keep(show);
  else if (d.add) { if (t.value && !S.have.includes(t.value)) S.have.push(t.value); keep(show) }
});

// ===== Trợ lý trong trận =====
// mã ngắn của món để viết bộ đồ
const RIT = { te: 'Treads of Ermacor', sb: 'Sabatons of Mordiggian', sl: 'Slippers of the Abyss', gg: 'Guardian Greaves', fb: 'Force Boots', da: 'Daedalus', wg: "Watcher's Gaze", va: "Vindicator's Axe", sa: 'Satanic', ba: 'Ballista', hy: "Hydra's Breath", mj: 'Mjollnir', bf: 'Butterfly', pe: 'Penta-Edged Sword', rd: "Ristul's Devotion", pal: 'Paladin Sword', ap: 'Apex', sp: 'Spell Prism', oc: 'Octarine Core', tl: 'Timeless Relic', bs: 'Bloodstone', sf: 'Starforge', ww: 'Wind Waker', wb: 'Wand of the Brine', tr: 'Trident', ar: "Arcanist's Armor", vr: 'Vermillion Robe', sh: "Shiva's Guard", mh: 'Minotaur Horn', gr: "Giant's Ring", tc: 'Trickster Cloak', ts: 'Telescope', dw: "Devil's Will", hp: 'Hurricane Pike', ac: 'Assault Cuirass', bd: 'Book of the Dead', ks: 'Kaya and Sange' };
// hai lối đầu là hai quà hay thắng nhất: [chiêu chính, quà mở đầu, kiểu, sáu món theo thứ tự ưu tiên]
const RB = {
  LC: [['Moment of Courage', 'Stonehall Gauntlet', 'a', 'sb rd da wg sa ap'], ['Gladiators, Unite!', "Commander's Warhorn", 'a', 'te rd da sa wg va']],
  MC: [['Unleash', 'Tempest Wraps', 'a', 'te da sa rd pe ap'], ['Bodyguard', 'Royal Escort Sash', 't', 'sb rd sa mh ar sp']],
  WR: [['Windrun', 'Bladed Fletchettes', 'a', 'te da ba hy wg va'], ['Focus Fire', 'Scattering Prism', 'a', 'te da hy wg ba sa']],
  LG: [['Amphibian Rhapsody', 'Stomping Metronome', 's', 'gg rd sp tl ar wb'], ['Frogstomp', 'Frogling Flippers', 'm', 'gg oc gr sp bs ap']],
  TB: [['Reactive Armor', 'Barbed Plate', 't', 'gg bs sh sp ar tl'], ['Chakram', 'Warped Saw', 'm', 'gg bs oc tl sp ap']],
  MS: [['Arena Of Blood', 'Colosseum', 't', 'te rd mh ar sp ap'], ['Bulwark', 'Legion Standard', 'a', 'sb rd sa pe gr ap']],
  OR: [['False Promise', "False Prophet's Manuscripts", 's', 'gg oc tl sp wb ar'], ['Purifying Flames', "Flameweaver's Spark", 'm', 'fb bs tl oc sp sf']],
  KL: [['Spirit Form', "Wizard's Staff", 'm', 'fb tl bs oc sp sf'], ['Illuminate', 'Celestial Saddle', 's', 'gg tl oc sp ts wb']],
  KZ: [['Echo Slash', 'Resonant Uchigatana', 'a', 'sb da sa wg bf va'], ['Kazurai Katana', "Yurnero's Katana", 'a', 'te da bf wg sa ap']],
  TW: [["Berserker's Rage", 'Snowball from Cobalt', 'a', 'te da sa wg bf va'], ['Fervor', 'Rage Band', 'a', 'sl mj sa da va wg']],
  VS: [['Astral Step', 'Dimensional Blade', 'a', 'te da sa va bf ap'], ['Aether Remnant', 'Aether Echoes', 'm', 'gg bs oc tl sp sf']],
  AW: [['Spark Wraith', 'Blastfire Wraith', 'a', 'te mj da ba wg sa'], ['Magnetic Field', 'Double Bubble', 'a', 'te da hy wg ba ap']],
  SF: [["Lil' Shredder", 'Spread Shooter', 'a', 'te da ba hy wg va'], ['Mortimer Kisses', 'Dragon Shells', 'm', 'fb bs oc tl sp sf']],
  VN: [['Noxious Plague', 'Spiteblood Gland', 'm', 'gg bs oc tl sp tc'], ['Venomous Gale', 'Miasma Fang', 'm', 'fb bs tl sp sf wb']],
  DS: [['Wall of Replica', 'Pocket Mirror', 's', 'gg rd oc sp ar tl'], ['Ion Shell', "Ishkafel's Kaleidoscope", 'm', 'gg bs oc tl sp sf']],
  MR: [['Celestial Quiver', 'Sunburst Quiver', 'a', 'te da hy ba va sa'], ['Starstorm', "Starcaller's Sight", 'm', 'fb oc tl sp sf ap']],
  AX: [['Counter Helix', 'Raging Rotor', 'a', 'te rd sa ar sp ap'], ["Berserker's Call", 'Bloody Banner', 't', 'sb rd ac mh ar vr']],
  UR: [['Earthshock', 'Rampage Paws', 'a', 'sb da sa wg sp ap'], ['Fury Swipes', "Bear Scout's Sash", 'a', 'te mj sa bf wg va']],
  SN: [['Assassinate', 'Training Scope', 'a', 'te da wg ba hy ap'], ['Take Aim', 'Drum Magazine', 'a', 'te da hy mj ba sa']],
  DZ: [['Poison Touch', 'Hexbloom Orchid', 'a', 'te da wg hp tr ap'], ['Shadow Wave', 'Dezun Charm', 's', 'gg oc tl sp wb ar']],
  HW: [['Acorn Shot', 'Seed Repeater', 'a', 'te mj da ba hy wg'], ['Scurry', 'Conifer Caltrops', 'a', 'te da hy sp ba ap']],
  DB: [['Starbreaker', 'Sunward Armor', 't', 'te rd sa da ar ap'], ['Luminosity', 'Solar Battery', 'a', 'sb da rd sa wg ap']],
  KK: [['Ghostship', "Captain's Wheel", 'm', 'te oc sp ww tl ap'], ['Tidebringer', 'Claddish Cutlass', 'a', 'sb da rd wg sa pe']],
  TC: [['Reactive Tazer', 'Spare Coil', 'm', 'gg bs oc tl sp sf'], ['Sticky Bomb', 'Cluster Charge', 'm', 'fb bs oc tl sp ap']],
  BB: [['Cosmic Horrors', 'Bloated Bilesac', 'm', 'gg bs rd oc sp tl'], ['Shriek of Shuggoth', 'Curse Whistle', 's', 'gg oc tl sp wb ar']],
  CM: [['Freezing Field', 'Arctic Coat', 'm', 'gg bs oc tl sp sf'], ['Frostbite', 'Miniature Igloo', 's', 'gg tl oc sp wb ar']],
  GY: [['Call Down', "Wingman's Badge", 'm', 'te oc tl sp sf ap'], ['Flak Cannon', 'Napalm Array', 'a', 'te da hy ba mj va']],
  MU: [['Pierce the Veil', "Veilwalker's Shroud", 'a', 'te da va ba tl ap'], ['Gunslinger', 'Deadeye Flintlocks', 'a', 'te da mj ba hy va']],
  LN: [['Laguna Blade', 'Splintered Bolt', 'm', 'fb bs tl oc sp sf'], ['Dragon Slave', 'Dragon Wings', 'm', 'fb bs oc tl sp dw']],
  IV: [['Alacrity', "Gaster's Focusing Lens", 'a', 'te ba hp tr pal ap'], ['Deafening Blast', "Buluphont's Aureal Halo", 'm', 'fb bs oc tl sp sf']],
  SB: [['Bulldoze', "Imperator's Regalia", 't', 'sl mh oc sp gr ap'], ['Charge of Darkness', 'Frenzied Whistle', 't', 'sb rd mh va gr ap']]
};
// lối theo các quà riêng còn lại
const RB2 = {
  LC: [['Press The Attack', 'Pyrebrand', 't', 'te rd sa ar gr vr'], ['Overwhelming Odds', 'Bronze Legion Emblem', 'a', 'te rd da sp sa ap']],
  MC: [['Dispose', "Porter's Gauntlets", 't', 'te rd mh oc sp ar'], ['Rebound', 'Springstep Boots', 'a', 'te da rd sa sp ap']],
  WR: [['Shackleshot', 'Sunbreeze Twine', 'a', 'te da hy ba wg ap'], ['Powershot', "Behemoth's Sinew", 'm', 'te oc sf sp tr ap']],
  LG: [['Catchy Lick', 'Bottomless Gullet', 't', 'gg gr rd sp ar ap'], ['Croak of Genius', 'Swan Song Score', 's', 'gg rd oc sp tl wb']],
  TB: [['Timber Chain', 'Lifeline Chain', 't', 'gg bs oc sp ar tc'], ['Whirling Death', 'Whirlwind Rig', 'm', 'gg bs oc sp tl ap']],
  MS: [['Spear of Mars', 'Boomstick', 'm', 'te rd sp tl mh ap'], ["God's Rebuke", 'Total Rebuke', 'a', 'sb rd sa sp pe ap']],
  OR: [["Fortune's End", 'Wheel of Fortune', 'm', 'fb bs oc tl sp dw'], ["Fate's Edict", "Fatespinner's Threads", 's', 'gg bs tl sp ar wb']],
  KL: [['Blinding Light', 'Sanctified Shroud', 's', 'gg oc tl sp wb ar'], ['Chakra Magic', 'Prayer Beads', 's', 'gg rd oc sp ts wb']],
  KZ: [['Shodo Sai', "Adept's Talon", 't', 'te sa da rd bf sp'], ['Grappling Claw', "Kraw's Old Faithful", 'a', 'sb da sa oc sp wg'], ["Raven's Veil", "Shadowhawk's Charm", 'a', 'te da sp wg bf ap']],
  TW: [['Battle Stance', 'Trick Hatchets', 'a', 'te da hy sa wg va'], ['Whirling Axes (Ranged)', "Berserker's Kit", 'a', 'te da sp sa wg ap'], ['Battle Trance', 'Hypnotic Salts', 'a', 'te da rd bf wg va']],
  VS: [['Dissimilate', 'Rift Aid Kit', 's', 'gg bs oc sp tl wb'], ['Resonant Pulse', 'Reverberating Gloves', 'a', 'te da sp mj va ap']],
  AW: [['Flux', 'Flux Capacitor', 'm', 'fb tl sp sf bd tr'], ['Tempest Double', 'Attunement Core', 'a', 'te mj sp da ba wg']],
  SF: [['Firesnap Cookie', 'Sugarsnaps', 's', 'fb oc gr sp tl wb'], ['Mortimer Kisses', 'Autocannon', 'm', 'fb oc bs tl sp ts']],
  VN: [['Snakekiss', 'Serpent Locket', 's', 'gg oc sp tl tc wb'], ['Plague Ward', 'Nesting Urn', 'm', 'gg oc bs sp tl ap']],
  DS: [['Surge', "Damathryx' Belt", 's', 'gg rd oc sp wb ar'], ['Vacuum', 'Quantum Knuckles', 'm', 'te oc tl sp sf ap']],
  MR: [['Sacred Arrow', 'Moonlit Fletching', 'm', 'te oc tl sp sf ap'], ['Leap', 'Moonstrider Saddle', 'a', 'te da hy sp ba ap']],
  AX: [['Culling Blade', "Executioner's Whetstone", 't', 'te rd sp mh sa ap'], ['Battle Hunger', 'Bloody Stew', 't', 'te rd sp ar tl sh']],
  UR: [['Earthshock', 'Dirty Claws', 'a', 'te sa sp bf wg ap'], ['Overpower', 'Sharp Shredders', 'a', 'te da sa rd bf wg']],
  SN: [['Headshot', 'Sawed-off Barrel', 'a', 'te da hy sp wg ap'], ['Shrapnel', 'Flak Bombs', 'm', 'te tl sp ts ks ap']],
  DZ: [['Shallow Grave', "Gravedigger's Cloak", 's', 'gg oc sp tl tc wb'], ['Nothl Projection', 'Nothl Sigil', 'a', 'te da wg hp sp ap']],
  HW: [['Bushwhack', "Bandit's Net", 'm', 'fb oc tl sp sf ts'], ['Sharpshooter', 'Squirrel Scope', 'm', 'fb oc tl sp sf ap']],
  DB: [['Celestial Hammer', 'Gleaming Hammer', 't', 'gg rd sp mh ar ap'], ['Solar Guardian', 'Pulsar Explosion', 'a', 'te rd da sp sa ap']],
  KK: [['X Marks the Spot', 'Sea Legs', 'm', 'te oc sp tl ww gr'], ['Torrent', 'Tiny Boat', 'm', 'te oc rd sp tl ap']],
  TC: [['Blast Off!', 'Medic Spring', 's', 'gg oc bs sp tl wb'], ['Proximity Mines', 'Bombastic Ordnance', 'm', 'fb bs oc tl sp sf']],
  BB: [['Eldritch Grasp', 'Fertile Wraps', 'm', 'gg bs oc tl sp sf'], ['The Howling Mass', "Engorger's Orb", 'm', 'gg bs rd oc sp ap']],
  CM: [['Crystal Nova', 'Frosty Locket', 's', 'gg oc bs tl sp ar'], ['Arcane Aura', 'Chilling Cane', 'm', 'fb bs tl oc sp sf']],
  GY: [['Rocket Barrage', 'Rocket Rig', 'm', 'te oc tl sp sf sh'], ['Homing Missile', "Aviator's Radio", 'm', 'te oc sp tl ks ap']],
  MU: [['The Calling', 'Revenant Charm', 'm', 'te bs oc tl sp sf'], ['Dead Shot', 'Restless Round', 'm', 'te oc bs tl sp ts']],
  LN: [['Light Strike Array', 'Brightest Core', 'm', 'fb bs oc tl sp ts'], ['Fiery Soul', 'Smoldering Soul', 'a', 'te da mj ba hy va']],
  IV: [['Cold Snap', "Sadron's Fourfold Splinter", 'm', 'te oc bs sp sf ap'], ['Chaos Meteor', "Tarak's Triune Orb", 'm', 'fb bs tl oc sp dw'], ['Sun Strike', 'Sol Apex Mirror', 'm', 'fb oc tl bs sp ts']],
  SB: [['Greater Bash', 'Heavy Dice', 't', 'sl rd mh sp gr ap'], ['Nether Strike', 'Planeshifting Gauntlets', 'a', 'sb rd va sp gr ap']]
};
for (const c in RB2) RB[c].push(...RB2[c]);
const RTY = { a: ['Đánh thường', 'Đồ sát thương, tốc đánh và chí mạng'], m: ['Phép', 'Đồ phép, mana và giảm hồi chiêu'], t: ['Chống chịu', 'Máu, giáp và hào quang cho đội'], s: ['Hỗ trợ', 'Hồi máu, hồi chiêu và đồ cứu đội'] };
// mốc: vàng cộng dồn mỗi người nhận trong các màn chính
const RST = [['Đầu trận', 'tới boss màn 4', 5400, 'Một mạng giá 500 đến 800 vàng tùy độ khó, nên có sẵn trước boss.'], ['Đồ chính', 'tới boss màn 9', 15150, 'Ghép xong hai món mạnh nhất rồi mới rải vàng. Cổ vật chỉ ghép được khi công thức hiện trong shop, nên cầm sẵn nguyên liệu.'], ['Tăng lực', 'tới màn 13', 25650, 'Gắn cường hóa Hiếm trở lên vào món đã chốt. Doozy ở màn 12, 13 bán thêm lượt dùng.'], ['Đủ 6 ô', 'nếu dư vàng', 1e9, 'Cần thêm vàng từ màn phụ, sao và Fortuna. Giữ mạng quan trọng hơn món thứ sáu.']];
const RBOOT = ['te', 'sb', 'sl', 'gg', 'fb'].map(k => RIT[k]).concat('Boots of Bearing');
const isBoot = i => RBOOT.includes(i.n), rk = c => D.items.find(i => i.n === RIT[c] && i.q.length).k;
let RUN = null, RUNM = {}, RH = [], runT;
const newRun = (h, b = 0) => ({ h, b, s: [], i: RB[h][b][3].split(' ').map(rk), o: [{}, {}, {}, {}, {}, {}], st: 0 });
const okRun = r => r && hero[r.h] && RB[r.h][r.b] && Array.isArray(r.i) && r.i.length === 6 && r.i.every(k => item[k]?.q.length) && Array.isArray(r.o) && r.o.length === 6 && Array.isArray(r.s);
// màn vừa xong (0 = chưa vào màn 1), mốc suy ra từ màn
const RGR = [[0, 1, 2, 3], [4, 5, 6, 7, 8], [9, 10, 11, 12, 13]], rst0 = n => n < 4 ? 0 : n < 9 ? 1 : 2, rrd = r => Number.isInteger(r.rd) ? r.rd : [0, 4, 9, 13][r.st];
const RINF = r => {
  const n = rrd(r), d = D.rounds[n - 1], x = D.rounds[n], who = NPCR().filter(y => NPCD[y.s].r.includes(n)), shop = NPCD['automaton-bristleback'].r.includes(n), vip = who.filter(y => y.g), oth = who.filter(y => !y.g && y.s !== 'automaton-bristleback' && (y.s !== 'rubick')), rub = who.some(y => y.s === 'rubick');
  const bs = n === 3 ? D.bosses.filter(b => b.st === 1) : n === 8 ? D.bosses.filter(b => b.st === 2) : n === 13 ? D.bosses.filter(b => b.st === 3) : [], P = L => L.map(y => `<a class="np${y.g ? ' vip' : ''}" href="#npc-${y.s}" data-np="${y.k}">${ico(y, 'np1 npi')}${esc(y.n)}</a>`).join('');
  return `<section class="bx rin"><div><h3>${n ? 'Hậu trường sau màn ' + n : 'Trước màn 1'}</h3><p class="sm">${!n ? 'Crumpy đưa ba quà lưu niệm, bạn lấy miễn phí một. Luôn có một quà riêng của tướng. Chưa có shop.' : shop ? `Shop bày đồ tới <b>${num(d.s)}</b> vàng, làm mới lần đầu <b>${RRC(d.rr)}</b> vàng.` : 'Không có shop. Crumpy cho quà lưu niệm hoặc cường hóa cho quà.'}</p>${oth.length ? `<div class="npcs">${P(oth)}</div>` : ''}${vip.length ? `<p class="soft sm">Nếu xong mục tiêu phụ, gặp một trong: ${vip.map(y => `<a href="#npc-${y.s}" data-np="${y.k}">${esc(y.n)}</a>`).join(', ')}.</p>` : ''}${rub ? `<p class="soft sm">Ở Điên rồ có thể gặp <a href="#npc-rubick" data-np="${who.find(y => y.s === 'rubick').k}">Rubick</a>.</p>` : ''}</div>
<div><h3>Sắp tới: ${n < 13 ? 'màn ' + (n + 1) + (bs.length ? ', boss' : x.g ? '' : ', màn phụ') : 'Hồi kết chung cuộc'}</h3>${bs.length ? `<p class="sm">${bs.length > 1 ? 'Gặp một trong ba boss. Dấu hiệu và cách né ở khung Boss màn ' + (n + 1) + '.' : 'Đánh Cogliacci. Không có shop giữa hai pha.'}</p>` : `<p class="sm">${x.g ? `Thường được khoảng <b>${num(GEST[n])}</b> vàng, ${x.d} giây.` : `Màn phụ ${x.d} giây, chết không mất mạng. Thường được khoảng <b>${num(GEST[n])}</b> vàng.${x.f ? ` Hạng nhất thêm ${x.f} vàng.` : ''}`}</p><p class="soft sm">Có thể gặp: ${x.e.map(e => esc(e.n)).join(', ')}. <a href="#round-${n + 1}">Xem trong màn có gì</a></p>`}</div></section>`
};
const RBK = r => {
  const n = rrd(r); if (![3, 8, 13].includes(n)) return ''; const L = RBNX(r), all = D.bosses.filter(b => b.st === (n < 4 ? 1 : n < 9 ? 2 : 3)), one = L.length === 1, far = hero[r.h].v.x, own = new Set(r.i);
  const free = [5, 4, 3, 2, 1, 0].filter(j => !isBoot(item[r.i[j]]) && !Object.keys(r.o[j]).length)[0];
  const go = (b, h, t) => `<button class="btn${h ? '' : ' go'}" data-act="bgo" data-v="${b.s}${h}">${t}</button>`;
  return `<section class="bx rbk"><h2>Boss màn ${n + 1}</h2>${all.length > 1 ? `<p class="soft sm">${one ? 'Bấm lại để bỏ chọn.' : 'Vào màn thấy con nào thì bấm con đó.'}</p><div class="rbks">${all.map(b => `<button data-act="rbk" data-v="${b.s}" aria-pressed="${one && L[0] === b}">${ico(unit[b.u], 'cap')}<b>${esc(unit[b.u].n)}</b></button>`).join('')}</div>` : ''}
${one ? '' : '<div class="rbk3">'}${L.map(b => { const F = FIGHT[b.s], u = unit[b.u], I = GUIDE[b.s].i.filter(x => canGet(r.h, x[0])); return `<div class="rbkb${one ? ' on1' : ''}"><h3>${ico(u, 'cap')}${esc(u.n)}</h3>${one ? `<p>${chip(f4(F.i), u.n)}</p>` : ''}<ol>${F.m.map(([t, x]) => `<li><b>${esc(t)}</b>${one ? `<span>${chip(f4(x), u.n)}</span>` : ''}</li>`).join('')}</ol>
${I.length ? `<p class="rbkh">Đồ nên mang</p><ul class="rbki">${I.map(([k, w]) => `<li>${il(k)}${one ? `<span>${esc(w)}</span>` : ''}${own.has(k) ? '<em>Có trong bộ</em>' : one && item[k].q.length && item[k].c >= 3500 && !isBoot(item[k]) && free != null ? `<button data-act="rch" data-v="${free}|${k}">Thay ${esc(item[r.i[free]].n)}</button>` : ''}</li>`).join('')}</ul>` : ''}
<div class="bar">${go(b, '', `Cách đánh cho ${far ? 'tay dài' : 'cận chiến'}`)}${b.p2 && S.bl > 3 ? go(b, '-2', 'Pha 2') : ''}</div></div>` }).join('')}${one ? '' : '</div>'}</section>`
};
let CPT = !!LS.get('mom-cpt');
const rget = () => { if (!okRun(RUN)) { const l = LS.get('mom-run'); RUN = okRun(l) ? l : newRun('LC'); const m = LS.get('mom-runs') || {}; for (const c in m) if (okRun(m[c])) RUNM[c] = m[c]; if (okRun(l)) RUNM[l.h] = l } return RUN };
const rsave = () => { RUNM[RUN.h] = RUN; LS.set('mom-run', RUN); LS.set('mom-runs', RUNM); clearTimeout(runT); if (!mode) LATE.run = rsave; if (mode === 'local') { SESD = 1; LS.set('mom-syn', 0) } if (mode === 'db') runT = setTimeout(() => store(base() + '/lists/plans', 'run', { id: 'run', r: JSON.parse(JSON.stringify(RUN)), m: JSON.parse(JSON.stringify(RUNM)) }), 900) };
const rdo = f => { const p = JSON.stringify(rget()); f(RUN); if (JSON.stringify(RUN) !== p) { RH.push(p); if (RH.length > 30) RH.shift() } rsave(); tipOff(0); keep(show) };
// cách ghép theo thuộc tính của tướng
const rq = (k, a) => { const q = item[k].q; return !q.length ? null : q[k === 'power_treads' ? { int: 1, agi: 2 }[a] || 0 : k === 'dc_apex' ? { int: 1, agi: 2 }[a] || 0 : k === 'dc_vambrace' ? { int: 1, agi: 2 }[a] || 0 : 0] };
const rlf = (k, a, o = []) => { const q = rq(k, a), i = item[k]; if (!q) { o.push({ k, c: i.c }); return o } q.forEach(x => rlf(x, a, o)); if (i.r) o.push({ k: 'r:' + k, c: i.r }); return o };
const rcost = (k, a) => rlf(k, a).reduce((s, x) => s + x.c, 0);
const rnm = k => k.startsWith('r:') ? 'Công thức ' + item[k.slice(2)].n : item[k].n;
const rmid = (k, a) => { const q = rq(k, a).filter(x => item[x].q.length); return isBoot(item[k]) ? q.find(x => /treads|boots/.test(x)) || q[0] : q.sort((x, y) => rcost(y, a) - rcost(x, a))[0] };
// mục tiêu của từng ô ở từng mốc, theo số vàng
// thứ tự ưu tiên của ô: món 1, món 2, nâng giày, rồi các món còn lại; giày cơ bản luôn trước tiên
const rprio = (r, x) => { const boot = r.i.findIndex(k => isBoot(item[k])), o = [0, 1, 2, 3, 4, 5].filter(n => n !== boot).indexOf(x.n); return x.n === boot ? (x.t === x.k ? (Object.keys(r.o[x.n]).length && rleft(rparts(rmid(x.k, hero[r.h].a), hero[r.h].a, r.o[x.n])) === 0 ? 1.5 : -1) : -1) : o };
const rplan = r => {
  const a = hero[r.h].a, T = [0, 0, 0, 0, 0, 0].map(() => null), out = [], G = [], boot = r.i.findIndex(k => isBoot(item[k]));
  if (boot >= 0) { const m = rmid(r.i[boot], a); if (m) G.push([boot, m, -1]) }
  [0, 1, 2, 3, 4, 5].filter(n => n !== boot).forEach((n, j) => { const m = rmid(r.i[n], a); if (m) G.push([n, m, j]); G.push([n, r.i[n], j]); if (j === 1 && boot >= 0) G.push([boot, r.i[boot], 1.5]) });
  let used = 0; const val = n => T[n] ? rcost(T[n], a) : 0;
  for (const [, , B] of RST) { let stop = 9; for (const [n, k, o] of G) { if (o > stop + 1) break; const d = rcost(k, a) - val(n); if (d <= 0) continue; if (used + d <= B) { T[n] = k; used += d } else stop = Math.min(stop, o) } out.push({ t: [...T], c: used }) }
  return out
};
// phần đã mua của một ô: số lượng theo từng nguyên liệu
const rparts = (k, a, own) => { const c = { ...own }; return rlf(k, a).map(p => { const y = (c[p.k] || 0) > 0; if (y) c[p.k]--; return { ...p, y } }) };
const rleft = L => L.reduce((s, p) => s + (p.y ? 0 : p.c), 0);
const RW = { a: /thuộc tính đã chọn|mọi chỉ số|sức đánh|tốc đánh|Nhanh nhẹn|hút máu$|tầm đánh|damage/, m: /thuộc tính đã chọn|mọi chỉ số|Trí tuệ|mana|hồi chiêu|phép|spell|phạm vi/, t: /thuộc tính đã chọn|mọi chỉ số|giáp|máu|kháng|Sức mạnh|né đòn/, s: /thuộc tính đã chọn|mọi chỉ số|mana|hồi chiêu|hồi phục|tốc chạy|hồi máu|giáp/ };
const rscore = (i, r) => { const t = RB[r.h][r.b][2], p = (POP[r.h] || []).find(x => x[0] === i.n), top = (i.top || []).find(x => x[0] === r.h), m = i.s.filter(x => RW[t].test(x) && !(t === 'm' && /kháng phép/.test(x))).length; return i.w + m * 5 + (top ? 7 : 0) + (p ? p[2] / 5 : 0) + (i.w ? Math.log10((i.b2 || 1)) : 0) };
const rcand = (r, n) => { const cur = item[r.i[n]], b = isBoot(cur); return D.items.filter(i => i.h.includes(r.h) && i.q.length && i.c >= 3500 && i.w && !r.i.includes(i.k) && isBoot(i) === b).sort((x, y) => rscore(y, r) - rscore(x, r)).slice(0, 12) };
const rtop = (i, h) => { const p = (POP[h] || []).find(x => x[0] === i.n), t = (i.top || []).find(x => x[0] === h); return p ? `${esc(hero[h].n)} thắng ${p[1]}%` : t ? `${esc(hero[h].n)} thắng ${t[1]}%` : `thắng chung ${pc(i.w.toFixed(0))}` };
// giá theo cây nâng cấp người dùng đã lưu
// ----- cây nâng cấp -----
const TPRE = [['Người mới', '0,4,0,0,0,0,0,0'], ['Khởi đầu', '1,4,4,0,0,2,0,0'], ['An toàn', '0,8,0,4,0,0,0,0'], ['Đánh thường', '0,8,0,0,0,0,8,0'], ['Pháp sư', '0,8,0,0,0,0,0,8']];
const TNI = { 'Vàng khởi điểm': 'coins', 'Làm mới rẻ': 'clockwise-rotation', 'Thêm ưu đãi ngắn hạn': 'hourglass', 'Miễn phí làm mới': 'rolling-dices', 'Thêm ô cửa hàng': 'shop', 'Sinh lực': 'heart-plus', 'Năng lượng': 'water-drop', 'Thuốc mạnh': 'heart-bottle', 'Thêm mạng': 'hearts', 'Thêm mạng tối đa': 'crowned-heart', 'Thuộc tính': 'muscle-up', 'Mọi thuộc tính': 'triorb', 'Cường hóa khởi đầu': 'cog', 'Nâng cấp cường hóa khởi đầu': 'upgrade', 'Ưu đãi khủng hơn': 'gem-pendant', 'Cường hóa rẻ hơn': 'gear-hammer', 'Mạng rẻ': 'heart-necklace', 'Nhiều ưu đãi hơn': 'star-swirl', 'Bùa may mắn': 'fairy', 'Cường hóa huyền thoại': 'crystal-shine', 'Thêm cường hóa': 'big-gear', 'Kháng phép': 'magic-swirl', 'Thoăn thoắt': 'running-shoe', 'Giáp': 'shield', 'Né đòn': 'dodging', 'Siêu thoăn thoắt': 'sonic-shoes', 'Sát thương đánh': 'broadsword', 'Tốc độ đánh': 'crossed-swords', 'Tầm đánh': 'bow-arrow', 'Tốc độ đánh khủng': 'sword-spin', 'Hút máu': 'fangs', 'Tầm thi triển': 'echo-ripples', 'Cường hóa phép': 'fire-spell-cast', 'Thời gian hồi giảm': 'metronome', 'Vùng ảnh hưởng': 'sonic-boom', 'Hút máu phép': 'vampire-cape' };
// câu ngắn cho từng nấc, # là con số lấy từ mô tả (không có số thì là 1)
// một ảnh cho mỗi loại nâng cấp, dùng chung ở mọi nấc cùng tên
const TUP = {}, tup = n => TUP[n] ??= { up: 1, k: slug(n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')), n, i: TNI[n] || 'upgrade' };
// ảnh dán vào nấc: nền trong suốt thì chừa lề trong vòng tròn, ảnh chụp có nền thì phủ kín
const UOP = {}, upc = n => {
  const k = pkey(tup(n)), d = PICS[k]; if (!d) return ''; if (UOP[k]?.d === d) return UOP[k].o ? 'opq' : '';
  UOP[k] = { d, o: 0 }; const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 16, 16); const p = x.getImageData(0, 0, 16, 16).data; let a = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > 230) a++; if (a > 240) { UOP[k].o = 1; if (location.hash === '#tree') keep(show) } } catch { } }; im.src = d; return ''
};
const TNT = { 'Vàng khởi điểm': '+# vàng đầu lượt', 'Làm mới rẻ': '−#% giá làm mới', 'Thêm ưu đãi ngắn hạn': '+# ưu đãi ngắn hạn', 'Miễn phí làm mới': '# lượt làm mới miễn phí', 'Thêm ô cửa hàng': '+# món trong shop', 'Sinh lực': '+# máu mỗi cấp', 'Năng lượng': '+# mana mỗi cấp', 'Thuốc mạnh': '+#% hiệu quả thuốc', 'Thêm mạng': '+# mạng đầu lượt', 'Thêm mạng tối đa': '+# mạng tối đa và đầu lượt', 'Thuộc tính': '+# thuộc tính chính', 'Mọi thuộc tính': '+# mọi thuộc tính', 'Cường hóa khởi đầu': '# cường hóa có sẵn', 'Nâng cấp cường hóa khởi đầu': 'Cường hóa có sẵn +# bậc', 'Ưu đãi khủng hơn': 'Món giảm giá −#% nữa', 'Cường hóa rẻ hơn': '−#% giá cường hóa', 'Mạng rẻ': '−#% giá mạng', 'Nhiều ưu đãi hơn': '#% có thêm món giảm giá', 'Bùa may mắn': '+# May mắn', 'Cường hóa huyền thoại': 'Gấp đôi cơ hội Huyền thoại', 'Thêm cường hóa': '+# món có sẵn cường hóa', 'Kháng phép': '+#% kháng phép', 'Thoăn thoắt': '+# tốc chạy', 'Giáp': '+# giáp', 'Né đòn': '+#% né đòn', 'Siêu thoăn thoắt': '+#% tốc chạy', 'Sát thương đánh': '+# sức đánh', 'Tốc độ đánh': '+# tốc đánh', 'Tầm đánh': '+# tầm đánh', 'Tốc độ đánh khủng': '+#% tốc đánh', 'Hút máu': '+#% hút máu', 'Tầm thi triển': '+# tầm phép', 'Cường hóa phép': '+#% cường hóa phép', 'Thời gian hồi giảm': '−#% hồi chiêu', 'Vùng ảnh hưởng': '+# vùng ảnh hưởng', 'Hút máu phép': '+#% hút máu phép' };
const TPD = { 'Cửa hàng': 'Thêm vàng đầu lượt, thêm lựa chọn trong shop và làm mới rẻ hơn.', 'Tài nguyên': 'Máu, mana, thuốc và mạng. Nấc 4 cho một mạng nên thường mở trước nhất.', 'Tăng lực': 'Thuộc tính cố định và một cường hóa ngẫu nhiên có sẵn khi vào lượt.', 'Giảm giá': 'Món giảm giá rẻ hơn nữa, mạng và cường hóa rẻ hơn.', 'Vận may': 'May mắn và cơ hội ra cường hóa Huyền thoại.', 'Sinh tồn': 'Kháng phép, giáp, né đòn và tốc chạy.', 'Tấn công': 'Sức đánh, tốc đánh, tầm đánh và hút máu.', 'Phép': 'Tầm phép, cường hóa phép, hồi chiêu và vùng ảnh hưởng. Nhánh duy nhất cần 20 điểm, vì nấc 6 giá 4.' };
const TNO = { 'Sinh lực': 'Tướng càng lên cấp càng được nhiều.', 'Năng lượng': 'Tướng càng lên cấp càng được nhiều.', 'Nhiều ưu đãi hơn': 'May mắn làm tăng cơ hội này.' };
const tnum = x => +((x[2].match(/\d+/) || [1])[0]), tfx = (x, v = tnum(x)) => (TNT[x[0]] || x[0]).replace('#', v);
// thứ tự hiện trên trang; cây đã lưu và mã cây vẫn theo thứ tự trong data
const TOR = ['Tăng lực', 'Tài nguyên', 'Tấn công', 'Phép', 'Sinh tồn', 'Cửa hàng', 'Giảm giá', 'Vận may'], tord = () => D.upgrades.map((p, i) => [p, i]).sort((a, b) => TOR.indexOf(a[0].n) - TOR.indexOf(b[0].n));
const tused = T => D.upgrades.reduce((a, p, i) => a + p.l.slice(0, T[i]).reduce((y, n) => y + n[1], 0), 0), tcog = n => n * (19 + n);
const tgain = T => { const m = new Map(); tord().forEach(([p, i]) => p.l.slice(0, T[i]).forEach(x => { const o = m.get(x[0]) || { x, v: 0 }; o.v += tnum(x); m.set(x[0], o) })); const a = m.get('Thêm mạng'), b = m.get('Thêm mạng tối đa'); if (a) a.v += b ? b.v : 0; return [...m.values()].map(o => o === b ? `+${b.v} mạng tối đa (giữ được ${3 + b.v})` : tfx(o.x, o.v)) };
const tput = (T, m = '') => { if (T.join() !== S.tr.join()) { S.th.push(S.tr.slice()); if (S.th.length > 40) S.th.shift(); S.tr = T } S.tm = m; saveTree() };
document.addEventListener('change', e => {
  const t = e.target; if (t.matches?.('[data-tb]')) act.tbg(t.value.replace(/\D/g, ''));
  if (t.matches?.('[data-tc]') && t.value.trim()) { const m = t.value.match(/[0-8](?:[-, ][0-8]){7}/); if (m) { const T = m[0].split(/[-, ]/).map(Number), u = tused(T); if (u > 80) { S.tm = `Cây này cần ${u} điểm, game chỉ cho tối đa 80.`; return keep(show) } if (u > S.bg) S.bg = u; tput(T, `Đã nhập cây ${u} điểm. Bấm Hoàn tác để về cây cũ.`) } else { S.tm = 'Mã không đúng. Mã có 8 số, ví dụ 0-8-0-4-0-0-0-0.'; keep(show) } }
});
const TB = () => { const L = n => S.tr[D.upgrades.findIndex(p => p.n === n)] || 0, d = L('Giảm giá'), c = L('Cửa hàng'); return { d, life: d >= 4 ? 15 : 0, sale: 20 + (d >= 1) + (d >= 3) + (d >= 6 ? 3 : 0), aug: (d >= 2) + (d >= 5 ? 2 : 0) + (d >= 7 ? 2 : 0), rr: c >= 2 ? 5 : 0, any: S.tr.some(x => x > 0) } };
const LPT = v => TB().life ? `<b>${LP(v)}</b> <s class="soft">${v}</s>` : String(v);
const lifeP = () => Math.min(800, 400 + 100 * S.bl), setBl = v => { S.bl = Math.max(1, Math.min(100, Math.round(+v) || 1)); LS.set('mom-bl', S.bl) };
{ const v = LS.get('mom-bl'); if (Number.isInteger(v) && v > 0 && v < 101) S.bl = v }
const LP = v => Math.round(v * (1 - TB().life / 100));
// giá làm mới shop: game làm tròn xuống (50 giảm 5% ra 47)
const RRC = x => Math.floor(x * (100 - TB().rr) / 100);
const TBN = () => { const t = TB(); return `<p class="soft sm rtn">${t.d ? `Đã tính theo cây nâng cấp của bạn: ${[t.life && `mạng rẻ hơn ${t.life}%`, `món giảm giá trong shop −${t.sale}%`, t.aug && `cường hóa rẻ hơn ${t.aug}%`].filter(Boolean).join(', ')}.` : t.any ? 'Cây nâng cấp của bạn chưa mở nhánh Giảm giá, đang tính giá gốc.' : 'Bạn chưa nhập cây nâng cấp, đang tính giá gốc.'} <a href="#tree">${t.any ? 'Sửa cây' : 'Nhập cây'}</a></p>` };
// ----- vàng, shop và so quà -----
const rfree = r => r.g == null ? null : Math.max(0, r.g - (r.lf ? LP(lifeP()) : 0));
// vàng của các màn chưa cộng: r.gd là màn cuối cùng đã tính vào ô vàng
const GEST = [1000, 1500, 1700, 2300, 3000, 2500, 2800, 3000, 3300, 3500, 3600, 4500, 4900]; // vàng thực nhận mỗi màn, số giữa của các trận thắng: màn 1-8 theo 7 trận, màn 9-13 theo 4 trận
const rgain = r => { const n = rrd(r), sum = (a, b) => GEST.slice(a, b).reduce((t, x) => t + x, 0); if (r.g != null) return sum(r.gd ?? n - 1, n); const own = r.o.reduce((t, o) => t + Object.entries(o).reduce((q, [k, c]) => q + c * (k.startsWith('r:') ? item[k.slice(2)].r : item[k].c), 0), 0); return Math.max(0, sum(0, n) - own) };
const rpay = (r, c) => { if (r.g != null) r.g = Math.max(0, r.g - c) };
const rtree = (k, a, s = new Set()) => { if (s.has(k)) return s; s.add(k); (rq(k, a) || []).forEach(x => rtree(x, a, s)); return s };
// phần còn phải mua của món k nếu lắp vào ô n
const rmiss = (r, n, k) => { const a = hero[r.h].a, fin = rlf(r.i[n], a), own = { ...r.o[n] }, need = {}; fin.forEach(p => need[p.k] = (need[p.k] || 0) + 1); const out = []; rlf(k, a).forEach(p => { const have = own[p.k] || 0; if (have > 0) own[p.k]--; else out.push(p) }); return { out, fits: (() => { const c = {}; out.forEach(p => c[p.k] = (c[p.k] || 0) + 1); return Object.keys(c).every(x => (need[x] || 0) - (r.o[n][x] || 0) >= c[x]) })() } };
// xét một món trong shop: 0 mua ngay, 1 mua nếu dư, 2 đáng cân nhắc, 3 bỏ qua
const rjudge0 = (r, k) => {
  const a = hero[r.h].a, P = rplan(r)[r.st].t, it = item[k], ord = [0, 1, 2, 3, 4, 5].sort((x, y) => rprio(r, { n: x, k: r.i[x], t: P[x] || r.i[x] }) - rprio(r, { n: y, k: r.i[y], t: P[y] || r.i[y] }));
  for (const now of [1, 0]) for (const n of ord) {
    const goal = now ? P[n] : r.i[n]; if (!goal || !rtree(goal, a).has(k)) continue; const m = rmiss(r, n, k); if (!m.out.length || !m.fits) continue;
    const c = m.out.reduce((s, p) => s + p.c, 0), g = item[goal];
    return { l: now ? 0 : 1, n, c, t: k === goal ? (now ? 'Món của bộ, mốc này cần' : 'Món của bộ, mốc sau mới cần') : `Để ghép ${g.n}${now ? '' : ', mốc sau'}` }
  }
  if (ord.some(n => rtree(r.i[n], a).has(k))) return { l: 3, c: 0, t: 'Bạn đã có đủ món này cho bộ' };
  if (it.h.includes(r.h) && it.c >= 3500 && it.w && it.q.length) {
    const s = rscore(it, r), core = [0, 1, 2, 3, 4, 5].filter(n => !isBoot(item[r.i[n]])).slice(0, 2), w = ord.filter(n => isBoot(item[r.i[n]]) === isBoot(it) && !core.includes(n) && !Object.keys(r.o[n]).length).map(n => [n, rscore(item[r.i[n]], r)]).sort((x, y) => x[1] - y[1])[0];
    if (w && s > w[1] + 6) return { l: 2, c: rcost(k, a), sw: w[0], t: `Có thể thay ${item[r.i[w[0]]].n} (${rtop(item[r.i[w[0]]], r.h)}), món này ${rtop(it, r.h)}` }
    return { l: 3, c: rcost(k, a), t: `Dùng được nhưng không hơn món nào trong bộ, ${rtop(it, r.h)}` }
  }
  return { l: 3, c: it.c, t: 'Không dùng để ghép món nào trong bộ' }
};
// boss kế tiếp của lượt: boss đã chọn, hoặc mọi boss có thể gặp
const RBNX = r => { const n = rrd(r), L = D.bosses.filter(b => b.st === (n < 4 ? 1 : n < 9 ? 2 : 3)), p = L.find(b => b.s === r.bo); return p ? [p] : L };
const canGet = (h, k) => !item[k].h.length || item[k].h.includes(h);
const rjudge = (r, k) => {
  const j = rjudge0(r, k); if (j.l < 3 || !j.c || !canGet(r.h, k)) return j;
  const L = RBNX(r).filter(b => GUIDE[b.s].i.some(x => x[0] === k)); if (!L.length) return j;
  return { l: 2, c: j.c, t: `Tốt khi gặp ${L.map(b => unit[b.u].n).join(', ')}: ${GUIDE[L[0].s].i.find(x => x[0] === k)[1]}` }
};
const RVD = ['Mua ngay', 'Mua nếu dư vàng', 'Đáng cân nhắc', 'Bỏ qua'];
const RFT = { a: [/đòn đánh|sức đánh|tốc đánh|chí mạng|chém lan|đánh thường|đánh trúng/i, 'hợp đồ đánh thường'], m: [/kỹ năng|phép|mana|hồi chiêu|chiêu/i, 'hợp đồ phép'], t: [/khiên|giáp|máu|chịu|chặn/i, 'giúp trụ lâu hơn'], s: [/đồng đội|cả đội|hồi máu|khiên|hào quang/i, 'giúp cả đội'] };
// quà dùng chung hợp kiểu đồ nào, chấm tay theo tác dụng: a đánh thường, m phép, t chống chịu, s hỗ trợ, rỗng là kiểu nào cũng được. Quà mới chưa chấm thì đoán theo mô tả
const SFT = {"Slyrak's Heart":"a","Oyo Malt Draught":"t","Nightsilver Glaive":"a","Strygwyr's Tooth":"m","Fundamental Threads":"s","Gummy Vitamin":"a","Aggron's Lucky Tibia":"ms","Side Gunner":"a","Claszureme Cloak":"t","Gorgon's Gem":"m","Spectral Prowlers":"s","Stormcrafter's Armor":"tm","Trample Claws":"a","Gatling Core":"a","Chaotic Sacrifice":"","Razzil's Midas Tonic":"","Admiral's Cutlass":"at","Slom Whistle":"t","Aiushtha's Pendant":"","Lightning General's Hat":"am","Shodo Tanto":"a","Paragon's Hammer":"as","Zaru'Kina Cape":"a","Flightless Tachi":"a","Frostburn Skull":"m","Veil of Avernus":"t","Nishai Totem":"mt","Old Pebble":"at","Phoenix Ash":"t","Shopkeeper's Favor":"","Aziyog Scythe":"a","Jaw of the Vile":"at","Snowball from Cobalt":"a","Circlet of the Omniscience":"s","Staff of the Scion":"m","Olympian Gauntlets":"a","Nothl Spear":"at","Yurnero's Katana":"a","Skeletal Grimoire":"","Axe":"at","Bright Feather":"sm","King's Pincer":"m","Rune Cache":"","Grand Magus Staff":"ms","Fishing Pole":"t","Rigwarl's Backplate":"t","Explosive Boots":"m","Keen Beacon":"m","Ultimyr Hellchains":"ma","Ball of Light":"","Azwraith's Spear":"a","Unicycle":"","Loomkeeper's Chausses":"","Rizzrak's Saw":"tm","Calming Mask":"s","Shadow Priest's Chasuble":"s","Voodoo Staff":"m","Frogling Bell":"sm","Xin's Flame":""};
const sfit = x => SFT[x.n] ?? Object.keys(RFT).filter(k => RFT[k][0].test(x.d)).join('');
// Crumpy cho quà ba lần, mỗi lần lấy một trong ba: trước màn 1, sau boss màn 4, sau boss màn 9
const RGQ = r => { const n = rrd(r), max = n < 4 ? 1 : n < 9 ? 2 : 3, nx = n < 4 ? 4 : n < 9 ? 9 : 0; return { max, nx, now: r.s.length < max && (n < 4 && !r.s.length || n === 4 || n === 9), full: r.s.length >= max, t: nx ? `Quà kế tiếp có sau boss màn ${nx}.` : 'Đây là lần cho quà cuối của lượt.' } };
// không cầm quà riêng thì theo lối nào: lối ưu tiên cùng kiểu với quà đang cầm, bằng nhau thì giữ lối đang chọn, rồi tới lối ưu tiên
const rlead = (r, my) => { const B = RB[r.h], c = B.map((b, i) => i < 2 || i === r.b ? my.filter(x => sfit(x).includes(b[2])).length : 0), m = Math.max(...c); return { n: c[r.b] === m && m ? r.b : m ? c.indexOf(m) : r.b < 2 ? r.b : 0, m } };
const RLEAD = (r, my) => { const B = RB[r.h], L = rlead(r, my), b = B[L.n], on = L.n === r.b, k = RTY[b[2]][0].toLowerCase(), one = my.length === 1, w = one ? esc(my[0].n) : 'Quà đang cầm', ks = one ? [...sfit(my[0])].map(z => RTY[z][0].toLowerCase()) : [];
  const t = L.m ? `${w} hợp kiểu ${one ? ks.join(' và ') : k}. ${on ? `${esc(b[0])} bạn đang chọn cũng là kiểu ${k}, cứ giữ lối này.` : `Nên theo ${esc(b[0])}, cùng kiểu ${k}.`}` : `${w} ${ks.length ? `hợp kiểu ${ks.join(' và ')}, nhưng chưa đáng để bỏ lối ưu tiên` : one ? 'dùng được với mọi lối' : 'không nghiêng về lối nào'}. ${on ? `Cứ giữ ${esc(b[0])}.` : `Nên theo ${esc(b[0])}, lối ưu tiên.`}`;
  return `<p class="rnt rgk"><span>${t} ${RGQ(r).t}</span>${on ? '' : ` <button class="btn" data-act="rbl" data-v="${L.n}">Theo lối ${esc(b[0])}</button>`}</p>` };
// xếp hạng quà: điểm và lý do
const rgift = (r, x) => {
  const B = RB[r.h], n = B.findIndex(b => b[1] === x.n), b = B[r.b], held = B.findIndex(y => D.souvenirs.some(z => r.s.includes(z.k) && z.n === y[1])), why = []; let s = 0;
  if (n >= 0) { if (held < 0) { s = n < 2 ? 100 - n * 4 : 82; why.push('quà riêng, làm mạnh ' + B[n][0]); if (n < 2) why.push('lối ưu tiên của tướng') } else if (B[n][0] === B[held][0]) { s = 96; why.push('cùng chiêu với quà bạn đang cầm') } else { s = n < 2 ? 80 : 72; why.push('quà riêng, nhưng cho chiêu khác: ' + B[n][0]) } }
  else { s = x.m.includes(r.h) ? 52 : 44; why.push(x.m.includes(r.h) ? 'dùng chung, thuộc nhóm chính của tướng' : 'dùng chung, thuộc nhóm linh hoạt') }
  if (n < 0) { const f = sfit(x); if (f.includes(b[2])) { s += 22; why.push(RFT[b[2]][1]) } else if (!f) { s += 8; why.push('kiểu đồ nào cũng dùng được') } else why.push('hợp kiểu ' + [...f].map(z => RTY[z][0].toLowerCase()).join(' và ') + ' hơn') }
  if (x.d.includes(b[0]) && n !== r.b) { s += 12; why.push('có nhắc tới ' + b[0]) }
  return { s, why, n }
};
const RSG = r => {
  const h = hero[r.h], b = RB[r.h][r.b], SO = D.souvenirs.filter(x => x.h.includes(r.h)), rank = x => x.n === b[1] || x.d.includes(b[0]) ? 0 : x.h.length === 1 || h.top.includes(x.n) ? 1 : x.m.includes(r.h) ? 2 : 3;
  return ['Hợp lối đang chọn', 'Riêng của tướng', 'Nhóm chính, ra nhiều hơn', 'Nhóm linh hoạt, ra ít hơn'].map((t, n) => [t, SO.filter(x => rank(x) === n).sort((x, y) => (y.n === b[1]) - (x.n === b[1]) || x.n.localeCompare(y.n))]).filter(x => x[1].length)
};
const RTOOL = (r, h) => {
  if (S.rtab === 's') {
    const L = (S.shl ||= []).filter(k => item[k]).map(k => { const j = rjudge(r, k), sale = (S.shd ||= []).includes(k); return { k, ...j, sale, full: j.c, c: sale ? Math.round(j.c * (1 - TB().sale / 100)) : j.c } }).sort((x, y) => x.l - y.l || y.sale - x.sale || x.c - y.c), q = fold(S.shq || ''), f = rfree(r), hit = i => !q || fold(i.n + ' ' + i.d).includes(q);
    const n0 = rrd(r), cap = n0 ? D.rounds[n0 - 1].s : 0; const G = [['Cổ vật', i => i.a && !i.p && i.h.includes(r.h)], ['Đồ ghép', i => !i.a && i.q.length && canUse(r.h, i.k) && !/^dagon_/.test(i.k)], ['Nguyên liệu', i => !i.q.length && canUse(r.h, i.k)]].map(([t, c]) => [t, D.items.filter(i => c(i) && hit(i)).sort((x, y) => x.c - y.c)]);
    return `<p class="soft sm rex">Bấm những món shop đang bày. Món nào có nhãn giảm giá thì bấm thêm nút −${TB().sale}% ở món đó.${cap && cap < 10000 ? ` Món mờ đắt hơn ${num(cap)} vàng, shop sau màn ${n0} thường chưa bày.` : ''}</p>
${L.length ? `<div class="rvd">${L.map(x => { const i = item[x.k], can = f == null || x.c <= f; return `<div class="v${x.l}">${ico(i, ik(i))}<div><b>${esc(i.n)}</b><small>${esc(x.t)}</small></div><span class="rvt"><em>${x.l === 0 && !can ? 'Để dành vàng' : RVD[x.l]}</em><small${can ? '' : ' class="dn"'}>${x.sale && x.c ? `<s>${num(x.full)}</s> ` : ''}${x.c ? num(x.c) + ' vàng' : ''}${can || !x.c ? '' : ', chưa đủ'}</small></span><span class="rva">${x.full ? `<button data-act="rsd" data-v="${x.k}" aria-pressed="${x.sale}" title="Món này đang giảm giá trong shop">−${TB().sale}%</button>` : ''}${x.l < 2 ? `<button data-act="rby" data-v="${x.n}|${x.k}">Đã mua</button>` : x.l === 2 && x.sw != null ? `<button data-act="rch" data-v="${x.sw}|${x.k}">Thay vào bộ</button>` : ''}<button data-act="rsl" data-v="${x.k}" aria-label="Bỏ ${esc(i.n)} khỏi danh sách">×</button></span></div>` }).join('')}</div>` : ''}
<div class="bar rsf"><input data-in="shq" id="i-shq" type="search" placeholder="Lọc tên món" value="${esc(S.shq || '')}" aria-label="Lọc món trong shop">${L.length ? '<button class="btn" data-act="rsc">Shop làm mới, chọn lại</button>' : ''}</div>
${G.filter(x => x[1].length).map(([t, I]) => `<h3 class="gh2">${t}</h3><div class="rsi">${I.map(i => `<button data-act="rsl" data-v="${i.k}" data-it="${i.k}" aria-pressed="${S.shl.includes(i.k)}" aria-label="${esc(i.n)}"${cap && i.c > cap ? ' class="hi"' : ''}>${ico(i, ik(i))}</button>`).join('')}</div>`).join('') || '<p>Không có món nào khớp.</p>'}`
  }
  const gq = RGQ(r), hv = r.s.map(k => D.souvenirs.find(x => x.k === k)).filter(Boolean);
  if (gq.full && hv.length) return `<div class="rgn"><p>${gq.max === 1 ? `Bạn đã lấy <b>${esc(hv[0].n)}</b>. Mỗi lần Crumpy chỉ cho lấy một quà.` : `Bạn đã lấy đủ ${hv.length} quà tính tới lúc này.`} ${gq.nx ? `Qua boss màn ${gq.nx} mới được chọn tiếp.` : gq.t}</p><div class="bar"><button class="btn go" data-act="rtb" data-v="">Xem đồ mua kế tiếp</button><button class="btn" data-act="sou" data-r="1" data-v="${hv.at(-1).k}">Bấm nhầm, bỏ ${esc(hv.at(-1).n)}</button></div></div>`;
  const C = (S.cmp ||= []).map(k => D.souvenirs.find(x => x.k === k)).filter(x => x && x.h.includes(r.h)).map(x => ({ x, ...rgift(r, x) })).sort((a, b) => b.s - a.s), q = fold(S.cmq || ''), tie = C.length > 1 && C[0].s - C[1].s < 6;
  return `<p class="soft sm rex">Bấm ba món game đang đưa ra. Trang so theo quà bạn đang cầm và lối ${esc(RB[r.h][r.b][0])}.</p>
${C.length ? `<div class="rcg">${C.map((c, n) => `<div class="${n === 0 && C.length > 1 ? 'top' : ''}"><div class="rbh">${ico(c.x, 'so')}<div><b>${esc(c.x.n)}</b>${C.length > 1 ? `<small>${n === 0 ? (tie ? 'Nhỉnh hơn một chút' : 'Nên lấy') : 'Hạng ' + (n + 1)}</small>` : ''}</div></div><p class="sm">${esc(c.why.join(', ').replace(/^./, z => z.toUpperCase()))}.</p><p class="soft sm">${chip(c.x.d, c.x.n)}</p><div class="rsb"><button data-act="rtk" data-v="${c.x.k}">Lấy món này</button><button data-act="rcm" data-v="${c.x.k}">Bỏ</button></div></div>`).join('')}</div>${tie ? '<p class="soft sm">Hai món đầu gần ngang nhau, chọn món bạn quen chơi.</p>' : ''}` : ''}
<div class="bar rsf"><input data-in="cmq" id="i-cmq" type="search" placeholder="Lọc tên quà" value="${esc(S.cmq || '')}" aria-label="Lọc quà lưu niệm"><span class="soft">Đã chọn ${C.length}/3</span></div>
${RSG(r).map(([t, L]) => [t, L.filter(x => !r.s.includes(x.k) && (!q || fold(x.n).includes(q)))]).filter(x => x[1].length).map(([t, L]) => `<h3 class="gh2">${t}</h3><div class="rso rs3">${L.map(x => `<button data-act="rcm" data-v="${x.k}" data-so="${x.k}" aria-pressed="${S.cmp.includes(x.k)}"${C.length > 2 && !S.cmp.includes(x.k) ? ' disabled' : ''}>${ico(x, 'so')}<span>${esc(x.n)}</span></button>`).join('')}</div>`).join('') || '<p>Không có quà nào khớp.</p>'}`
};
Object.assign(V, {
  advisor: () => {
    const r = rget(), h = hero[r.h], a = h.a, B = RB[r.h], b = B[r.b], P = rplan(r), st = r.st, tg = P[st].t, abx = abOf(r.h).find(x => x.n === b[0]);
    const SO = D.souvenirs.filter(x => x.h.includes(r.h)), sk = n => SO.find(x => x.n === n), my = r.s.map(k => SO.find(x => x.k === k)).filter(Boolean);
    const SG = RSG(r);
    const slots = r.i.map((k, n) => { const t = tg[n], L = t ? rparts(t, a, r.o[n]) : [], fin = item[k]; return { k, n, t, L, fin, left: rleft(L), full: rleft(rparts(k, a, r.o[n])) } });
    const need = slots.reduce((s, x) => s + x.left, 0), full = slots.reduce((s, x) => s + x.full, 0), spare = st < 3 ? Math.floor((RST[st][2] - P[st].c) / 50) * 50 : 0;
    const pic = (k, c = '') => k.startsWith('r:') ? ico(item.recipe_dagon, c + ' ' + ik(item.recipe_dagon)) : ico(item[k], c + ' ' + ik(item[k]));
    const part = (p, n) => `<button data-act="rpt" data-v="${n}|${p.k}|${p.y ? 0 : 1}" aria-pressed="${p.y}" aria-label="${esc(rnm(p.k))}, ${num(p.c)} vàng${p.y ? ', đã mua' : ''}"${p.k.startsWith('r:') ? ` title="${esc(rnm(p.k))}"` : ` data-it="${p.k}"`}>${pic(p.k)}<small>${num(p.c)}</small></button>`;
    // mua kế tiếp: theo thứ tự ưu tiên của bộ, gộp món trùng, công thức chỉ hiện khi đủ nguyên liệu
    const act = slots.filter(x => x.t), wait = slots.filter(x => !x.t), Q = act.filter(x => x.left).sort((x, y) => rprio(r, x) - rprio(r, y));
    const free = rfree(r), can = c => free != null && c <= free; let nb = 0;
    const buy = x => { const un = x.L.filter(p => !p.y), g = {}; un.forEach(p => { if (p.k.startsWith('r:') && rlf(p.k.slice(2), a).some(q => q.k !== p.k && un.some(z => z.k === q.k))) return; (g[p.k] ??= { ...p, q: 0 }).q++ }); const G = Object.values(g).sort((p, q) => p.k.startsWith('r:') - q.k.startsWith('r:') || p.c - q.c), hid = un.filter(p => p.k.startsWith('r:') && !g[p.k]).reduce((s, p) => s + p.c, 0);
      return `<div class="rby"><div class="rbh">${ico(item[x.t], ik(item[x.t]))}<div><b>${esc(item[x.t].n)}</b><small>còn ${num(x.left)} vàng${hid ? `, trong đó ${num(hid)} trả lúc ghép` : ''}</small></div></div><div class="rbn">${G.map(p => `<button${can(p.c) && ++nb ? ' class="can"' : ''} data-act="rpt" data-v="${x.n}|${p.k}|1"${p.k.startsWith('r:') ? '' : ` data-it="${p.k}"`}>${pic(p.k)}<span><b>${p.k.startsWith('r:') ? 'Ghép ' + esc(item[p.k.slice(2)].n) : esc(rnm(p.k))}${p.q > 1 ? ` <i>×${p.q}</i>` : ''}</b><small>${num(p.c)} vàng</small></span></button>`).join('')}</div></div>` };
    const u = abx && D.augments.find(x => x.h === r.h && aug(x) === abx), so1 = my.length ? my : [sk(b[1])].filter(Boolean), sw = S.rsw !== undefined && S.rsw !== '' ? +S.rsw : -1;
    const other = my.some(x => x.n === b[1]) ? -1 : B.findIndex(x => my.some(y => y.n === x[1]));
    const got = act.filter(x => !x.left && !isBoot(x.fin)).map(x => item[x.t]).sort((x, y) => y.c - x.c)[0], fst = slots.filter(x => !isBoot(x.fin))[0].fin, open = S.rhp ?? !Object.keys(RUNM).length;
    const QH = Q.slice(0, 2).map(buy).join('');
    const swp = x => `<button data-act="rsp" data-v="${x.n}" aria-expanded="${sw === x.n}">Đổi món</button>`;
    if (!CPT && /^[tm]$/.test(S.rtab)) S.rtab = '';
    return `<div class="w adv${CPT ? ' cp t-' + (S.rtab || 'n') : ''}"><div class="rhe">${av(h, 'l')}<div><p class="soft sm">Trợ lý trong trận</p><h1>${esc(h.n)}</h1></div><div class="bar"><button data-act="rcpt" class="btn" aria-pressed="${CPT}">${CPT ? 'Thoát gọn' : 'Chế độ gọn'}</button><button data-act="rhp" class="btn" aria-expanded="${open}">Đổi tướng</button><button data-act="run0" class="btn">Lượt mới</button><button data-act="rundo" class="btn"${RH.length ? '' : ' disabled'}>Hoàn tác</button><button data-act="rtob" class="btn">Đưa vào Xếp build</button></div></div>${CPT ? '' : '<p class="rghint"><span>Đang chơi trong trận?</span> <button class="btn" data-act="rcpt">Bật Chế độ gọn</button></p>'}
${open ? hbar('rhe', r.h) : ''}
<h2 class="rq">Lối chơi <span class="soft">Mỗi lối xoay quanh một chiêu và có bộ đồ riêng. Đổi lúc nào cũng được.</span></h2>
<div class="rbs" style="--n:${B.length}">${B.map((x, n) => { const y = abOf(r.h).find(z => z.n === x[0]); return `<button data-act="rbl" data-v="${n}" aria-pressed="${r.b === n}">${y ? ico(y, a) : ''}<span><b>${esc(x[0])}</b><small>${RTY[x[2]][0]}${n < 2 ? ' <em>Ưu tiên</em>' : ''}</small><small>${sk(x[1]) ? ico(sk(x[1]), 'xs so') : ''}Quà hợp: ${esc(x[1])}${my.some(z => z.n === x[1]) ? ' <em>Đang cầm</em>' : ''}</small></span></button>` }).join('')}</div>
${RGQ(r).now ? `<p class="rnt rgk"><span>${rrd(r) < 4 ? 'Trước màn 1, Crumpy đưa ba quà và bạn lấy một. Luôn có một quà riêng của tướng, ra món nào thì chọn lối ghi món đó.' : `Hạ boss màn ${rrd(r)} xong, Crumpy đưa ba quà mới và bạn lấy thêm một.`}</span> ${rrd(r) < 4 && sk(b[1]) ? `<button class="btn" data-act="sou" data-r="1" data-v="${sk(b[1]).k}">Đã lấy ${esc(b[1])}</button>` : ''}<button class="btn" data-act="rq3">So ba quà đang có</button></p>` : my.length && other < 0 && !my.some(x => x.n === b[1]) ? RLEAD(r, my) : ''}
${other >= 0 ? `<p class="rnt">Bạn đang cầm ${esc(B[other][1])}, hợp lối ${esc(B[other][0])} hơn. <button class="btn" data-act="rbl" data-v="${other}">Đổi sang lối đó</button></p>` : ''}
<div class="rst" role="group" aria-label="Màn vừa xong">${RST.map((x, n) => `<div${st === n ? ' class="on"' : ''}><button class="rs0" data-act="rsg" data-v="${n}" aria-pressed="${st === n}"><b>${x[0]}</b><small>${x[1]}</small></button>${RGR[n] ? `<div class="rrd">${RGR[n].map(k => `<button data-act="rrd" data-v="${k}" aria-pressed="${rrd(r) === k}" aria-label="${k ? 'Vừa xong màn ' + k : 'Chưa vào màn 1'}">${k || 'Đầu'}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>
<div class="rcp"><button data-act="rrs" data-v="-1" aria-label="Lùi một màn"${rrd(r) < 1 ? ' disabled' : ''}>‹</button><span>${rrd(r) ? `Xong màn <b>${rrd(r)}</b>` : '<b>Đầu lượt</b>'}<small>${RST[st][0]}, ${esc(b[0])}</small></span><button data-act="rrs" data-v="1" aria-label="Sang màn kế"${rrd(r) > 12 ? ' disabled' : ''}>›</button></div>
<div class="rgd"><div class="rmn">
<section class="bx rnow"><div class="rtb" role="group" aria-label="Công cụ">${(CPT ? [['', 'Mua'], ['s', 'Shop'], ['q', 'Quà'], ['t', 'Túi đồ'], ['m', 'Màn']] : [['', 'Mua kế tiếp'], ['s', 'Shop đang bán gì?'], ['q', 'So 3 quà']]).map(([k, t]) => `<button data-act="rtb" data-v="${k}" aria-pressed="${(S.rtab || '') === k}">${t}</button>`).join('')}</div>
${/^[qtm]$/.test(S.rtab) ? '' : `<div class="rgo"><label>Vàng đang có <input data-rg id="i-rg" class="in" type="text" maxlength="5" autocomplete="off" inputmode="numeric" placeholder="Chưa nhập" value="${r.g ?? ''}"></label><label>Độ khó <select data-rl id="s-rl">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ...(S.bl > 10 ? [S.bl] : [])].map(v => `<option value="${v}"${S.bl === v ? ' selected' : ''}>${v}. ${v > 5 ? 'Điên rồ ' + (v - 5) : DIF[v - 1].replace(/ \(.*/, '')}</option>`).join('')}</select></label><button class="btn rlv" data-act="rlv" aria-pressed="${!!r.lf}">Chừa ${num(LP(lifeP()))} cho một mạng</button>${free != null && r.lf ? `<span>Dùng được <b class="sun">${num(free)}</b></span>` : ''}${rgain(r) > 0 && rrd(r) ? `<button class="btn go rgx" data-act="rgx">${r.g == null ? `Điền ước tính ${num(rgain(r))}` : `Cộng ${num(rgain(r))} vàng ${rrd(r) - (r.gd ?? rrd(r) - 1) > 1 ? `màn ${r.gd + 1} đến ${rrd(r)}` : 'màn ' + rrd(r)}`}</button>` : ''}</div>${rgain(r) > 0 && rrd(r) ? '<p class="soft sm rtn">Số ước tính theo vài trận thắng ở độ khó cao, đội được nhiều sao. Lệch thì sửa lại ở ô vàng.</p>' : ''}${TBN()}`}
${S.rtab === 't' || S.rtab === 'm' ? '' : S.rtab ? RTOOL(r, h) : `<div class="rtl"><p>Còn thiếu <b class="sun">${num(need)}</b> vàng cho mốc này</p>${free != null && Q.length ? `<p class="soft">${nb ? `Mua được ngay ${nb} món viền xanh` : 'Chưa đủ vàng cho món nào, để dành'}</p>` : ''}</div>${Q.length ? QH + (Q.length > 2 ? `<p class="raf">Sau đó: ${Q.slice(2).map(x => `<span>${ico(item[x.t], 's ' + ik(item[x.t]))}${esc(item[x.t].n)} <small>${num(x.left)}</small></span>`).join('')}</p>` : '') : `<p>Đủ đồ cho mốc này. ${st < 3 ? `<button class="btn go" data-act="rsg" data-v="${st + 1}">Sang mốc ${RST[st + 1][0]}</button>` : 'Còn vàng thì mua mạng và cường hóa.'}</p>`}
<p class="soft sm rtp">${spare >= 500 && !Q.length ? `Mốc này thường dư khoảng ${num(spare)} vàng: giữ cho một mạng, còn lại mua trước nguyên liệu của món kế. ` : ''}${st ? RST[st][3] : `Một mạng giá ${num(LP(lifeP()))} vàng ở độ khó đang chọn, nên có sẵn trước boss.`}</p>`}</section>
${RBK(r)}
<section class="bx rbs1"><div class="rtl"><h2>Túi đồ ở mốc này</h2><p class="soft">Đủ 6 món còn ${num(full)} vàng ${Q.length ? '<button class="btn" data-act="rcp">Chép danh sách</button>' : ''}</p></div>
<div class="rbg">${act.map(x => { const i = item[x.t], done = !x.left; return `<div class="rsl${done ? ' fin1' : ''}"><div class="rsh"><a href="#item-${slug(i.n)}">${ico(i, ik(i))}</a><div><b>${esc(i.n)}</b><small>${done ? 'Đã đủ' : `Còn ${num(x.left)} vàng`}</small></div></div>
<div class="rpt">${x.L.map(p => part(p, x.n)).join('')}</div>${x.t !== x.k ? `<p class="rnx">Rồi lên ${ico(x.fin, 's ' + ik(x.fin))} ${esc(x.fin.n)}</p>` : ''}<div class="rsb"><button data-act="rall" data-v="${x.n}|${done ? 0 : 1}">${done ? 'Bỏ đánh dấu' : 'Đã có cả món'}</button>${swp(x)}</div></div>` }).join('')}</div>
${wait.length ? `<h3 class="gh2">Để dành cho mốc sau</h3><div class="rwt">${wait.map(x => `<div><a href="#item-${slug(x.fin.n)}">${ico(x.fin, ik(x.fin))}</a><b>${esc(x.fin.n)}</b>${swp(x)}</div>`).join('')}</div>` : ''}
${sw >= 0 ? `<div class="rsw"><h3>Đổi ${esc(slots[sw].fin.n)} thành</h3><div class="tg">${rcand(r, sw).map(i => `<button class="tl" data-act="rch" data-v="${sw}|${i.k}" data-it="${i.k}">${ico(i, ik(i))}<b>${esc(i.n)}</b><small class="soft">${rtop(i, r.h)}</small></button>`).join('')}</div></div>` : ''}</section>
<section class="bx"><h2>Cường hóa nên ưu tiên</h2><div class="rau">${u ? `<div><div class="hr">${ico(abx, a)}<b>${esc(abx.n)}</b></div><ul>${u.r.map(x => `<li>${vals(x)}</li>`).join('')}</ul></div>` : ''}${so1.filter(x => x.r.length).map(x => `<div><div class="hr">${ico(x, 'so')}<b>${esc(x.n)}</b></div><ul>${x.r.map(y => `<li>${vals(y)}</li>`).join('')}</ul></div>`).join('')}<div><div class="hr">${ico(GEN[0], 'no')}<b>Chỉ số vật phẩm</b></div><p class="sm">${got ? `Gắn vào ${esc(got.n)} bạn đang có` : `Bạn chưa có món nào xong. Để dành cho ${esc(fst.n)}, món đầu tiên của bộ`}: tăng 25 / 50 / 75 / 100% chỉ số của món.</p></div></div></section>
<details><summary>Gợi ý này dựa vào đâu?</summary><p>Bộ đồ do wiki này xếp theo chiêu chính, quà lưu niệm và những món tướng đó gặp được trong shop, có đối chiếu tỉ lệ thắng của từng món. Không phải thống kê bộ đồ thắng nhiều nhất. Bốn mốc chia theo vàng của các màn chính: khoảng 5.400 tới màn 4, 15.150 tới màn 9 và 25.650 tới màn 13. Trận thật kiếm được khoảng 40.000 vàng cả lượt, nhưng cuối trận chỉ khoảng 25.000 đến 28.000 nằm trong đồ, nên bốn mốc này vẫn sát thực tế. Shop ra ngẫu nhiên, nên gặp món khác tốt hơn thì bấm Đổi món. ${where()} Mỗi tướng có một lượt riêng, đổi tướng không mất.</p></details></div>
<aside>${RINF(r)}<section class="bx rgf"><h2>Quà đang cầm <span class="soft">${my.length}</span></h2><p class="soft sm rex">Bấm món bạn nhận được trong trận. Mỗi lần Crumpy cho lấy một món: trước màn 1, sau boss màn 4 và sau boss màn 9.</p>
${SG.map(([t, L], i) => { const op = S.rgs?.[i] ?? (WIDE.matches || i < 2), c = L.filter(x => r.s.includes(x.k)).length; return `<h3 class="rgh"><button data-act="rgs" data-v="${i}|${+op}" aria-expanded="${op}">${t}<span>${c ? `đang cầm ${c}/` : ''}${L.length}</span></button></h3><div class="rso"${op ? '' : ' hidden'}>${L.map(x => `<button data-act="sou" data-r="1" data-v="${x.k}" aria-pressed="${r.s.includes(x.k)}">${ico(x, 'so')}<span>${esc(x.n)}</span></button>`).join('')}</div>` }).join('')}</section></aside></div></div>`
  }
});

const act = {
  bhf: v => { S.bhf = +v; tipOff(0); keep(show) },
  bl: v => { setBl(v); tipOff(0); keep(show) },
  rgx: () => rdo(r => { r.g = (r.g || 0) + rgain(r); r.gd = rrd(r) }),
  rgs: v => { const o = S.rgs ||= {}, k = v.split('|'); o[k[0]] = !+k[1]; tipOff(0); keep(show) },
  rlv: () => rdo(r => { r.lf = r.lf ? 0 : 1 }),
  rbk: v => rdo(r => { r.bo = r.bo === v ? '' : v }),
  bgo: v => { S.frl = hero[rget().h].v.x ? 1 : 0; location.hash = 'boss-' + v },
  shf: v => { S.sh = S.sh === v ? '' : v; tipOff(0); keep(show) },
  pmw: () => { S.pm2 = !S.pm2; keep(show) },
  gm: () => { S.gm = !S.gm; S.srt = false; if (S.gm) { S.sv = 'g'; S.gf = 'a' } gotU = null; tipOff(0); keep(show) },
  gi: () => { S.gi = !S.gi; tipOff(0); keep(show) },
  got: v => { if (!gotR) return; gotU = [...got]; got.has(v) ? got.delete(v) : got.add(v); gotSave(); keep(show) },
  gotrow: v => { if (!gotR) return; const L = D.souvenirs.filter(x => x.h.length === 1 && x.h[0] === v).map(x => x.k), a = L.every(k => got.has(k)); gotU = [...got]; L.forEach(k => a ? got.delete(k) : got.add(k)); gotSave(); keep(show) },
  gotall: v => { if (!gotR) return; gotU = [...got]; D.souvenirs.forEach(x => v ? got.add(x.k) : got.delete(x.k)); gotSave(); keep(show) },
  gotun: () => { if (!gotU) return; got = new Set(gotU); gotU = null; gotSave(); keep(show) },
  srt: () => { if (!SUA) return; S.srt = !S.srt; pm = false; tipOff(0); keep(show) },
  srx: async () => { if (!mode) return say('Đang mở nơi lưu, thử lại sau vài giây.'); const old = ORD; ORD = {}; keep(show); if (!await store(base() + '/lists/plans', 'sorder', { id: 'sorder', o: {} }, 'mom-ord', () => ORD)) { ORD = old; keep(show) } else say('Đã về thứ tự mặc định') },
  pm: () => { S.srt = S.sab = false; pm = !pm; ps = ''; tipOff(0); keep(show); if (pm) window.focus() },
  ihf: v => { S.ih = S.ih === v ? '' : v; tipOff(0); keep(show) },
  sab: () => { if (!SUA) return; S.sab = !S.sab; pm = false; tipOff(0); keep(show) },
  sabx: async () => { const c = M.querySelector('[data-abrow]')?.dataset.abrow, o = { ...AORD }; delete o[c]; if (await saveAb(o)) say('Chiêu của ' + hero[c].n + ' đã về thứ tự mặc định') },
  rhp: () => { S.rhp = !(S.rhp ?? !Object.keys(RUNM).length); tipOff(0); keep(show) },
  rhe: v => { S.rhp = false; S.cmp = []; S.shl = []; S.shd = []; const old = rget().h; rdo(() => { if (RUN.h !== v) { RUNM[old] = RUN; RUN = okRun(RUNM[v]) ? RUNM[v] : newRun(v); S.rsw = '' } }); if (old !== v && (RUNM[old].s.length || RUNM[old].o.some(o => Object.keys(o).length))) say('Lượt của ' + hero[old].n + ' vẫn được giữ') },
  rbl: v => rdo(r => { if (r.b === +v) return; const n = newRun(r.h, +v), a = hero[r.h].a; n.s = r.s; n.st = r.st; n.g = r.g; n.lf = r.lf; n.rd = r.rd; n.bo = r.bo; n.gd = r.gd; const pool = {}; r.o.forEach(o => { for (const k in o) pool[k] = (pool[k] || 0) + o[k] }); n.i.forEach((k, j) => rlf(k, a).forEach(p => { if (pool[p.k] > 0) { pool[p.k]--; n.o[j][p.k] = (n.o[j][p.k] || 0) + 1 } })); RUN = n; S.rsw = '' }),
  rsg: v => rdo(r => { r.st = +v; if (v < 3 && rst0(rrd(r)) !== +v) r.rd = [0, 4, 9][v]; S.rsw = '' }),
  rrd: v => { S.shl = []; S.shd = []; rdo(r => { r.rd = +v; r.st = rst0(+v); S.rsw = '' }) },
  rrs: v => act.rrd(Math.max(0, Math.min(13, rrd(rget()) + +v))),
  syg: async v => { if (BKW) return; BKW = 1; keep(show); const [m, o, bad] = await mergeIn(LPL(), +v); BKW = 0; if (!bad) { SYP = 2; LS.set('mom-syn', 1) } keep(show); say([m, o].filter(Boolean).join(' ')) },
  syno: () => { SYP = 2; LS.set('mom-syn', 1); keep(show); say('Đã bỏ qua. Dữ liệu trên trình duyệt vẫn còn nguyên.') },
  bkd: async () => { const t = JSON.stringify(BKD()), fn = `midway-wiki-sao-luu-${new Date().toISOString().slice(0, 10)}.json`, d = await dlg(); if (!d && !window.claude) { const l = document.createElement('a'), u = URL.createObjectURL(new Blob([t], { type: 'application/json' })); l.href = u; l.download = fn; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1e4); bkok(); keep(show); return say('Đã tạo file sao lưu') } if (!d) return act.bkc(); try { await d.save({ filename: fn, data: t }); bkok(); keep(show); say('Đã tạo file sao lưu') } catch { say('Chưa tải được file. Bạn có thể dùng nút Chép mã sao lưu.') } },
  bkc: () => { const t = JSON.stringify(BKD()), no = () => { BKO = t; keep(show) }; try { navigator.clipboard.writeText(t).then(() => { bkok(); keep(show); say('Đã chép mã sao lưu. Hãy dán vào ghi chú hoặc file để giữ lại.') }, no) } catch { no() } },
  bksh: async () => { const t = JSON.stringify(BKD()); try { const f = typeof File === 'function' && new File([t], 'midway-wiki-sao-luu.json', { type: 'application/json' }); await navigator.share(f && navigator.canShare?.({ files: [f] }) ? { files: [f] } : { title: 'Sao lưu Midway of Madness', text: t }); bkok(); keep(show) } catch (e) { if (e?.name !== 'AbortError') act.bkc() } },
  bkla: () => { LS.set('mom-bkl', Date.now() + 7 * 864e5); keep(show) },
  bkmu: () => { LS.set('mom-bkq', 1); keep(show); say('Trang sẽ không nhắc nữa. Nút sao lưu vẫn ở trang Tiến độ.') },
  bkz: v => { BKZ = +v; keep(show) },
  wipe: async () => { if (BKW) return; BKW = 1; const bad = await wipe(); BKW = 0; BKZ = 0; keep(show); say(bad ? `Còn ${bad} mục chưa xóa được, hãy thử lại sau ít giây.` : 'Đã xóa hết, bắt đầu lại từ đầu') },
  bkun: async () => { if (BKW || !BKU) return; BKW = 1; const [m, , bad] = await mergeIn(PSV(BKU), 1); BKW = 0; if (!bad) BKU = null; keep(show); say(bad ? m : 'Đã lấy lại tiến độ') },
  bkt: () => { const t = $('i-bkt').value.trim(); if (!t) return say('Chưa có mã nào để đọc'); BKT = 1; bkrd(t) },
  bkno: () => { BKB = null; BKT = 0; keep(show) },
  bkg: async () => { if (BKW || !BKB) return; const tr = !!$('i-bktr')?.checked; BKW = 1; keep(show); const [m, o, bad] = await mergeIn(BKB.p, tr); BKW = 0; if (!bad) { BKB = null; BKT = 0 } keep(show); say([bad ? m : 'Đã khôi phục xong.', o].filter(Boolean).join(' ')) },
  rcpt: () => { setTimeout(() => gbSet()); CPT = !CPT; LS.set('mom-cpt', CPT); S.rsw = ''; tipOff(0); show(); scrollTo(0, 0) },
  rpt: v => rdo(r => { const [n, k, y] = v.split('|'), o = r.o[n]; o[k] = Math.max(0, (o[k] || 0) + (+y ? 1 : -1)); if (!o[k]) delete o[k]; const c = k.startsWith('r:') ? item[k.slice(2)].r : item[k].c; if (+y) rpay(r, c); else if (r.g != null) r.g += c }),
  rq3: () => { S.rtab = 'q'; S.rsw = ''; tipOff(0); keep(show); const e = document.querySelector('.rnow'); if (e) { const t = e.getBoundingClientRect(); if (t.top > innerHeight - 260 || t.top < 60) scrollTo({ top: t.top + scrollY - 130, behavior: 'instant' }) } },
  rtb: v => { S.rtab = v; S.rsw = ''; tipOff(0); keep(show) },
  rsl: v => { const L = S.shl ||= []; S.shl = L.includes(v) ? L.filter(k => k !== v) : [...L, v]; tipOff(0); keep(show) },
  rsd: v => { const L = S.shd ||= []; S.shd = L.includes(v) ? L.filter(k => k !== v) : [...L, v]; tipOff(0); keep(show) },
  rsc: () => { S.shl = []; S.shd = []; S.shq = ''; tipOff(0); keep(show) },
  rby: v => { const [n, k] = v.split('|'); S.shl = (S.shl || []).filter(x => x !== k); rdo(r => { const m = rmiss(r, n, k).out; m.forEach(p => { r.o[n][p.k] = (r.o[n][p.k] || 0) + 1 }); const c = m.reduce((t, p) => t + p.c, 0); rpay(r, (S.shd || []).includes(k) ? Math.round(c * (1 - TB().sale / 100)) : c) }); S.shd = (S.shd || []).filter(x => x !== k); say('Đã ghi ' + item[k].n + ' vào túi') },
  rcm: v => { const L = S.cmp ||= []; S.cmp = L.includes(v) ? L.filter(k => k !== v) : L.length > 2 ? L : [...L, v]; tipOff(0); keep(show) },
  rtk: v => { S.cmp = []; S.cmq = ''; S.rtab = ''; act.sou(v); say('Đã thêm ' + D.souvenirs.find(x => x.k === v).n) },
  rall: v => rdo(r => { const [n, y] = v.split('|'), o = r.o[n] = {}; if (+y) rlf(rplan(r)[r.st].t[n], hero[r.h].a).forEach(p => o[p.k] = (o[p.k] || 0) + 1) }),
  rsp: v => { S.rsw = String(S.rsw) === v ? '' : v; tipOff(0); keep(show) },
  rch: v => rdo(r => { const [n, k] = v.split('|'), a = hero[r.h].a, old = { ...r.o[n] }, o = {}; rlf(k, a).forEach(p => { if (old[p.k] > 0) { old[p.k]--; o[p.k] = (o[p.k] || 0) + 1 } }); r.i[n] = k; r.o[n] = o; S.rsw = '' }),
  run0: () => { S.cmp = []; S.shl = []; S.shd = []; rdo(r => { RUN = newRun(r.h, r.b); S.rsw = '' }); say('Đã mở lượt mới. Bấm Hoàn tác nếu lỡ tay.') },
  rundo: () => { const p = RH.pop(); if (!p) return; RUN = JSON.parse(p); S.rsw = ''; rsave(); tipOff(0); keep(show) },
  rtob: () => { const r = rget(); S.b = { h: r.h, i: [...r.i], s: [...r.s], t: '' }; location.hash = 'build' },
  toadv: v => { const r = rget(); if (r.h !== v) { RH.push(JSON.stringify(r)); RUNM[r.h] = r; RUN = okRun(RUNM[v]) ? RUNM[v] : newRun(v); rsave() } S.rhp = false; location.hash = 'advisor' },
  rcp: async () => { const r = rget(), a = hero[r.h].a, t = rplan(r)[r.st].t.map((k, n) => { if (!k) return ''; const L = rparts(k, a, r.o[n]).filter(p => !p.y); return L.length ? `${item[k].n}: ${L.map(p => `${rnm(p.k)} (${num(p.c)})`).join(', ')}` : '' }).filter(Boolean).join('\n'); try { await navigator.clipboard.writeText(t); say('Đã chép danh sách') } catch { say('Trình duyệt không cho chép') } },
  gor: v => { location.hash = 'round-' + (+v + 1) },
  rcap: () => { S.rtb2 = 'c'; location.hash = 'run' },
  hsec: v => { S.hsec = v; keep(show) },
  mtog: v => { S.mt = !v ? [] : S.mt.includes(v) ? S.mt.filter(x => x !== v) : S.mt.length < 4 ? [...S.mt, v] : S.mt; keep(show) },
  mjp: v => { const e = $(v); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - document.querySelector('.tabs').offsetHeight - 14, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) },
  cadd: v => { const A = S.co.filter(Boolean); if (A.includes(v)) A.splice(A.indexOf(v), 1); else if (A.length > 3) return say('Đội đã đủ 4 tướng. Bấm một tướng ở trên để bỏ ra trước.'); else A.push(v); S.co = [...A, '', '', '', ''].slice(0, 4); tipOff(0); keep(show) },
  cuse: v => { S.co = v.split(','); tipOff(0); keep(show); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) },
  tsv: () => { const c = S.co.filter(Boolean); if (!gotR || !c.length || cosame(c)) return; if (teams.length > 19) return say('Đã lưu 20 đội, hãy xóa bớt trước.'); teams = [{ n: (S.tnm || '').trim(), c }, ...teams]; S.tnm = ''; teamSave(); keep(show); say('Đã lưu đội.') },
  tdl: v => { if (!gotR) return; teams = teams.filter((_, i) => i !== +v); teamSave(); keep(show) },
  tshr: () => { const c = S.co.filter(Boolean), m = `${c.join('-')} (${c.map(k => hero[k].n).join(', ')})`, no = () => say('Mã đội: ' + c.join('-')); try { navigator.clipboard.writeText(m).then(() => say('Đã chép mã đội. Bạn bè dán vào ô Mã đội ở trang này là mở được.'), no) } catch { no() } },
  tmo: () => { const L = coread(S.tcv || ''); if (!L.length) return say('Không thấy tướng nào trong mã này.'); S.co = [...L, '', '', '', ''].slice(0, 4); S.tcv = ''; keep(show); scrollTo({ top: 0 }) },
  tomim: () => { S.mt = S.co.filter(Boolean); location.hash = 'boss-elemental-mimictron'; setTimeout(() => act.mjp('mimc'), 120) },
  cclr: () => { S.co = ['', '', '', '']; tipOff(0); keep(show) },
  cow: () => { S.cow = !S.cow; tipOff(0); keep(show) },
  d2tip: v => { const t = M.querySelector(`.d2sk [data-act=d2tip][data-v="${v}"]`); clearTimeout(tipT); if (!t) return; if (tipA[0] === t && !HOV.matches) tipOff(0); else tipOn(t, 0) },
  goda: v => { tipOff(0); d2pick(v, 1) },
  gods: v => d2pick(v),
  goab: v => { if (S.sab) return; tipOff(0); if (S.hsec !== 'k' && /^#hero-/.test(location.hash)) { S.hsec = 'k'; keep(show) } $('ab-' + v)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }) },
  skip: () => { next(); keep(show) },
  nopic: async v => { const ok = await putPic(v, ''); keep(show); if (!ok) say('Chưa bỏ được ảnh') },
  won: async v => { const p = setHD(v, won.has(v) ? 0 : Math.max(5, HD[v] || 0)); keep(show); if (!await p) keep(show) },
  // bấm vào thứ đã ghi ở mức cao hơn: hỏi bằng lần bấm thứ hai, tránh lỡ tay mất mức cao
  hdm: async v => { const L = +S.pl || 5, c = lvOf(v); if (c > L && !undo2('h' + v)) return say(`${hero[v].n} đang ghi ${lvn(c)}. Bấm lần nữa để bỏ.`); const p = setHD(v, c >= L ? 0 : L); keep(show); if (!await p) keep(show) },
  bdm: async v => { const [k, l] = v.split('|'), mn = BDMIN[k] || 1, W = +l || +S.pl || 5, L = Math.max(W, mn), c = BD[k] || 0; if (c > L && !undo2('b' + k)) return say(`${bdnm(k)} đang ghi ${lvn(c)}. Bấm lần nữa để bỏ.`); const o = { [k]: c >= L ? 0 : L }; if (k === COG2 && o[k] && (BD[COG2.slice(0, -2)] || 0) < L) o[COG2.slice(0, -2)] = L; const p = setBD(o); keep(show); if (!await p) return keep(show); if (o[k] && W < mn) say(`${bdnm(k)} chỉ có từ ${lvn(mn)}, đã ghi ở mức đó`) },
  ach: async v => { const y = !ach.has(v); y ? ach.add(v) : ach.delete(v); keep(show); if (!await store(base(), 'ach-' + v, { ach: v, done: y }, 'mom-ach', () => [...ach])) { y ? ach.delete(v) : ach.add(v); keep(show) } },
  drop: v => { S.have = S.have.filter(k => k !== v); keep(show) },
  cqt: v => { S.cq = S.cq.includes(v) ? S.cq.filter(x => x !== v) : S.cq.length < 3 ? [...S.cq, v] : S.cq; keep(show) },
  cqg: v => { S.cq = [v, ...S.cq.filter(x => x !== v)].slice(0, 2); if (S.cq.length < 2) S.cq.push(v === 'LC' ? 'MC' : 'LC'); location.hash = 'compare' },
  abx: () => { S.abx = !S.abx; keep(show) },
  hpb: v => { const [c, i] = v.split('|'); S.hpb[c] = +i; keep(show) },
  hpa: v => { const [c, i] = v.split('|'); act.toadv(c); act.rbl(i) },
  hpw: v => { const [c, i] = v.split('|'), b = RB[c][i], g = D.souvenirs.find(x => x.n === b[1]); S.b = { h: c, i: newRun(c, +i).i.slice(), s: g ? [g.k] : [], t: '' }; location.hash = 'build' },
  tobuild: v => { if (S.b.h !== v) S.b = { h: v, i: [], s: [], t: '' }; location.hash = 'build' },
  slot: v => { const b = S.b; if (b.i.includes(v)) return act.unslot(b.i.indexOf(v)); else if (!canUse(b.h, v)) return say(`${hero[b.h].n} không gặp ${item[v].n} trong shop.`); else if (b.i.length > 5) return say('Đủ 6 ô rồi. Gỡ một món trước đã.'); else b.i.push(v); keep(show) },
  unslot: v => { const A = bA(S.b); A.splice(+v, 1); S.b.i.splice(+v, 1); bput(S.b, A); S.bk = null; keep(show) },
  bsk: v => { const k = v ? v.split(',').map(Number) : null; S.bk = k && S.bk && k.join() === S.bk.join() ? null : k; keep(show) },
  btr: v => { S.bt = +v; keep(show) },
  bgr: v => { S.bg2 = v; keep(show) },
  bdel: () => { const A = bA(S.b), [n, m] = S.bk; A[n][m] = ''; bput(S.b, A); keep(show) },
  bfil: () => { const A = bA(S.b), [n, m] = S.bk; A[n] = A[n].map(x => x || A[n][m]); bput(S.b, A); keep(show) },
  bpp: v => { const A = bA(S.b), [n, m] = S.bk, x = v + (S.bt || 3); A[n][m] = A[n][m] === x ? '' : x; bput(S.b, A); if (A[n][m]) { const k = A[n].indexOf(''); if (k >= 0) S.bk = [n, k] } keep(show) },
  cbpin: () => { S.cbp = JSON.parse(JSON.stringify({ ...S.b, a: bA(S.b).map(y => y.join(',')) })); S.cb = 'pin'; keep(show); say('Đã ghim. Đổi món ở trên để thấy khác nhau.') },
  cbsw: () => { const T = CBT(S.b); if (!T) return; const o = JSON.parse(JSON.stringify(S.b)); S.b = JSON.parse(JSON.stringify(T.b)); S.cbp = o; S.cb = 'pin'; S.bk = null; S.bm = ''; keep(show) },
  cbno: () => { S.cb = ''; keep(show) },
  cbs: v => { S.cb = v; keep(show); act.mjp('so-sanh') },
  bsm: v => { const h = S.b.h, x = RB[h][v], g = D.souvenirs.find(y => y.n === x[1]); S.b = { h, i: newRun(h, +v).i.slice(), s: g ? [g.k] : [], t: '', a: [] }; S.bk = null; S.bm = ''; keep(show) },
  bcode: () => { const c = benc(S.b), f = m => { S.bm = m; keep(show) }; try { navigator.clipboard.writeText(c).then(() => f('Đã chép mã build. Bạn bè dán vào ô Dán mã build ở trang này là mở được.'), () => f('Mã build: ' + c)) } catch { f('Mã build: ' + c) } },
  sou: v => { if (location.hash === '#advisor') return rdo(r => { r.s = r.s.includes(v) ? r.s.filter(k => k !== v) : [...r.s, v]; if (r.s.length === 1 && r.s.includes(v) && !r.o.some(o => Object.keys(o).length)) { const n = RB[r.h].findIndex(x => x[1] === D.souvenirs.find(y => y.k === v)?.n); if (n >= 0 && n !== r.b) RUN = { ...newRun(r.h, n), s: r.s, st: r.st, g: r.g, lf: r.lf, rd: r.rd, bo: r.bo, gd: r.gd } } }); const b = S.b; b.s = b.s.includes(v) ? b.s.filter(k => k !== v) : [...b.s, v]; keep(show) },
  clearb: () => { S.bk = null; S.bm = ''; S.b = { h: S.b.h, i: [], s: [], t: '', a: [] }; keep(show) },
  copyb: async () => { const b = S.b, A = bA(b), P = apool(b), au = V => { const C = {}; V.filter(Boolean).forEach(x => { const p = P[x.slice(0, 3)], n = `${p.n} (${ptx(p, +x[3])})`; C[n] = (C[n] || 0) + 1 }); return Object.entries(C).map(([n, c]) => (c > 1 ? c + ' × ' : '') + n).join('; ') }, t = `${hero[b.h].n}\nĐồ:${b.i.map((k, n) => `\n- ${item[k].n}${A[n].some(Boolean) ? ': ' + au(A[n]) : ''}`).join('') || ' chưa chọn'}\nQuà lưu niệm: ${b.s.map(k => D.souvenirs.find(x => x.k === k).n).join(', ') || 'chưa chọn'}${b.t ? '\n' + b.t : ''}`; try { await navigator.clipboard.writeText(t); say('Đã chép build') } catch { say('Trình duyệt không cho chép') } },
  saveb: async () => { const x = { ...S.b, i: [...S.b.i], s: [...S.b.s], a: bA(S.b).map(y => y.join(',')), id: 'b' + Date.now(), at: Date.now() }; if (mode === 'local') builds.unshift(x); if (await store(base() + '/lists/builds', x.id, x, 'mom-builds', () => builds)) { say('Đã lưu build'); keep(show) } },
  hbld: v => { act.loadb(v); location.hash = 'build' },
  hnew: () => { const e = $('moi'); if (e) { S.nw = true; e.open = true } if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 112, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) },
  loadb: v => { const x = builds.find(b => b.id === v); if (x) { const K = (x.i || []).map((k, n) => [k, x.a?.[n] || '']).filter(y => item[y[0]]); S.bk = null; S.bm = ''; S.b = { h: x.h, i: K.map(y => y[0]), a: K.map(y => y[1]), s: [...(x.s || [])], t: x.t || '' }; show(); scrollTo(0, 0) } },
  delb: async v => { const old = builds; builds = builds.filter(b => b.id !== v); keep(show); if (!await store(base() + '/lists/builds', v, null, 'mom-builds', () => builds)) { builds = old; keep(show) } },
  node: v => { const [i, j] = v.split(',').map(Number), T = S.tr.map((x, n) => n === i ? (x === j + 1 ? j : j + 1) : x), u = tused(T); S.tb = i; if (S.bg && u > S.bg && u > tused(S.tr)) { S.tm = `Thiếu ${u - S.bg} điểm để mở tới nấc này. ${S.bg < 80 ? 'Tăng số điểm bạn có, hoặc lùi' : 'Game cho tối đa 80 điểm, hãy lùi'} nấc ở nhánh khác.`; return keep(show) } tput(T) },
  tset: v => { const T = v.split(',').map(Number), u = tused(T); if (S.bg && u > S.bg) S.bg = u; tput(T) },
  tbg: v => { S.bg = Math.min(80, +v || 80); S.tm = ''; saveTree() },
  tbr: v => { S.tb = +v; keep(show) },
  tun: () => { if (S.th.length) { S.tr = S.th.pop(); S.tm = ''; saveTree() } },
  tcp: () => { const c = S.tr.join('-'), ok = () => { S.tm = `Đã chép mã ${c}. Gửi cho bạn bè dán vào ô Dán mã cây.`; keep(show) }; const no = () => { S.tm = `Mã cây: ${c}`; keep(show) }; try { navigator.clipboard.writeText(c).then(ok, no) } catch { no() } }
};
// kéo thả đổi chỗ quà riêng trong một hàng
const kOf = a => a.getAttribute('href').slice(10);
async function saveRow(row) {
  const c = row.dataset.row, L = [...row.querySelectorAll('.so1')].map(kOf), old = ORD;
  if (JSON.stringify(L) === JSON.stringify(ownOf(c).map(x => x.k))) return;
  if (!mode) { say('Đang mở nơi lưu, thử lại sau vài giây.'); return keep(show) }
  ORD = { ...ORD, [c]: L }; if (await store(base() + '/lists/plans', 'sorder', { id: 'sorder', o: ORD }, 'mom-ord', () => ORD)) say('Đã lưu thứ tự của ' + hero[c].n); else ORD = old; keep(show)
}
async function saveAb(o) {
  if (!mode) { say('Đang mở nơi lưu, thử lại sau vài giây.'); keep(show); return false }
  const old = AORD; AORD = o; const ok = await store(base() + '/lists/plans', 'aorder', { id: 'aorder', o }, 'mom-aord', () => AORD); if (!ok) AORD = old; keep(show); return ok
}
async function saveAbRow(row) {
  const c = row.dataset.abrow, L = [...row.querySelectorAll('[data-ab]')].map(x => x.dataset.ab);
  if (JSON.stringify(L) !== JSON.stringify(abOf(c).map(x => x.k)) && await saveAb({ ...AORD, [c]: L })) say('Đã lưu thứ tự chiêu của ' + hero[c].n)
}
const SRT = '.uq.srt .so1,.abs.srt [data-ab]', cells = row => [...row.querySelectorAll('.so1,[data-ab]')], saveAny = row => row.dataset.abrow ? saveAbRow(row) : saveRow(row);
M.addEventListener('dragstart', e => { if (S.srt || S.sab) e.preventDefault() });
M.addEventListener('pointerdown', e => { const a = e.button === 0 && e.target.closest(SRT); if (!a) return; e.preventDefault(); a.focus({ preventScroll: true }); tipOff(0); drag = { a, row: a.parentElement, id: e.pointerId }; a.classList.add('dr') });
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const { a, row } = drag, S2 = cells(row).filter(x => x !== a);
  const b = S2.find(x => { const q = x.getBoundingClientRect(); return row.dataset.abrow ? e.clientY < q.bottom + 3 && (e.clientX < q.left + q.width / 2 || e.clientY < q.top - 3) : e.clientX < q.left + q.width / 2 }); if (b) { if (a.nextElementSibling !== b) row.insertBefore(a, b) } else if (row.lastElementChild !== a) row.append(a)
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; const { a, row } = drag; drag = null; a.classList.remove('dr'); saveAny(row) };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
M.addEventListener('click', e => { if (S.srt && e.target.closest('.uq a')) { e.preventDefault(); e.stopPropagation() } }, true);
M.addEventListener('keydown', async e => {
  const a = /^Arrow(Left|Right)$/.test(e.key) && e.target.closest(SRT); if (!a) return; e.preventDefault(); const row = a.parentElement, L = cells(row), i = L.indexOf(a), n = L[i + (e.key === 'ArrowLeft' ? -1 : 1)]; if (!n) return;
  const id = a.dataset.ab ? `[data-abrow] [data-ab="${a.dataset.ab}"]` : `.uq a[href="${a.getAttribute('href')}"]`;
  e.key === 'ArrowLeft' ? n.before(a) : n.after(a); await saveAny(row); M.querySelector(id)?.focus()
});
let treeT; function saveTree() { keep(show); if (!mode) { LATE.tree = saveTree; return } treeB = 1; clearTimeout(treeT); treeT = setTimeout(() => { setTimeout(() => { treeB = 0 }, 1500); if (mode === 'local') LS.set('mom-tbg', S.bg || 0); if (mode) store(base() + '/lists/plans', 'tree', { id: 'tree', tr: S.tr, bg: S.bg || 0 }, 'mom-tree', () => S.tr) }, 700) }
M.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.set) { S[b.dataset.set] = b.dataset.v; if (b.dataset.set === 'pg') next(true); keep(show) } else if (b.dataset.act) act[b.dataset.act](b.dataset.v) });

/* ---------- tìm kiếm ---------- */
let IDX = [], sel = 0;
// tên gọi quen thuộc, từ khóa tiếng Việt
const SAL = {
  boss: { 'maelrawns-fabrication': 'tidehunter tide thủy quái mỏ neo', 'rogue-replica': 'sven', 'construct-of-ethreain': 'lich băng', 'toothy-toothums-mk2-teethy-teethums': 'lifestealer naix', 'elemental-mimictron': 'morphling morph nước', 'mechanical-messiah': 'pugna trụ', 'cogliacci-the-puppet-king': 'ringmaster vua rối trùm cuối', 'aghanim-the-apex-mage': 'aghs boss ẩn rubick màn bí mật' },
  hero: { LC: 'lc', WR: 'wr windrunner', TB: 'timber shredder', KL: 'kotl', TW: 'troll', VS: 'void vs', AW: 'zet', SF: 'snap', VN: 'veno', DS: 'ds', MR: 'potm', UR: 'gấu', DZ: 'dazz', HW: 'hood sóc', DB: 'dawn valora', KK: 'kunkka thuyền trưởng', TC: 'mìn bom', BB: 'bogg bex', CM: 'cm rylai', GY: 'gyro trực thăng', IV: 'invo kael', SB: 'bara sb', LG: 'ếch', LN: 'slayer', OR: 'thầy bói', AX: 'mogul khan' },
  item: { black_king_bar: 'bkb', assault: 'ac', shivas_guard: 'shiva', greater_crit: 'crit', cyclone: 'eul', wind_waker: 'ww', guardian_greaves: 'gg giày xanh', phase_boots: 'giày', power_treads: 'giày pt', boots: 'giày', ultimate_scepter: 'aghs gậy', aghanims_shard: 'aghs mảnh', force_staff: 'gậy đẩy', monkey_king_bar: 'mkb', sange_and_yasha: 'sny', octarine_core: 'oc', bloodstone: 'bs', satanic: 'hút máu', vladmir: 'vlad', pipe: 'kháng phép', mask_of_madness: 'mom', glimmer_cape: 'tàng hình' }
};
const SPG = [['Trợ lý trong trận', 'advisor', 'gợi ý mua đồ vàng'], ['Xếp build', 'build', 'lên đồ'], ['Cây nâng cấp', 'tree', 'điểm nâng cấp'], ['Đội hình', 'comps', 'đội mạnh tổ hợp'], ['Tiến độ', 'progress', 'baby roshan thành tựu'], ['Sao lưu và khôi phục', 'progress', 'backup xuất nhập dữ liệu', 'sao-luu'], ['So sánh tướng', 'compare', ''], ['Độ khó', 'mechanics', 'insanity điên rồ hề', 'mk-kho'], ['Giá làm mới shop', 'mechanics', 'reroll', 'mk-shop'], ['Vàng, XP và sao', 'mechanics', 'gold kinh nghiệm', 'mk-vang'], ['Tính bánh răng', 'mechanics', 'cogs', 'mk-rang'], ['Mục tiêu phụ', 'mechanics', 'objective nhiệm vụ', 'mk-phu'], ['Mạng và hồi sinh', 'mechanics', 'life lives chết', 'mk-song'], ['Từ điển từ khó', 'mechanics', 'eldritch encore', 'mk-tu'], ['Bản vá và tin cập nhật', 'patch', 'patch update']];
// gõ lệch một, hai chữ vẫn ra
const lev = (a, b, m) => { if (Math.abs(a.length - b.length) > m) return 9; let z, p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? z[j - 2] + 1 : 99); z = p; p = c } return p[b.length] };
// chữ cái đầu của tên nhiều từ: Chaos Knight -> ck, Hand of Midas -> hom
const INI = n => { const w = fold(n).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean); return w.length > 1 ? w.map(x => x[0]).join('') : '' };
const srk = (n, a, q) => { const W = x => (' ' + x).includes(' ' + q); return n === q ? 0 : a && (' ' + a + ' ').includes(' ' + q + ' ') ? 1 : n.startsWith(q) ? 2 : W(n) ? 3 : n.includes(q) ? 4 : a && q.length > 1 && (W(a) || W(a.replace(/-/g, ' '))) ? 5 : -1 };
const d2al = h => fold((h.al || '') + ' ' + INI(h.n)).trim();
const D2IA = { tpscroll: 'tp', travel_boots: 'bot', hand_of_midas: 'midas', ward_observer: 'mắt', ward_sentry: 'mắt', ethereal_blade: 'eb', heavens_halberd: 'hh', quelling_blade: 'rìu' }, d2ia = (k, n) => fold((D2IA[k] || '') + ' ' + (SAL.item[k] || '') + ' ' + INI(n)).trim();
const sfind = q => {
  const R = [];
  for (const x of IDX) { const n = x[4], a = x[5]; const k = srk(n, a, q); if (k >= 0) R.push([k, x]) }
  if (R.length < 6 && q.length > 3) for (const x of IDX) if (x[6] && x[6].includes(q) && !R.some(y => y[1] === x)) R.push([6, x]);
  if (!R.length && q.length > 3) { const m = q.length > 6 ? 2 : 1; for (const x of IDX) { const d = Math.min(...[x[4], ...x[4].split(' '), ...(x[5] || '').split(' ')].filter(w => w.length > 2).map(w => lev(q, w.length > q.length + 2 ? w.slice(0, q.length) : w, m))); if (d <= m) R.push([7 + d, x]) } }
  return R.sort((a, b) => a[0] - b[0]).slice(0, 12)
};
// tướng và đồ của Dota 2 thường, chỉ những cái không có trong Midway
const d2find = q => { const H = d2get('heroes'), I = d2get('items'); if (!H || !I || q.length < 2) return []; const W = [...H.h.filter(h => !D.heroes.some(x => x.k === h.k)).map(h => [h.n, 'Tướng Dota 2', 'dota-hero-' + h.k, () => D2P(h, 's'), fold(h.n), d2al(h)]), ...Object.entries(I.i).filter(([k, i]) => !pitem(i.n)).map(([k, i]) => [i.n, 'Đồ Dota 2', 'dota-item-' + k, () => D2G(k, 's'), fold(i.n), d2ia(k, i.n)])]; return W.map(x => [srk(x[4], x[5], q), x]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0] || a[1][0].localeCompare(b[1][0])).slice(0, 12) };
// gộp hai nguồn theo độ khớp, Midway đứng trước khi khớp như nhau; gõ 1-2 chữ thì bỏ các tên chỉ chứa chữ đó ở giữa
const sall = q => { let F = sfind(q), G = d2find(q); if (G.length && F[0]?.[0] > 6) F = []; let L = [...F, ...G].sort((a, b) => a[0] - b[0] || /^Tướng/.test(b[1][1]) - /^Tướng/.test(a[1][1])); if (q.length < 3 && L.some(x => x[0] !== 4)) L = L.filter(x => x[0] !== 4); return L.slice(0, 16) };
const res = kp => { const q = fold($('q').value.trim()), R = $('qr'); if (!q || !hero) { R.hidden = true; return } const F = sall(q), L = F.map(x => x[1]), nr = F[0]?.[0] > 6; sel = kp === 1 ? Math.min(sel, Math.max(0, L.length - 1)) : 0; R.innerHTML = (nr ? '<p class="qrn">Không có tên đúng như vậy, có phải bạn tìm:</p>' : '') + L.map((x, i) => `<a href="#${x[2]}"${x[7] ? ` data-jump="${x[7]}"` : ''} class="${i === sel ? 'on' : ''}">${typeof x[3] === 'function' ? x[3]() : x[3]}<span>${esc(x[0])}</span><small>${x[1]}</small></a>`).join('') || '<a>Không thấy gì khớp. Thử tên ngắn hơn hoặc tên tiếng Anh.</a>'; R.hidden = false };
$('q').addEventListener('input', () => res()); $('q').addEventListener('focus', () => res());
$('q').addEventListener('keydown', e => { const a = [...$('qr').querySelectorAll('a[href]')]; if (e.key === 'Escape') { $('qr').hidden = true; return } if (e.key === 'Enter' && a[sel]) { a[sel].click(); $('qr').hidden = true; $('q').blur() } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(a.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); a.forEach((x, i) => x.classList.toggle('on', i === sel)); a[sel]?.scrollIntoView({ block: 'nearest' }) } });
addEventListener('click', e => { if (e.target.closest?.('#moi>summary')) { S.nw = !$('moi').open; LS.set('mom-new', S.nw ? 1 : 0) } });
addEventListener('click', e => { if (!e.target.closest('.sr') || e.target.closest('#qr a')) $('qr').hidden = true });
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('q').focus() } });

/* ---------- khởi động ---------- */
const hot = window.claude?.hot; hot?.snapshot?.(() => S);
// tải một file, lỗi thì tự thử lại hai lần
const getJ = async (u, n = 2) => { for (;;) { try { const r = await fetch(u + '?v=f9f74f50fe'); if (!r.ok) throw Error(u + ' ' + r.status); return await r.json() } catch (e) { if (!n--) throw e; await new Promise(k => setTimeout(k, n ? 700 : 2000)) } } };
let LDE = 0;
const ldt = t => { const l = $('ld'); if (l) l.textContent = t }, ldn = () => LDE || ldt(`Đang tải dữ liệu, ${FILES.filter(f => D[f]).length}/${FILES.length}…`);
const load = () => { LDE = 0; ldn(); return Promise.all(FILES.filter(f => !D[f]).map(async f => { D[f] = await getJ(`data/${f}.json`); if (f === 'heroes') { try { wrUse(await getJ('data/winrates.json', 0)) } catch { } } ldn() })).then(boot).catch(e => {
  console.error(e); if (hero) return; LDE = 1; let l = $('ld'); if (!l) { M.innerHTML = '<div class="w"><p id="ld" role="status"></p></div>'; l = $('ld') }
  l.innerHTML = `Chưa tải được dữ liệu, có thể do mạng yếu. <button class="btn go" id="ldr">Thử lại</button>`; $('ldr').onclick = load
}) };
const boot = () => {
  item = Object.fromEntries(D.items.map(i => [i.k, i])); unit = Object.fromEntries(D.units.map(u => [u.k, u])); hero = Object.fromEntries(D.heroes.map(h => [h.c, h]));
  sps(D.icons);
  IDX = [...NPCR().map(x => [x.n, 'NPC', 'npc-' + x.s, () => ico(x, 's npi')]), ...D.heroes.map(h => [h.n, 'Tướng', 'hero-' + slug(h.n), () => av(h, 's')]), ...D.souvenirs.map(x => [x.n, 'Quà lưu niệm', 'souvenir-' + x.k, () => ico(x, 's so')]), ...[...D.items, ...SPEC].map(i => [i.n, i.a ? 'Cổ vật' : 'Vật phẩm', 'item-' + slug(i.n), () => ico(i, 's ' + ik(i))]), ...D.abilities.map(a => [a.n, 'Kỹ năng của ' + hero[a.h].n, 'hero-' + slug(hero[a.h].n), () => ico(a, 's ' + hero[a.h].a)]), ...D.units.filter(u => capt(u.k) || D.bosses.some(b => b.u === u.k)).map(u => { const b = D.bosses.find(b => b.u === u.k); return [u.n, b ? 'Boss' : 'Captain', b ? 'boss-' + b.s : 'captain-' + slug(u.n), () => ico(u, 's cap')] }), ...[...NPC, ...NPC2].map(n => [n[0], 'Hậu trường', 'backstage', ico('drama-masks', 's so')])].map(x => [...x, fold(x[0])]);
  { const al = {}, de = {}; const put = (o, k, v) => { if (v) o[k] = ((o[k] || '') + ' ' + fold(v)).trim() };
    for (const k in SAL.boss) put(al, 'boss-' + k, SAL.boss[k]); for (const c in SAL.hero) if (hero[c]) put(al, 'hero-' + slug(hero[c].n), SAL.hero[c]); for (const c in hero) put(al, 'hero-' + slug(hero[c].n), INI(hero[c].n)); D.items.forEach(i => put(al, 'item-' + slug(i.n), INI(i.n))); for (const k in SAL.item) if (item[k]) put(al, 'item-' + slug(item[k].n), SAL.item[k]);
    D.souvenirs.forEach(x => put(de, 'souvenir-' + x.k, x.d)); D.items.forEach(i => put(de, 'item-' + slug(i.n), [i.d, ...(i.f || []).map(f => f.join(' ')), ...(i.s || [])].join(' '))); D.captains.forEach(c => put(de, 'captain-' + slug(unit[c.u].n), c.tip));
    IDX = IDX.map(x => { const h = !/^Kỹ năng/.test(x[1]); return [...x, h ? al[x[2]] || '' : '', h ? de[x[2]] || '' : ''] });
    D.rounds.forEach((x, i) => IDX.push([x.n, 'Màn R' + (i + 1), 'round-' + (i + 1), () => ico('crossed-swords', 's so'), fold(x.n), fold(`màn ${i + 1} r${i + 1} round ${i + 1}`), fold(x.e.map(e => e.n).join(' '))]));
    D.bosses.forEach(b => [...b.ab, ...(b.p2 || [])].forEach(a => { if (!IDX.some(x => x[0] === a.n && x[2] === 'boss-' + b.s)) IDX.push([a.n, 'Chiêu của ' + unit[b.u].n, 'boss-' + b.s, () => ico(a, 's'), fold(a.n), '', '']) }));
    { const nn = new Set(IDX.filter(x => x[1] === 'NPC').map(x => x[0])); IDX = IDX.filter(x => x[1] !== 'Hậu trường' || !nn.has(x[0])) }
    SPG.forEach(([n, h, a, j]) => IDX.push([n, 'Trang', h, () => ico('open-book', 's so'), fold(n), fold(a), '', j])) }
  const go = d => { if (d && d.b) Object.assign(S, JSON.parse(JSON.stringify(d))); show(); TICK(); gbSet() }; hot?.ready ? hot.ready(go) : go(hot?.data); syn(0);
};
load();
getJ('data/pics.json').then(x => { for (const p in x) if (p === 'tk') x[p].forEach(k => PKX.add(k)); else for (const k of x[p]) PKI[k] = p }).catch(() => { }).then(() => { PKR = 1; pload(); if (hero) pdraw() });

// menu nhóm trên màn hình nhỏ
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('.ngb'); if (!b) return; const g = b.parentElement, o = !g.classList.contains('op'); document.querySelectorAll('.ng').forEach(x => { x.classList.toggle('op', x === g && o); x.querySelector('.ngb').setAttribute('aria-expanded', x === g && o) }) });
addEventListener('click', e => { if (!e.target.closest?.('.ng') || e.target.closest('.ngp a')) document.querySelectorAll('.ng.op').forEach(x => { x.classList.remove('op'); x.querySelector('.ngb').setAttribute('aria-expanded', 'false') }) });
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.ng.op').forEach(x => { x.classList.remove('op'); const b = x.querySelector('.ngb'); b.setAttribute('aria-expanded', 'false'); b.focus() }) });

// nút lên đầu trang: chỉ hiện khi đã lướt quá hơn một màn hình; đứng trên thanh dính đáy (nếu có) để không che
const UP = document.createElement('button'); UP.id = 'up'; UP.type = 'button'; UP.hidden = true; UP.title = 'Lên đầu trang'; UP.setAttribute('aria-label', 'Lên đầu trang');
UP.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; document.body.append(UP);
let upT = 0;
const upQ = () => { upT ||= requestAnimationFrame(upSet) };
// ===== Nhạc nền: TheFatRat, Warrior Songs. Tự phát từ lần bấm đầu tiên (trình duyệt cấm phát tiếng trước đó), ai tắt thì lần sau không tự phát. Mọi người nghe từ video chính chủ trên YouTube; ai có file nhạc riêng thì nạp vào trình duyệt của mình, trang không chứa file nhạc nào
const MUYT = { v: 'WWdbUgyTIbU', L: [['Warrior Song', 0, 117], ['Origin', 117, 239], ['Ascendancy', 239, 288], ['Nemesis', 288, 371], ['Origin Reprise', 371, 474], ['Elevate', 474, 635], ['Kingdom Come', 635, 684], ['Mad Moon Falling', 684, 769], ['Threnody', 769, 874], ['Envelope', 874, 1008], ['Reminiscence', 1008, 1150], ['Afterlife', 1150, 1291]], H: ['Afterlife', 1150, 1291] };
const MUF = [[/store.?preview/i, 'Store Preview'], [/startup/i, 'Startup'], [/ui.?main|main.?menu|music.?main/i, 'Main Menu'], [/countdown/i, 'Countdown'], [/battle/i, 'Battle']], MUX = /(^|[^a-z])(dead|death|respawn)([^a-z]|$)/i, MUH = /hero.?select/i, MUK = n => /fat.?rat/i.test(n) ? 'TheFatRat' : /default|valve_dota|dota.?2/i.test(n) ? 'Dota 2' : 'Khác';
const muHero = () => /^#(dota-)?hero(es$|-)/.test(location.hash);
const MUB = document.createElement('button'), MUP = document.createElement('section'), MUA = new Audio();
// biểu tượng nhạc: bấm = phát/dừng, bấm đúp = danh sách bài, giữ rồi kéo = thanh âm lượng
MUB.id = 'mub'; MUB.type = 'button'; MUB.title = 'Bấm: phát hoặc dừng\nBấm đúp: chọn bài\nGiữ rồi kéo: âm lượng'; MUB.setAttribute('aria-label', 'Nhạc nền. Bấm để phát hoặc dừng, bấm đúp để chọn bài, phím mũi tên hoặc giữ rồi kéo để chỉnh âm lượng'); MUB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.7" fill="currentColor"/><circle cx="17.5" cy="16" r="2.7" fill="currentColor"/><path class="mu-x" d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span id="mu-v" aria-live="polite"></span>';
MUP.id = 'mup'; MUP.hidden = true; MUP.setAttribute('aria-label', 'Nhạc nền');
MUP.innerHTML = `<div class="mu-n"><b id="mu-t"></b><small id="mu-s" role="status"></small></div><div class="mu-l" id="mu-l"><h2>Chọn bài</h2><div id="mu-li"></div><div class="mu-o"><label class="btn">Thêm file nhạc<input type="file" id="mu-i" accept="audio/*,.mp3,.mpeg,.ogg,.m4a" multiple></label><button type="button" class="btn" data-mu="x" hidden>Bỏ hết file</button></div><p class="mu-h" id="mu-h"></p></div>`;
document.body.append(MUB, MUP);
// video YouTube nằm cố định ở chân trang, cuộn xuống là thấy (không giấu, không nhỏ hơn 200x200 theo quy định của YouTube)
const MUW = document.createElement('div'); MUW.id = 'mu-y'; MUW.className = 'mu-y'; MUW.hidden = true; MUW.innerHTML = '<div id="mu-f"></div><p id="mu-w"></p>'; document.querySelector('footer').append(MUW);
let MUC = null; try { MUC = new BroadcastChannel('mom-mu') } catch { }
const MU = { on: 0, li: false, msg: '', was: false, oth: 0, auto: 0, i: 0, hero: false, at: 0, vol: LS.get('mom-vol') ?? 40, me: [], hs: null, hl: [], hi: 0, pq: 0, fk: 0, cg: 1, fd: 0, y: null, tk: 0 };
const muDB = (m, f) => new Promise((ok, no) => { const q = indexedDB.open('mom-music', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('f', m), z = f(t.objectStore('f')); t.oncomplete = () => { q.result.close(); ok(z?.result) }; t.onerror = () => no(t.error) } });
const muMe = () => MU.me.length > 0 || !!MU.hs, muCur = () => MU.hero && (muMe() ? MU.hs : MUYT.H) ? (muMe() ? MU.hs : MUYT.H) : (muMe() ? MU.me : MUYT.L)[MU.i], muName = t => !t ? 'Nhạc nền' : muMe() ? t.n : 'TheFatRat - ' + t[0];
const muLp = () => MU.hero && muCur() === (muMe() ? MU.hs : MUYT.H);
const muSay = t => { clearTimeout(MU.st); $('mu-s').textContent = MU.msg = t; muBox(); if (t && !t.endsWith('…')) MU.st = setTimeout(() => muSay(''), 8000) };
// khung chỉ hiện khi mở danh sách, khi nghe từ YouTube (YouTube không cho phát ẩn video) hoặc khi có thông báo
const muBox = () => { const yt = !!MU.on && !muMe() && !!MU.y; $('mu-y').hidden = !yt; $('mu-l').hidden = !MU.li; $('mu-t').hidden = MU.li || !MU.on; MUP.classList.toggle('mini', !MU.li); $('mu-w').textContent = yt ? muName(muCur()) : ''; MUP.hidden = !(MU.li || MU.msg); MUB.setAttribute('aria-pressed', !!MU.on); MUB.classList.toggle('on', !!MU.on); upQ() };
const muAp = () => { if (muMe()) MUA.volume = Math.max(0, Math.min(1, MU.vol / 100 * (MU.cg ?? 1) * MU.fk)); else try { MU.y?.setVolume?.(Math.round(MU.vol * MU.fk)) } catch { } };
const muVol = v => { MU.vol = Math.round(Math.max(0, Math.min(100, v))); LS.set('mom-vol', MU.vol); muAp(); $('mu-v').textContent = MU.vol + '%'; MUB.style.setProperty('--v', MU.vol + '%') };
const muBar = on => { clearTimeout(MU.bt); if (on) { MUB.classList.add('bar'); muVol(MU.vol) } else MU.bt = setTimeout(() => { MUB.classList.remove('bar'); $('mu-v').textContent = '' }, 2000) };
const muUI = () => { const me = muMe(), c = muCur(), row = (t, a, cur, sub) => `<button type="button" ${a} aria-current="${cur}"><i aria-hidden="true">${cur ? MU.on ? '♪' : '❚❚' : ''}</i><span>${esc(t)}</span>${sub ? `<small>${sub}</small>` : ''}</button>`, mm = n => (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0');
  $('mu-t').textContent = muName(c); MUP.querySelector('[data-mu=x]').hidden = !me;
  const he = MU.was && (!me || MU.hl.length), P = new Set([...MU.me, ...MU.hl].map(t => t.p)).size > 1; MUP.querySelector('.mu-l h2').textContent = he ? 'Nhạc mục Tướng' : 'Chọn bài';
  $('mu-li').innerHTML = !me ? (he ? [MUYT.H] : MUYT.L).map((t, i) => row(t[0], he ? 'data-mh="0"' : `data-mi="${i}"`, t[1] === c?.[1], mm(t[2] - t[1]))).join('') : he ? MU.hl.map((t, i) => row(t.n, `data-mh="${i}"`, t === c, P ? t.p : '')).join('') : MU.me.map((t, i, A) => (P && t.p !== A[i - 1]?.p ? `<h3>${t.p}</h3>` : '') + row(t.n, `data-mi="${i}"`, t === c)).join('');
  $('mu-h').innerHTML = me ? 'Đang dùng file của bạn, đã cân cho to bằng nhau. File chỉ nằm trong trình duyệt này.' : 'Nhạc của TheFatRat, phát từ <a href="https://www.youtube.com/watch?v=' + MUYT.v + '">video chính chủ</a>.' + (he ? '' : ' Vào mục Tướng thì đổi sang Afterlife.') + (MU.on ? ' <button type="button" class="mu-go" data-mu="v">Xem video ở cuối trang</button>' : ''); muBox() };
// cân âm lượng: đo độ to cảm nhận (LUFS, BS.1770) của từng file rồi hạ các bài to xuống bằng bài nhỏ nhất, không tăng nên không vỡ tiếng
const muLufs = async b => { const R = 44100, O = window.OfflineAudioContext || window.webkitOfflineAudioContext, raw = await new O(2, 1, R).decodeAudioData(await b.arrayBuffer()), c = new O(raw.numberOfChannels, raw.length, R), src = c.createBufferSource(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter();
  f1.type = 'highshelf'; f1.frequency.value = 1500; f1.gain.value = 4; f2.type = 'highpass'; f2.frequency.value = 38; f2.Q.value = -6; src.buffer = raw; src.connect(f1).connect(f2).connect(c.destination); src.start(); const o = await c.startRendering(), D = [...Array(o.numberOfChannels)].map((_, i) => o.getChannelData(i)), H = R / 10, S = [];
  for (let i = 0; i + H <= o.length; i += H) { let e = 0; for (const d of D) for (let j = i; j < i + H; j++) e += d[j] * d[j]; S.push(e / H * (D.length < 2 ? 2 : 1)) }
  const B = S.slice(3).map((_, i) => (S[i] + S[i + 1] + S[i + 2] + S[i + 3]) / 4), L = x => -.691 + 10 * Math.log10(x || 1e-12), m = A => A.reduce((a, x) => a + x, 0) / (A.length || 1), A = B.filter(x => L(x) > -70), g = L(m(A)) - 10; return +L(m(A.filter(x => L(x) > g))).toFixed(1) };
const muLevR = async () => { const T = [...MU.me, ...MU.hl], N = T.filter(t => t.l == null); for (const [i, t] of N.entries()) { muSay(`Đang cân âm lượng ${i + 1}/${N.length}…`); try { t.l = await muLufs(t.b) } catch { t.l = 0 } }
  const G = Math.max(-23, Math.min(...T.map(t => t.l).filter(x => x))); T.forEach(t => { t.g = t.l ? Math.min(1, 10 ** ((G - t.l) / 20)) : 1 }); if (N.length) { muSay(''); muDB('readwrite', o => { o.clear(); T.forEach((t, i) => o.put({ name: t.f, b: t.b, l: t.l }, i)) }).catch(() => { }) } };
const muLev = () => MU.lv = (MU.lv || Promise.resolve()).then(muLevR, muLevR); // xếp hàng để không đo hai lần
// đổi bài: nhỏ dần rồi lớn dần; đổi giữa mục thường và mục Tướng thì vuốt lâu hơn. MUD = [nhỏ dần, lớn dần], tính bằng ms
const MUD = { tab: [1000, 1500], bai: [350, 500] };
const muFade = (to, ms) => new Promise(ok => { const id = ++MU.tk, a = MU.fk, t0 = performance.now(); const f = () => { if (id !== MU.tk) return ok(false); const k = Math.min(1, (performance.now() - t0) / ms); MU.fk = a + (to - a) * k; muAp(); k < 1 ? setTimeout(f, 40) : ok(true) }; f() });
const muPlayMe = async (at = 0) => { const q = ++MU.pq; await muLev(); const t = muCur(); if (!t || q !== MU.pq || !MU.on) return; const D = MU.fd || MUD.bai; if (!MUA.paused) await muFade(0, D[0]); if (q !== MU.pq) return; if (MUA.src) URL.revokeObjectURL(MUA.src); MUA.src = URL.createObjectURL(t.b); MUA.loop = (t.h ? MU.hl : MU.me).length < 2; MU.cu = t; MU.cg = t.g ?? 1; MU.fk = 0; muAp(); if (at) MUA.currentTime = at; try { await MUA.play(); if (q !== MU.pq) return; muSay(''); MU.fd = 0; muFade(1, D[1]) } catch (e) { if (q !== MU.pq) return; MU.on = 0; muSay(e?.name === 'NotAllowedError' ? 'Bấm nốt nhạc lần nữa để nghe.' : 'Trình duyệt không phát được file này.'); muUI() } };
MUA.addEventListener('ended', () => { if (MU.on) muStep(1) });
// nhạc từ YouTube: khung phát luôn hiện khi đang phát
const muYT = () => window.YT?.Player ? Promise.resolve() : new Promise((ok, no) => { const o = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { o?.(); ok() }; const e = document.createElement('script'); e.src = 'https://www.youtube.com/iframe_api'; e.onerror = no; document.head.append(e); setTimeout(no, 12000) });
const muPlayYT = async (at = 0) => { const t0 = muCur(), go = async () => { const q = ++MU.pq, D = MU.fd || MUD.bai; if (MU.y.getPlayerState?.() === 1) { MU.fo = 1; await muFade(0, D[0]); MU.fo = 0 } if (q !== MU.pq || !MU.on) return; const t = muCur(); MU.seg = t; MU.t0 = Date.now(); MU.fd = 0; MU.fi = D[1]; MU.tk++; MU.fk = 0; muAp(); MU.y.loadVideoById({ videoId: MUYT.v, startSeconds: t === t0 && at || t[1], endSeconds: t[2] }) };
  if (window.claude) { MU.on = 0; muSay('Nhạc YouTube chỉ phát được trên trang chính. Ở đây bạn bấm đúp nốt nhạc để thêm file nhạc trên máy.'); return muUI() }
  if (MU.y?.loadVideoById) return go(); if (MU.ld) return; MU.ld = 1; muSay('Đang mở YouTube…');
  try { await muYT(); MUW.hidden = false; MU.y = new YT.Player('mu-f', { width: 300, height: 200, playerVars: { playsinline: 1, rel: 0 }, events: { onReady: () => { muSay(''); if (MU.on) go(); muUI(); setTimeout(() => { if (MU.on && !muMe() && ![1, 3].includes(MU.y.getPlayerState())) { muSay('Bấm ▶ trên video ở cuối trang để nghe.'); MUW.scrollIntoView({ block: 'center', behavior: 'smooth' }) } }, 4000) }, onStateChange: e => { if (muMe()) return; if (e.data === 0 && MU.on && MU.seg === muCur() && Date.now() - MU.t0 > 1500) { MU.seg = null; muStep(1) } if (e.data === 2) setTimeout(() => { if (MU.on && !muMe() && MU.y.getPlayerState() === 2) { muKeep(); MU.on = 0; LS.set('mom-mu', 0); muUI() } }, 700); if (e.data === 1) { muSay(MU.tb ? '' : 'Video ở cuối trang.'); MU.tb = 1; if (!MU.fo) { muFade(1, MU.fi || 300); MU.fi = 0 } if (!MU.on) { MU.on = 1; LS.set('mom-mu', 1); muUI() } } }, onError: () => { MU.on = 0; muSay(MU.auto ? '' : 'YouTube không cho phát video này ở đây.'); muUI() } } }) }
  catch { MU.ld = 0; MU.on = 0; muSay(MU.auto ? '' : 'Không mở được YouTube. Bạn thử lại hoặc thêm file nhạc trên máy.'); muUI() } };
const muNow = () => muMe() ? MUA.currentTime : MU.y?.getCurrentTime?.() || 0;
const muKeep = () => { const me = muMe(), t = (me ? MU.me : MUYT.L)[MU.i]; if (t && (me ? MU.cu : MU.seg) === t) MU.at = muNow() };
const muPlay = at => { MU.on = 1; LS.set('mom-mu', 1); MUC?.postMessage('on'); muUI(); return muMe() ? (MU.y?.pauseVideo?.(), muPlayMe(at)) : muPlayYT(at) };
const muStop = () => { if (MU.on) muKeep(); MU.on = 0; MU.tk++; MU.pq++; MUA.pause(); try { MU.y?.pauseVideo?.() } catch { } muUI() };
const muStep = d => { if (muLp() && muMe() && MU.hl.length > 1) { MU.hi = (MU.hi + d + MU.hl.length) % MU.hl.length; MU.hs = MU.hl[MU.hi]; return void muPlay() } const L = muMe() ? MU.me : MUYT.L; if (!muLp()) { MU.i = (MU.i + d + L.length) % Math.max(1, L.length); MU.at = 0 } muPlay() };
// vào mục Tướng thì phát Hero Select, ra khỏi thì phát tiếp bài đang dở
const muTab = () => { const h = muHero(); if (h === MU.was) return; MU.was = h; if (h === MU.hero) return muUI(); const has = muMe() ? !!MU.hs : true; if (h && has && MU.on) muKeep(); MU.hero = h; if (has && MU.on) { MU.fd = MUD.tab; muPlay(h ? 0 : MU.at) } else muUI() };
const muSort = A => { const nm = x => x.name || x.n, T = A.filter(x => !MUX.test(nm(x))).map(x => { const n = nm(x).replace(/(\.\w{2,4})+$/, ''), h = MUH.test(n), k = h ? -1 : MUF.findIndex(([re]) => re.test(n)), d = n.match(/[a-z_\s-]0*(\d+)$/i); return { n: h ? 'Hero Select' + (/select.?(ti|intl)\b|international/i.test(n) ? ' (The International)' : '') : k < 0 ? n : MUF[k][1] + (d ? ' ' + d[1] : ''), b: x.b || x, l: x.l, f: nm(x), p: MUK(nm(x)), h, k: k < 0 ? 9 : k } }), K = ['TheFatRat', 'Dota 2', 'Khác'], C = (a, b) => a.k - b.k || a.n.localeCompare(b.n), U = [...new Map(T.map(t => [t.p === 'Khác' ? t.f : t.p + t.n, t])).values()]; return [U.filter(t => !t.h).sort((a, b) => K.indexOf(a.p) - K.indexOf(b.p) || C(a, b)), U.filter(t => t.h).sort((a, b) => (a.p !== 'Dota 2') - (b.p !== 'Dota 2') || C(a, b))] };
const muLoad = A => { [MU.me, MU.hl] = muSort([...A]); MU.hi = 0; MU.hs = MU.hl[0] || null; MU.i = 0; MU.at = 0 };
$('mu-i').addEventListener('change', async e => { const A = [...e.target.files].filter(f => /^audio|^video\/mpeg/.test(f.type) || /\.(mp3|mpeg|ogg|m4a|wav)$/i.test(f.name)).filter(f => !MUX.test(f.name)); e.target.value = ''; if (!A.length) return muSay('Chưa thấy file nhạc nào.'); MU.auto = 0; muStop(); const N = A.length; A.unshift(...[...MU.me, ...MU.hl].map(t => ({ name: t.f, b: t.b, l: t.l }))); muLoad(A); try { await muDB('readwrite', o => { o.clear(); [...MU.me, ...MU.hl].forEach((t, n) => o.put({ name: t.f, b: t.b instanceof File ? new Blob([t.b], { type: 'audio/mpeg' }) : t.b, l: t.l }, n)) }); muSay(`Đã thêm ${N} file.`) } catch { muSay('Đã nhận file, nhưng trình duyệt không lưu được cho lần sau.') } muPlay() });
MUP.addEventListener('click', e => { const b = e.target.closest('[data-mu],[data-mi],[data-mh]'); if (!b) return; const d = b.dataset; MU.auto = 0;
  if (d.mi) { MU.hero = false; MU.i = +d.mi; MU.at = 0; muPlay() } // chọn tay thì nghe bài đó tới khi vào hoặc ra mục Tướng
  if (d.mh) { if (MU.on) muKeep(); MU.hero = true; if (muMe()) { MU.hi = +d.mh; MU.hs = MU.hl[MU.hi] } muPlay() }
  if (d.mu === 'v') { muList(false); return MUW.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
  if (d.mu === 'x') { muStop(); MU.me = []; MU.hs = null; MU.hl = []; MU.i = 0; if (MUA.src) { URL.revokeObjectURL(MUA.src); MUA.removeAttribute('src') } muDB('readwrite', o => o.clear()).catch(() => { }); muUI(); muSay('Đã bỏ file khỏi trình duyệt.') }
  const k = d.mi ? `[data-mi="${d.mi}"]` : d.mh ? `[data-mh="${d.mh}"]` : ''; if (k) MUP.querySelector(k)?.focus({ preventScroll: true }) });
const muTog = () => { MU.auto = 0; if (MU.on) { muStop(); muSay(''); LS.set('mom-mu', 0) } else muPlay(muLp() ? 0 : MU.at) };
const muList = o => { MU.li = o; if (o && MU.msg) muSay(''); muUI(); if (o) MUP.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' }) };
const muDrag = e => { const p = MU.p; if (p.abs) { const q = MUB.getBoundingClientRect(), x = (e.clientX - q.left - 24) / (q.width - 48) * 100; return muVol(x < 3 ? 0 : x > 97 ? 100 : x) }
  const dx = e.clientX - p.x, up = p.y - e.clientY, L = Math.max(16, Math.min(70, p.x - 10)), D = Math.max(16, Math.min(70, innerHeight - p.y - 10)), t = Math.max(-1, Math.min(1, (dx > 0 ? dx / 150 : dx / L) + (up > 0 ? up / 150 : up / D))), v = t < 0 ? p.v * (1 + t) : p.v + (100 - p.v) * t; muVol(v < 3 ? 0 : v > 97 ? 100 : v) };
MUB.addEventListener('pointerdown', e => { if (e.button) return; const bar = MUB.classList.contains('bar'); MU.p = { x: e.clientX, y: e.clientY, v: MU.vol, b: 0, abs: bar }; if (bar) { MU.p.b = 1; muBar(true); muDrag(e) } try { MUB.setPointerCapture(e.pointerId) } catch { } if (!bar) MU.ht = setTimeout(() => { if (MU.p) { MU.p.b = 1; muBar(true) } }, 330) });
MUB.addEventListener('pointermove', e => { const p = MU.p; if (!p) return; if (!p.b && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) { clearTimeout(MU.ht); p.b = 1; muBar(true) } if (p.b) muDrag(e) });
const muUp = () => { clearTimeout(MU.ht); if (MU.p?.b) { MU.nc = Date.now(); muBar(false) } MU.p = null };
MUB.addEventListener('pointerup', muUp); MUB.addEventListener('pointercancel', muUp); MUB.addEventListener('contextmenu', e => { if (MU.p) e.preventDefault() }); MUB.addEventListener('dragstart', e => e.preventDefault());
MUB.addEventListener('click', () => { if (Date.now() - (MU.nc || 0) < 350) return; if (MU.ct) { clearTimeout(MU.ct); MU.ct = 0; return muList(!MU.li) } MU.ct = setTimeout(() => { MU.ct = 0; muTog() }, 260) });
MUB.addEventListener('keydown', e => { const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key]; if (!d) return; e.preventDefault(); muBar(true); muVol(MU.vol + d); muBar(false) });
document.addEventListener('pointerdown', e => { if (MU.li && !e.target.closest?.('#mup,#mub')) muList(false) }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && MU.li) { muList(false); MUB.focus() } });
// tự phát ở lần bấm hoặc gõ phím đầu tiên; bỏ qua nếu từng tắt, nếu tab khác đang phát, hoặc khi nghe từ YouTube (YouTube không cho tự phát lúc video chưa hiện trên màn hình)
const muAuto = e => { if (e.isTrusted === false || e.target?.closest?.('#mup,#mub')) return; removeEventListener('click', muAuto); removeEventListener('keydown', muAuto); if (MU.on || MU.oth || LS.get('mom-mu') === 0 || !muMe()) return; MU.auto = 1; muPlay(MU.at) };
addEventListener('click', muAuto); addEventListener('keydown', muAuto);
if (MUC) { MUC.onmessage = e => { if (e.data === 'on') { MU.oth = 1; if (MU.on) { muStop() } } if (e.data === 'hoi' && MU.on) MUC.postMessage('dang') ; if (e.data === 'dang') MU.oth = 1 }; MUC.postMessage('hoi') }
addEventListener('hashchange', muTab); MU.hero = MU.was = muHero(); queueMicrotask(muUI);
try { muDB('readonly', o => o.getAll()).then(A => { if (A?.length) { muLoad(A); muUI() } }).catch(() => { }) } catch { }
const upSet = () => { upT = 0; let b = window.claude ? 76 : 16; document.querySelectorAll('.dock,.home .tk-d').forEach(e => { const r = e.getBoundingClientRect(); if (r.height && r.top < innerHeight && r.bottom >= innerHeight - 2) b = Math.max(b, innerHeight - r.top + 12) }); GB.style.bottom = b + 'px'; UP.hidden = scrollY < innerHeight * 1.2; UP.style.bottom = b + (GB.hidden ? 0 : 58) + 'px'; MUB.style.bottom = b + 'px'; MUP.style.bottom = b + 58 + 'px' };
addEventListener('scroll', upQ, { passive: true }); addEventListener('resize', upQ); addEventListener('hashchange', upQ); new ResizeObserver(upQ).observe(document.body);
// nhảy thẳng, không cuộn mượt: hình bản vá đang tải làm cuộn mượt dừng giữa chừng
UP.addEventListener('click', () => scrollTo({ top: 0, behavior: 'instant' }));

// hướng dẫn từng tab: mỗi bước [chỗ cần chỉ (nhiều chỗ thì gộp một khung), tiêu đề, lời]. Chỗ nào đang không hiện thì tự bỏ qua bước đó
const GDS = {
  home: [
    ['.tabs', 'Thanh menu', () => matchMedia('(max-width:1279px)').matches ? 'Bấm Công cụ để mở các mục dùng khi chơi. Bấm Tra cứu để xem tướng, quà, đồ, màn, boss và bản vá.' : 'Nhóm bên trái là công cụ dùng khi chơi. Nhóm bên phải để tra cứu tướng, quà, đồ, màn, boss và bản vá.'],
    ['.home .tk-m', 'Chữ chạy', 'Dòng này là bản vá Midway mới nhất, dòng ở cuối màn hình là Dota 2. Bấm vào chữ để dừng hoặc chạy, kéo ngang để xem.'],
    ['#hs', 'Tìm nhanh', 'Gõ tên tướng, đồ, boss, màn chơi hoặc chiêu rồi bấm kết quả. Trang nào cũng có ô này ở phía trên.'],
    ['.hc0,.hcn', 'Việc đang làm dở', 'Lượt đang chơi, cây nâng cấp và tiến độ của bạn. Bấm vào để làm tiếp.'],
    ['.hgt.h5', 'Công cụ', 'Đang trong trận thì mở Trợ lý. Muốn tính trước ở ngoài trận thì dùng Xếp build, Cây nâng cấp và Đội hình.'],
    ['#moi>summary', 'Lần đầu chơi?', 'Năm bước từ lúc chọn tướng tới Hồi kết. Bấm vào đây để mở ra hoặc gấp lại.']],
  advisor: [
    ['.adv>.hb', 'Chọn tướng', 'Bấm tướng bạn đang chơi. Mọi gợi ý bên dưới đổi theo tướng này.'],
    ['.adv>.rbs', 'Chọn lối chơi', 'Mỗi lối xoay quanh một chiêu và có bộ đồ riêng. Chưa biết chọn gì thì giữ ô đang sáng. Dòng "Quà hợp" là món quà làm mạnh chiêu đó nhất.'],
    ['.adv>.rgk', 'Quà đầu lượt', 'Trong ba quà Crumpy đưa luôn có một quà riêng của tướng, nhưng không biết trước là món nào. Ra món nào thì chọn lối ghi món đó rồi bấm "Đã lấy". Phân vân thì bấm "So ba quà đang có". Mỗi lần chỉ lấy được một quà, lần kế là sau boss màn 4.'],
    ['.adv>.rst', 'Bấm màn vừa xong', 'Xong màn nào thì bấm số màn đó. Đồ nên mua và phần xem trước màn kế tiếp sẽ đổi theo.'],
    ['.rnow .rgo,.rnow .rby', 'Nhập vàng rồi mua', 'Gõ số vàng đang có. Bên dưới là những mảnh nên mua trước. Mua mảnh nào thì bấm mảnh đó, trang tự trừ vàng.'],
    ['.rnow .rtb', 'Khi chưa biết chọn gì', 'Mở "Shop đang bán gì?" rồi bấm những món shop đang bày. Khi game đưa ba quà thì mở "So 3 quà".'],
    ['.rgd aside>:nth-child(2)', 'Quà đang cầm', 'Bấm những quà bạn đã nhận trong trận. Nhóm nằm trên hợp với bộ đồ của bạn hơn nhóm nằm dưới.'],
    ['.rhe .bar', 'Khi đang trong trận', '"Chế độ gọn" chỉ giữ lại phần cần xem lúc chơi. Bấm nhầm thì có "Hoàn tác". Sang trận khác thì bấm "Lượt mới".']],
  advisor_cp: [
    ['.rcp', 'Đổi màn', 'Xong một màn thì bấm mũi tên phải. Bấm nhầm thì bấm mũi tên trái.'],
    ['.rnow .rtb', 'Năm trang nhỏ', 'Mua: món nên mua. Shop: chọn món trong số đang bày. Quà: so ba quà. Túi đồ: bộ đang nhắm tới. Màn: sắp gặp gì.'],
    ['.rhe .bar', 'Trở lại bản đầy đủ', 'Bấm "Thoát gọn" để xem lại toàn bộ trang Trợ lý.']],
  build: [
    ['.w>.bar:has(#s-bh)', 'Chọn tướng trước', 'Đồ và quà bên dưới lọc theo tướng này. Món mờ là món tướng đó không gặp trong shop.'],
    ['.w>.tpr', 'Bắt đầu từ mẫu', 'Bấm một quà để lắp sẵn cả bộ, rồi đổi món theo ý bạn.'],
    ['.w>.bsls', 'Sáu ô đồ', 'Món đã lắp nằm ở đây. Bấm dấu × để gỡ, bấm dấu + dưới món để gắn cường hóa.'],
    ['.w>.bsls+.bhn+.col,.w>.bsls+.col', 'Tổng vàng và chỉ số', 'Tự tính lại mỗi khi bạn đổi món. Trang cũng nhắc trận thật thường đủ vàng cho bao nhiêu đồ.'],
    ['.bshop', 'Chọn vật phẩm', 'Bấm món để lắp, bấm lại để gỡ. Số trên món là số ô. Có thể lọc theo tên, tác dụng hoặc chỉ số.'],
    ['.w>.bar:has(#s-bh),.w>.bshr', 'Lưu và chia sẻ', 'Bấm "Lưu build" để giữ lại. "Chép mã build" để gửi bạn bè, người nhận dán mã vào ô bên cạnh là mở được.']],
  tree: [
    ['.tbar', 'Nhập điểm bạn có', 'Ghi số điểm nâng cấp trong game của bạn, tối đa 80. Bên cạnh là số điểm đã dùng và số bánh răng đã tốn.'],
    ['.w>.tpr', 'Bộ mẫu', 'Chưa biết cộng gì thì bấm "Người mới" hoặc "Khởi đầu", trang điền sẵn cho bạn.'],
    ['.tbd', 'Cây nâng cấp', 'Mỗi hàng là một nhánh, mở lần lượt từ trái sang phải. Bấm một nấc để mở tới đó, bấm lại nấc cuối để lùi.'],
    ['.tga', 'Tổng nhận được', 'Cộng gộp mọi thứ đang mở. Trợ lý cũng tính giá đồ theo cây này.'],
    ['.tlg+.bx', 'Chi tiết từng nấc', 'Bảng này theo nhánh bạn vừa bấm, ghi tác dụng và tổng điểm cần tới từng nấc.']],
  comps: [
    ['.w>.cob', 'Chọn tướng vào đội', 'Bấm ảnh để thêm, bấm lại để bỏ. Đội có tối đa 4 tướng.'],
    ['.cobr', 'Chỉ gợi ý tướng bạn có', 'Bấm "Đánh dấu tướng đã mở" rồi chọn tướng bạn có. Sau đó chọn "Chỉ tướng đã mở", phần gợi ý chỉ lấy trong số đó.'],
    ['.coz,.coz+.key', 'Đội còn thiếu gì', 'Bốn vai cần có: đứng trước, dọn quái, đánh boss, hỗ trợ. Ô xanh là đã có người lo.'],
    ['.cog5', 'Nên thêm ai', 'Những tướng bù được vai còn thiếu và hay thắng cùng đội bạn. Bấm vào để thêm.'],
    ['.dpk,.dpk+table', 'Vật lý hay phép', 'Chọn độ khó để xem mỗi boss chặn bao nhiêu sát thương vật lý và phép, từ đó biết đội còn thiếu loại nào.'],
    ['.cosv', 'Lưu và chia sẻ đội', 'Đặt tên rồi bấm "Lưu đội". "Chép mã đội" để gửi bạn bè, người nhận dán mã ở phần "Đội đã lưu".', 1]],
  progress: [
    ['.lvp', 'Chọn độ khó trước', 'Chọn độ khó cao nhất bạn đã thắng, rồi mới bấm tướng hoặc boss bên dưới.'],
    ['.lvp~.g', 'Đánh dấu tướng đã thắng', 'Bấm tướng để ghi thắng ở độ khó vừa chọn, bấm lại để bỏ.', 1],
    ['.ros', 'Baby Roshan', 'Mỗi tướng thắng từ Vua rối trở lên làm vỡ một mảnh đen. Đủ 31 tướng là có Baby Roshan.'],
    ['.gsm', 'Sưu tập', 'Bấm vào để đánh dấu quà lưu niệm đã gặp và Cổ vật đã ghép.'],
    ['.acg', 'Thành tựu', 'Bấm thành tựu để đánh dấu đã xong. Mỗi ô có phần thưởng và mẹo.', 1],
    ['.syb:has([data-act=bkd])', 'Sao lưu', 'Tiến độ chỉ nằm trên trình duyệt này. Tải file sao lưu và cất ở nơi khác, đổi máy thì bấm "Khôi phục".']],
  heroes: [
    ['.d2b', 'Hai chế độ', '"Midway of Madness" là 31 tướng chơi được ở chế độ này. "Dota 2" là toàn bộ tướng của game thường, có kỹ năng và cây tiềm năng.'],
    ['.hw>.bar:not(.fl):not(.d2b),.hw>.bar:not(.fl):not(.d2b)+.fl', 'Lọc tướng', 'Gõ tên hoặc vai trò. Các nút bên dưới lọc nhanh theo miễn phí, chưa thắng Vua rối, thuộc tính hoặc việc tướng làm trong đội.'],
    ['.hw>.fl+.fl', 'Đổi cách xếp', 'Xếp theo tỉ lệ thắng, hạng, độ phổ biến hoặc tên. Bấm "Gộp chung" để bỏ chia theo thuộc tính.'],
    ['.hw>.hg', 'Đọc một ô tướng', 'Góc trái là hạng, góc phải là số bánh răng để mở, không ghi số là miễn phí. Bên dưới là tỉ lệ thắng và mức tăng giảm. Bấm vào ô để xem cách chơi.', 1],
    ['.hw a[href="#compare"]', 'So sánh tướng', 'Đang phân vân thì mở mục này để đặt tối đa 3 tướng cạnh nhau.']],
  'dota-heroes': [
    ['.d2b', 'Đổi chế độ', 'Đang xem Dota 2 thường. Bấm "Midway of Madness" để về 31 tướng của chế độ này.'],
    ['.hw>.bar:not(.fl):not(.d2b),.hw>.fl', 'Lọc tướng', 'Gõ tên, hoặc lọc theo cận chiến, đánh xa và vai trò trong trận.'],
    ['.hw>.d2g', 'Chọn tướng', 'Bấm một tướng để xem chỉ số, kỹ năng và cây tiềm năng. Tướng có trong Midway được ghi trên hình.', 1]],
  'dota-hero': [
    ['.d2b', 'Đổi chế độ', 'Tướng có trong Midway thì bấm "Midway of Madness" để xem cách chơi ở chế độ đó.'],
    ['.d2v', 'Chuyển tướng', 'Bấm mũi tên để xem tướng trước, tướng sau, hoặc chọn trong danh sách.'],
    ['.d2sk .abs', 'Kỹ năng', () => 'Hình đầu là cây tiềm năng, kế bên là chiêu bẩm sinh. ' + (HOV.matches ? 'Rê chuột lên để đọc. Bấm vào từng chiêu' : 'Bấm vào để đọc. Bấm vào từng chiêu') + ' thì tới phần video và số liệu.'],
    ['.d2bd', 'Chỉ số cấp 1', 'Số nhỏ có dấu + cạnh máu và mana là lượng hồi mỗi giây, cạnh thuộc tính là mức tăng mỗi cấp. Thanh vai trò càng dài thì tướng càng hợp vai đó.'],
    ['.d2tt', 'Chọn chiêu', 'Bấm từng ô để xem video và số liệu của chiêu. Hai ô cuối có hình Aghanim ở góc là nâng cấp Shard và Scepter.'],
    ['.d2pn', 'Đọc một chiêu', 'Số cách nhau bằng dấu / là từng cấp chiêu.']],
  'dota-items': [
    ['.d2b', 'Đổi chế độ', 'Đang xem Dota 2 thường. Bấm "Midway of Madness" để về đồ của chế độ này.'],
    ['.shop>.sh', 'Tìm món', 'Gõ tên, tác dụng hoặc chỉ số. Món không khớp sẽ mờ đi.'],
    ['.d2sp', 'Đồ ghép', () => HOV.matches ? 'Xếp theo nhóm như trong cửa hàng. Rê chuột để xem nhanh, bấm để xem cách ghép.' : 'Xếp theo nhóm như trong cửa hàng. Bấm vào món để xem cách ghép.'],
    ['.d2nt', 'Đồ trung lập', 'Chia theo bậc, ghi phút bắt đầu có. Bên dưới mỗi bậc là phù phép đi kèm.']],
  hero: [
    ['.hsp', 'Chuyển tướng', 'Bấm ảnh hoặc mũi tên để sang tướng khác, bấm "Tất cả" để về danh sách.'],
    ['.hero.h2c', 'Thông tin nhanh', 'Vai trò, hạng, tỉ lệ thắng và các chiêu. Bấm vào một chiêu để tới phần giải thích chiêu đó.'],
    ['.hst', 'Bốn phần của trang', 'Trên điện thoại, trang chia thành Cách chơi, Kỹ năng, Quà và đồ, Đồng đội. Bấm để đổi phần.'],
    ['.hpl', 'Chơi thế nào', 'Chọn quà bạn lấy, trang hiện bộ đồ nên đi theo từng mốc trong trận. Bấm "Dùng bộ này trong Trợ lý" để mang vào trận.'],
    ['.hdt>.two', 'Đồng đội và đồ hay dùng', 'Những tướng đi cùng thắng nhiều nhất, và những món hay thắng với tướng này.'],
    ['.hgf', 'Quà và đồ gặp được', 'Chỉ gồm những thứ tướng này gặp được trong trận. Nhóm chính ra nhiều hơn nhóm linh hoạt.'],
    ['.hsk>.hth,.hsk>.hth+p,.hsk>p+.ac', 'Kỹ năng và cường hóa', 'Chữ tím là phần khác với Dota 2 thường. Bốn số của mỗi cường hóa là bốn bậc: Thường, Lạ, Hiếm, Huyền thoại.']],
  souvenirs: [
    ['.shop>.hb', 'Xem theo tướng', 'Bấm một tướng, món tướng đó gặp được sẽ sáng lên. Bấm lại để bỏ chọn.'],
    ['.shop>.sh', 'Hai cách xem', '"Lưới" để nhìn nhanh bằng hình, "Thẻ mô tả" ghi sẵn tác dụng từng món. Ô bên cạnh tìm theo tên hoặc tác dụng.'],
    ['.shop>.sv', 'Quà dùng chung và quà riêng', () => 'Khối này là quà nhiều tướng dùng chung, khối bên dưới là quà riêng của từng tướng. ' + (HOV.matches ? 'Rê chuột lên món để đọc nhanh, bấm để mở trang riêng.' : 'Bấm vào món để xem chi tiết.'), 1],
    ['.gpn', 'Đánh dấu món đã có', 'Bấm "Đánh dấu món đã có" rồi bấm từng món. Sau đó chọn "Còn thiếu" để biết món nào bạn chưa có.']],
  items: [
    ['.d2b', 'Hai chế độ', '"Midway of Madness" là đồ gặp được ở chế độ này. "Dota 2" là toàn bộ đồ của game thường, gồm cả đồ trung lập.'],
    ['.shop>.hb', 'Xem theo tướng', 'Bấm một tướng, món tướng đó không dùng tới sẽ mờ đi. Bấm lại để bỏ chọn.'],
    ['.shop>.sh', 'Hai cách xem', '"Lưới cửa hàng" xếp theo nhóm như shop. "Tỉ lệ thắng" là bảng món nào hay thắng, xếp được theo số lần ghép.'],
    ['.shop>.sp', 'Đồ ghép và đồ riêng của Midway', () => 'Khung "Midway of Madness" gồm Cổ vật và đồ chỉ có ở chế độ này. ' + (HOV.matches ? 'Rê chuột để xem nhanh, bấm để xem cách ghép.' : 'Bấm vào món để xem cách ghép.')],
    ['.shop>h2:last-of-type,.shop>h2:last-of-type+.bar', 'Tra ngược từ nguyên liệu', 'Chọn những mảnh đang cầm, trang cho biết ghép được món nào.']],
  augments: [
    ['.agf', 'Tìm nhanh', 'Gõ tên tướng, chiêu, quà hoặc tác dụng bạn cần.'],
    ['.agb', 'Chọn nhóm', 'Mỗi nút là một nguồn cường hóa: theo tướng, theo quà, chung, từ NPC, Eldritch, Tarot. "Bậc và giá" là bảng giá và cơ hội ra từng bậc.'],
    ['.agb+p', 'Đọc bốn số', 'Bốn số trong một dòng là bốn bậc: Thường, Lạ, Hiếm, Huyền thoại. Số 0 nghĩa là bậc đó chưa có tác dụng.'],
    ['.agb~.bar:has(select),.agb~.bar:has(select)+.col', 'Chọn tướng', 'Chọn tướng bạn chơi để xem cường hóa của từng chiêu.']],
  run: [
    ['h1~.bar', 'Màn và captain', '"16 màn" đi theo thứ tự một lượt chơi. "29 captain" là danh sách quái mạnh dẫn đầu mỗi đợt.', 1],
    ['.stg>.rgr', 'Các màn trong một chặng', 'Hình trong ô là captain hoặc boss có thể gặp. Dòng cuối là món đắt nhất shop bày sau màn đó. Bấm ô để xem chi tiết.', 1],
    ['.stg:nth-of-type(1)>.rnp', 'Ai có ở hậu trường', '"Cứu được" là người bị giam ở mục tiêu phụ. "Hậu trường" là người có thể gặp trong chặng này. Bấm tên để xem họ làm gì.'],
    ['.stg~h2,.stg~table', 'Kẻ địch Eldritch', 'Có captain mang thêm một hiệu ứng và mạnh hơn hẳn. Tra tên hiệu ứng ở bảng này để biết cách đối phó.'],
    ['.cpg', 'Danh sách captain', 'Xếp theo phe, có ghi màn hay gặp. Bấm một captain để xem chiêu và cách đánh.', 1]],
  bosses: [
    ['.w>.dpk', 'Chọn độ khó', 'Máu, giáp và kháng phép của mọi boss đổi theo độ khó bạn chọn.'],
    ['.w>.bcs', 'Thẻ boss', 'Màn 4 và màn 9, mỗi màn gặp một trong ba boss. Thẻ có chỉ số, chiêu và một câu mẹo. Bấm thẻ để xem cách đánh.', 1],
    ['.bct', 'So sánh các boss', 'Cột "Nên đánh" cho biết nên dùng sát thương vật lý hay phép với từng boss.'],
    ['.w>h2:has(+.bco),.bco', 'Quy tắc chung', 'Mới chơi thì đọc phần này trước, boss nào cũng áp dụng được.'],
    ['.bge', 'Hiệu ứng Eldritch', 'Từ Hề mặt nạ, boss người máy còn 50% máu thì nhận thêm một trong các hiệu ứng này.']],
  boss: [
    ['.bz .df', 'Chọn độ khó', 'Chỉ số boss và phần "Số cần nhớ" bên dưới đổi theo độ khó này.'],
    ['.bz2 .abs', 'Chiêu của boss', () => (HOV.matches ? 'Rê chuột lên chiêu để đọc nhanh, bấm' : 'Bấm vào chiêu') + ' để tới phần giải thích đầy đủ.', 1],
    ['.key:has(+.fgm),.fgm', 'Cách đánh', 'Sắp gặp boss mà chỉ kịp đọc một phần thì đọc phần này.'],
    ['.fgm+div', 'Số cần nhớ', 'Cần gây bao nhiêu sát thương, nên giữ bao nhiêu máu và những con số quan trọng khác, tính theo độ khó đang chọn.'],
    ['.hbn,.fgr', 'Đánh theo vai', 'Chọn "Tướng cận chiến" hoặc "Tướng tay dài" để xem từng giai đoạn làm gì, khi nào lùi và nên mang đồ gì.'],
    ['.w>h2:has(+p+.bhx),.w>h2:has(+p+.bhx)+p,.bhx', 'Tướng hợp với boss', 'Những tướng đánh boss này dễ hơn và lý do. Đây là gợi ý, không bắt buộc.'],
    ['.bz .bpc .bsw', 'Đổi boss', 'Bấm vào ảnh để chuyển sang boss khác mà không cần về danh sách.']],
  backstage: [
    ['.w>.npcs', 'Các nhân vật hậu trường', 'Tên màu vàng là người phải cứu mới gặp, màu xanh là người có sẵn hoặc tự ghé. Bấm vào tên để xem họ làm gì.'],
    ['.npcs+h2,.npcs+h2+table', 'Có sẵn hoặc tự ghé', '"Khi nào" là màn họ xuất hiện, "Làm gì" là thứ họ bán hoặc đổi cho bạn.'],
    ['.npcs~table~h2,.npcs~table~h2+table', 'Người bạn cứu được', 'Làm xong mục tiêu phụ thì người vừa cứu tới hậu trường, cho bạn chọn một trong các phần thưởng.']],
  mechanics: [
    ['.mkn', 'Đi tới phần cần đọc', 'Trang này dài. Bấm một mục để nhảy thẳng tới đó.'],
    ['.w>.dpk,.dpk+.mk4', 'Chọn độ khó', 'Máu quái, sát thương, giá mạng và vàng giữ lại đổi theo độ khó này, các phần bên dưới cũng vậy.'],
    ['#mk-shop,#mk-shop+.bar,.mkr', 'Giá làm mới shop', 'Chọn chặng để xem giá từng lần làm mới, và tổng đã tốn nếu làm mới liên tiếp.'],
    ['.mkg', 'Tính bánh răng', 'Chọn số sao, mục tiêu phụ và số bạn cùng nhóm để biết một lượt chơi được bao nhiêu bánh răng.'],
    ['#mk-tu,.mkd', 'Từ điển', 'Gặp từ lạ như Eldritch, Encore hay Cổ vật thì tra ở đây.']],
  patch: [
    ['.ptt', 'Ba loại cập nhật', '"Dota 2" là bản vá của game thường. "Tin cập nhật" tóm tắt các bài sửa lỗi. "Midway of Madness" là thay đổi riêng của chế độ này.'],
    ['.pth', 'Chọn bản vá', 'Chọn trong danh sách, hoặc bấm nút hai bên để tới bản trước và bản sau. "Bản gốc" mở trang của Valve.'],
    ['.pth+.bar', 'Lọc cho gọn', 'Gõ tên tướng, đồ hoặc chiêu. Bấm "Chỉ tướng và đồ có trong Midway" để bỏ những phần không liên quan tới chế độ này.'],
    ['.ptl', 'Đọc ký hiệu', 'Tam giác xanh là mạnh lên, tam giác đỏ là yếu đi, chấm vàng là chỉnh lại. Số in đậm là số sau khi đổi.'],
    ['.ptt+.bar:has(input)', 'Lọc tin', 'Gõ từ cần tìm, hoặc chọn xem riêng tin Midway, bản vá hay sửa lỗi.'],
    ['.nwl', 'Danh sách tin', 'Tin Midway nằm trên, tin Dota 2 nằm dưới, bài mới nhất ở trên cùng.', 1],
    ['.ptt+.bx:not(.pth)', 'Thay đổi của Midway', 'Bản mới nhất nằm trên cùng, các bản cũ hơn ở bên dưới.']]
};
const GB = document.createElement('button'); GB.id = 'gb'; GB.type = 'button'; GB.hidden = true; GB.innerHTML = '<i aria-hidden="true">?</i><span>Hướng dẫn</span>'; document.body.append(GB);
const GD = document.createElement('div'); GD.id = 'gd'; GD.hidden = true; GD.innerHTML = '<div class="gdh"></div><section class="gdc" role="dialog" aria-modal="true" aria-labelledby="gdt" aria-describedby="gdp"></section>'; document.body.append(GD);
let gd = null, gdT = 0;
const gkey = () => { const h = location.hash.slice(1) || 'home'; return GDS[h] ? h : h.match(/^(dota-hero|hero|boss|patch)-/)?.[1] || h }, gseen = () => LS.get('mom-gd') || [];
const gbSet = () => { const k = gkey(), on = hero && GDS[k], old = gseen().includes(k); GB.hidden = !on; GB.classList.toggle('sm', old); GB.setAttribute('aria-label', 'Hướng dẫn trang này'); GB.title = old ? 'Hướng dẫn trang này' : ''; upQ() };
// những chỗ của một bước đang thật sự hiện ra; có số 1 ở cuối thì chỉ lấy chỗ đầu tiên
const gels = x => { const L = [...document.querySelectorAll(x[0])].filter(e => e.offsetWidth && e.offsetHeight); return x[3] ? L.slice(0, 1) : L };
const grect = q => { const R = gels(q).map(e => e.getBoundingClientRect()); if (!R.length) return null; const t = Math.min(...R.map(r => r.top)), l = Math.min(...R.map(r => r.left)); return { t, l, b: Math.max(...R.map(r => r.bottom)), r: Math.max(...R.map(r => r.right)) } };
const ghead = () => document.body.classList.contains('cpt') ? 0 : ['.tabs', '.home .tk-m', '.hst'].reduce((n, q) => n + (document.querySelector(q)?.offsetHeight || 0), 0);
const gput = () => {
  gdT = 0; if (!gd) return; const c = GD.querySelector('.gdc'), h = GD.querySelector('.gdh'), q = gd.L[gd.n], r = grect(q); if (!r) return;
  const W = document.documentElement.clientWidth, H = innerHeight, sm = W < 700, ch = c.offsetHeight, p = 7, hd = gels(q)[0].closest('.tabs,.tks') ? 0 : gd.L[gd.n][0] === '.hst' ? 40 : ghead() + 4;
  let t = Math.max(r.t - p, hd), b = Math.min(r.b + p, H - 6); const l = Math.max(r.l - p, 5), R = Math.min(r.r + p, W - 5); let y;
  if (sm) { y = H - ch - 8; b = Math.min(b, y - 10) }
  else if (b + 12 + ch <= H - 8) y = b + 12; else if (t - 12 - ch >= 8) y = t - 12 - ch; else { y = H - ch - 8; b = Math.min(b, y - 12) }
  h.style.cssText = `left:${l}px;top:${t}px;width:${R - l}px;height:${Math.max(b - t, 0)}px`;
  c.style.top = y + 'px'; c.style.left = (sm ? 8 : Math.max(8, Math.min(l, W - c.offsetWidth - 14))) + 'px'
};
const gputQ = () => { if (gd) gdT ||= requestAnimationFrame(gput) };
const gstep = n => {
  gd.n = n; const q = gd.L[n], [, t, x] = q, N = gd.L.length, c = GD.querySelector('.gdc');
  c.innerHTML = `<div class="gdn"><span>${n + 1}/${N}</span><button data-g="x">Bỏ qua</button></div><h2 id="gdt">${esc(t)}</h2><p id="gdp">${esc(typeof x === 'function' ? x() : x)}</p><div class="gdb">${n ? '<button class="btn" data-g="b">Quay lại</button>' : ''}<button class="btn go" data-g="n">${n < N - 1 ? 'Tiếp' : 'Xong'}</button></div>`;
  if (n === N - 1) c.querySelector('[data-g=x]').hidden = true;
  if (gels(q)[0].closest('.tabs,.tks')) scrollTo({ top: 0, behavior: 'instant' });
  else { const r = grect(q), hd = ghead() + 18, free = innerHeight - hd - c.offsetHeight - 40; scrollTo({ top: scrollY + r.t - hd - Math.max(0, (free - (r.b - r.t)) / 3), behavior: 'instant' }) }
  GD.classList.add('mv'); clearTimeout(gd.T); gd.T = setTimeout(() => GD.classList.remove('mv'), 300); gput(); c.querySelector('[data-g=n]').focus({ preventScroll: true })
};
const gopen = () => {
  const k = gkey(), L = (GDS[k === 'advisor' && CPT ? 'advisor_cp' : k] || []).filter(x => gels(x).length); if (!L.length) return;
  tipOff(0); document.querySelectorAll('.ng.op').forEach(x => x.classList.remove('op')); gd = { L, n: 0, y: scrollY, k }; GD.hidden = false; const S0 = gseen(); if (!S0.includes(k)) LS.set('mom-gd', [...S0, k]); gstep(0)
};
const gclose = back => { if (!gd) return; const y = gd.y; clearTimeout(gd.T); gd = null; GD.hidden = true; GD.classList.remove('mv'); if (back) scrollTo({ top: y, behavior: 'instant' }); gbSet(); if (back) GB.focus({ preventScroll: true }) };
GB.addEventListener('click', gopen);
GD.addEventListener('click', e => { const a = e.target.closest('[data-g]')?.dataset.g; if (!a || !gd) return; if (a === 'x' || a === 'n' && gd.n === gd.L.length - 1) gclose(1); else gstep(gd.n + (a === 'n' ? 1 : -1)) });
addEventListener('keydown', e => {
  if (!gd) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return gclose(1) }
  if (e.key === 'ArrowRight' && gd.n < gd.L.length - 1) { e.preventDefault(); gstep(gd.n + 1) } else if (e.key === 'ArrowLeft' && gd.n) { e.preventDefault(); gstep(gd.n - 1) }
  else if (e.key === 'Tab') { const B = [...GD.querySelectorAll('.gdc button:not([hidden])')], i = B.indexOf(document.activeElement); e.preventDefault(); B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus({ preventScroll: true }) }
}, true);
addEventListener('scroll', gputQ, { passive: true }); addEventListener('resize', gputQ); new ResizeObserver(gputQ).observe(document.body);
addEventListener('hashchange', () => { gclose(0); gbSet() });
}
