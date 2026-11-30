const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEY = 'ompreng_mbg_data_v2';
const USER = 'ompreng_mbg_user';
const majors = ['RPL','DKV','Kuliner','Busana','Permesinan','Otomotif','Kelistrikan'];
const initial = { total: 300, transactions: [] };

let data = loadData();
let currentUser = null;

function loadData(){
  try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(initial); }
  catch { return structuredClone(initial); }
}
function save(){ localStorage.setItem(KEY, JSON.stringify(data)); renderAll(); }
function escapeHTML(v=''){ return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function today(){
  let d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function dateText(v){
  if(!v) return '—';
  return new Date(v+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
}
function toast(msg){
  let t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}
function stock(){
  return data.total - data.transactions.filter(t => t.status === 'Dipinjam').reduce((n,t) => n + t.qty, 0);
}

/* ============ LOGIN ============ */
function login(user, role){
  currentUser = { user, role };
  sessionStorage.setItem(USER, JSON.stringify(currentUser));
  $('#login-screen').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#user-name').textContent = user;
  $('#user-role').textContent = role === 'admin' ? 'Petugas / Admin' : 'Pengguna';
  $('#avatar').textContent = user.charAt(0).toUpperCase();
  $('#welcome-title').textContent = `Selamat datang, ${user}!`;
  $$('.admin-only').forEach(el => el.classList.toggle('hidden', role !== 'admin'));
  go('dashboard');
  renderAll();
}

/* ============ LOGOUT ============ */
function logout(){
  if(!confirm('Yakin ingin keluar dari akun?')) return;
  sessionStorage.removeItem(USER);
  currentUser = null;
  $('#app').classList.add('hidden');
  $('#login-screen').classList.remove('hidden');
  $('#login-form').reset();
  $('#login-error').textContent = '';
  window.scrollTo(0, 0);
  toast('Anda telah keluar dari akun.');
}

/* ============ LISTENER ============ */
$('#login-form').addEventListener('submit', e => {
  e.preventDefault();
  let u = $('#login-user').value.trim();
  let p = $('#login-pass').value;
  $('#login-error').textContent = '';
  if(u === 'admin' && p === 'admin123') login('Petugas MBG', 'admin');
  else if(u === 'siswa' && p === 'siswa123') login('Pengguna MBG', 'user');
  else $('#login-error').textContent = 'Username atau password belum sesuai. Coba akun demo di bawah.';
});

document.getElementById('logout-btn').addEventListener('click', logout);

/* ============ NAVIGATION ============ */
function go(page){
  if(['peminjaman','pengembalian','riwayat'].includes(page) && currentUser?.role !== 'admin'){
    toast('Menu ini hanya dapat diakses petugas.');
    return;
  }
  $$('.page').forEach(p => p.classList.remove('active'));
  $('#page-' + page).classList.add('active');
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  let names = { dashboard:'Dashboard', jadwal:'Jadwal Pengambilan', peminjaman:'Peminjaman', pengembalian:'Pengembalian', riwayat:'Riwayat Transaksi', about:'Tentang Aplikasi' };
  $('#page-title').textContent = names[page];
  $('#sidebar').classList.remove('open');
  window.scrollTo(0, 0);
}
$$('.nav-item').forEach(b => b.addEventListener('click', () => go(b.dataset.page)));
$$('[data-goto]').forEach(b => b.addEventListener('click', () => go(b.dataset.goto)));
$('#menu-toggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

/* ============ RENDER ============ */
function statusBadge(s){
  return `<span class="status ${s === 'Dipinjam' ? 'borrowed' : 'returned'}">${s}</span>`;
}

function renderDashboard(){
  let active = data.transactions.filter(t => t.status === 'Dipinjam');
  $('#stat-total').textContent = data.total;
  $('#stat-borrowed').textContent = active.reduce((n,t) => n + t.qty, 0);
  $('#stat-available').textContent = stock();
  $('#stat-transactions').textContent = data.transactions.length;
  $('#form-stock').textContent = stock() + ' ompreng';
  $('#today-label').textContent = new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  let list = currentUser?.role === 'admin' ? active : active.slice(0,5);
  $('#active-table').innerHTML = list.length
    ? list.map(t => `<tr><td><b>${escapeHTML(t.name)}</b></td><td>${t.cls} ${escapeHTML(t.major)}</td><td>${t.qty}</td><td>${dateText(t.borrowDate)}</td><td>${statusBadge(t.status)}</td></tr>`).join('')
    : `<tr><td colspan="5" class="empty">Belum ada peminjaman aktif.</td></tr>`;
}

function renderSchedule(){
  let q = $('#schedule-search').value.toLowerCase();
  let cl = $('#class-filter').value;
  let rows = [];
  ['X','XI','XII'].forEach(c => majors.forEach(m => rows.push({
    cls: c, major: m,
    status: c === 'X' ? 'Selesai' : c === 'XI' ? 'Proses' : 'Menunggu'
  })));
  rows = rows.filter(r => (!cl || r.cls === cl) && (`${r.cls} ${r.major}`.toLowerCase().includes(q)));
  $('#schedule-table').innerHTML = rows.map(r => `
    <tr>
      <td>09.00 WIB</td>
      <td><b>${r.cls}</b></td>
      <td>${r.major}</td>
      <td>Depan Sarpras Lantai 1</td>
      <td>${r.status === 'Selesai' ? '<span class="status returned">Selesai</span>' : r.status === 'Proses' ? '<span class="status borrowed">Proses</span>' : '<span class="status">Menunggu</span>'}</td>
    </tr>`).join('') || '<tr><td colspan="5" class="empty">Data tidak ditemukan.</td></tr>';
}

function renderReturns(){
  let rows = data.transactions.filter(t => t.status === 'Dipinjam');
  $('#return-table').innerHTML = rows.length
    ? rows.map(t => `<tr><td><b>${escapeHTML(t.name)}</b></td><td>${t.cls} / ${escapeHTML(t.major)}</td><td>${t.qty}</td><td>${dateText(t.borrowDate)}</td><td><button class="action-btn" data-return="${t.id}">Proses kembali</button></td></tr>`).join('')
    : '<tr><td colspan="5" class="empty">Tidak ada ompreng yang menunggu pengembalian.</td></tr>';
}

function renderHistory(){
  let q = $('#history-search').value.toLowerCase();
  let s = $('#status-filter').value;
  let rows = data.transactions
    .filter(t => (!s || t.status === s) && (`${t.name} ${t.cls} ${t.major}`.toLowerCase().includes(q)))
    .slice().reverse();
  $('#history-table').innerHTML = rows.length
    ? rows.map(t => `<tr><td><b>${escapeHTML(t.name)}</b></td><td>${t.cls} / ${escapeHTML(t.major)}</td><td>${t.qty}</td><td>${dateText(t.borrowDate)}</td><td>${dateText(t.returnDate)}</td><td>${statusBadge(t.status)}</td></tr>`).join('')
    : '<tr><td colspan="6" class="empty">Belum ada transaksi yang sesuai.</td></tr>';
}

function renderAll(){
  renderDashboard();
  renderSchedule();
  renderReturns();
  renderHistory();
}

/* ============ FORM PEMINJAMAN ============ */
$('#borrow-date').value = today();

$('#borrow-form').addEventListener('submit', e => {
  e.preventDefault();
  let qty = Number($('#borrow-qty').value);
  if(qty < 1 || !Number.isInteger(qty)){
    toast('Jumlah ompreng harus berupa angka bulat minimal 1.');
    return;
  }
  if(qty > stock()){
    toast('Stok tidak mencukupi. Stok tersedia: ' + stock());
    return;
  }
  data.transactions.push({
    id: Date.now().toString(),
    name: $('#borrow-name').value.trim(),
    cls: $('#borrow-class').value,
    major: $('#borrow-major').value,
    qty,
    borrowDate: $('#borrow-date').value,
    note: $('#borrow-note').value.trim(),
    returnDate: '',
    status: 'Dipinjam'
  });
  save();
  e.target.reset();
  $('#borrow-date').value = today();
  toast('Peminjaman berhasil dicatat.');
  go('peminjaman');
});

/* ============ PENGEMBALIAN ============ */
$('#return-table').addEventListener('click', e => {
  let id = e.target.dataset.return;
  if(!id) return;
  let t = data.transactions.find(x => x.id === id);
  if(!t || t.status !== 'Dipinjam') return;
  if(confirm(`Catat pengembalian ${t.qty} ompreng dari ${t.name}?`)){
    t.status = 'Dikembalikan';
    t.returnDate = today();
    save();
    toast('Pengembalian berhasil dicatat. Stok telah diperbarui.');
  }
});

/* ============ FILTER & PRINT ============ */
$('#schedule-search').addEventListener('input', renderSchedule);
$('#class-filter').addEventListener('change', renderSchedule);
$('#history-search').addEventListener('input', renderHistory);
$('#status-filter').addEventListener('change', renderHistory);
$('#print-btn').addEventListener('click', () => window.print());

/* ============ SIDEBAR CLOSE ============ */
document.addEventListener('click', e => {
  if(e.target.matches('[data-return]')) return;
  if(!e.target.closest('#sidebar') && !e.target.closest('#menu-toggle')){
    $('#sidebar').classList.remove('open');
  }
});

/* ============ INIT ============ */
let saved = sessionStorage.getItem(USER);
if(saved){
  try {
    let u = JSON.parse(saved);
    login(u.user, u.role);
  } catch {
    sessionStorage.removeItem(USER);
    renderAll();
  }
} else {
  renderAll();
}
