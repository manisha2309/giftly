/* ══════════════════════════════════════════════════════════
   GIFTLY — script.js
   Shareable wishlist links work via URL hash: #wishlist/PHONE
   Data is encoded in the URL itself so it works on ANY device
   without needing a shared backend or database.
══════════════════════════════════════════════════════════ */

// ─── Storage helpers ───────────────────────────────────────
const STORE_KEY = 'giftly_users';

function getAllUsers() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch { return {}; }
}
function saveUsers(u) { localStorage.setItem(STORE_KEY, JSON.stringify(u)); }
function userId(phone) { return 'u_' + phone.replace(/\D/g, ''); }
function getCurrentUserId() { return sessionStorage.getItem('giftly_uid') || null; }
function setCurrentUserId(id) { sessionStorage.setItem('giftly_uid', id); }
function getCurrentUser() {
  const id = getCurrentUserId();
  return id ? (getAllUsers()[id] || null) : null;
}

// ─── Encode wishlist data into URL-safe base64 ─────────────
// This is the KEY to making shared links work cross-device.
// Instead of relying on the other person's localStorage,
// we encode the entire wishlist data into the share URL itself.
function encodeUserToURL(user) {
  try {
    const payload = {
      name: user.name,
      phone: user.phone,
      city: user.city || '',
      bday: user.bday || '',
      wishlist: user.wishlist || []
    };
    return btoa(encodeURIComponent(JSON.stringify(payload)));
  } catch { return null; }
}

function decodeUserFromURL(encoded) {
  try { return JSON.parse(decodeURIComponent(atob(encoded))); }
  catch { return null; }
}

function getShareURL(user) {
  const encoded = encodeUserToURL(user);
  if (!encoded) return window.location.href;
  const base = window.location.origin + window.location.pathname;
  return base + '#view/' + encoded;
}

// ─── Page routing ──────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) { page.classList.add('active'); window.scrollTo(0, 0); }
}

function goBackHome() {
  history.replaceState(null, '', window.location.pathname);
  showPage('home');
}

// ─── Section routing (dashboard) ──────────────────────────
function switchSection(el, sectionId) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (el) el.classList.add('active');
  document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
  const s = document.getElementById(sectionId);
  if (s) s.classList.add('active');
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');
  const ov = document.getElementById('sidebar-overlay');
  if (ov) ov.classList.remove('visible');
}

function switchSectionByName(sectionId) {
  const navItem = document.querySelector(`.nav-item[onclick*="${sectionId}"]`);
  switchSection(navItem, sectionId);
}

// ─── Mobile sidebar ────────────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('visible');
}

// ─── Toast ─────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── Signup Modal ──────────────────────────────────────────
function openSignupModal() {
  document.getElementById('signup-modal').classList.remove('hidden');
}
function closeSignupModal() {
  document.getElementById('signup-modal').classList.add('hidden');
  // Clear fields
  ['signup-name','signup-phone','signup-city','signup-bday'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('sname-error').classList.add('hidden');
  document.getElementById('sphone-error').classList.add('hidden');
}

// Close modal on overlay click
document.getElementById('signup-modal').addEventListener('click', function(e) {
  if (e.target === this) closeSignupModal();
});

// function submitSignup() {
//   const name  = document.getElementById('signup-name').value.trim();
//   const phone = document.getElementById('signup-phone').value.replace(/\D/g,'').trim();
//   const city  = document.getElementById('signup-city').value.trim();
//   const bday  = document.getElementById('signup-bday').value.trim();

//   let ok = true;
//   const nameErr  = document.getElementById('sname-error');
//   const phoneErr = document.getElementById('sphone-error');
//   const nameIn   = document.getElementById('signup-name');
//   const phoneIn  = document.getElementById('signup-phone');

//   if (!name) {
//     nameErr.classList.remove('hidden'); nameIn.classList.add('error'); ok = false;
//   } else {
//     nameErr.classList.add('hidden'); nameIn.classList.remove('error');
//   }
//   if (phone.length !== 10) {
//     phoneErr.classList.remove('hidden'); phoneIn.classList.add('error'); ok = false;
//   } else {
//     phoneErr.classList.add('hidden'); phoneIn.classList.remove('error');
//   }
//   if (!ok) return;

//   const uid = userId(phone);
//   const users = getAllUsers();

//   // Preserve existing wishlist if user already registered
//   if (!users[uid]) {
//     users[uid] = { name, phone, city, bday, wishlist: [] };
//   } else {
//     users[uid].name = name;
//     users[uid].city = city;
//     users[uid].bday = bday;
//   }
//   saveUsers(users);
//   setCurrentUserId(uid);

//   closeSignupModal();
//   loadDashboard();
//   showPage('dashboard');
//   switchSectionByName('section-wishlist');
//   showToast('Wishlist created! 🎁');
// }
function submitSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const phone = document.getElementById('signup-phone').value.replace(/\D/g,'').trim();
  const city  = document.getElementById('signup-city').value.trim();
  const bday  = document.getElementById('signup-bday').value;

  let ok = true;

  const nameErr  = document.getElementById('sname-error');
  const phoneErr = document.getElementById('sphone-error');
  const bdayErr  = document.getElementById('sbday-error');

  const nameIn  = document.getElementById('signup-name');
  const phoneIn = document.getElementById('signup-phone');
  const bdayIn  = document.getElementById('signup-bday');

  // ✅ Name Validation
  if (!name) {
    nameErr.classList.remove('hidden');
    nameIn.classList.add('error');
    ok = false;
  } else {
    nameErr.classList.add('hidden');
    nameIn.classList.remove('error');
  }

  // ✅ Phone Validation
  if (phone.length !== 10) {
    phoneErr.classList.remove('hidden');
    phoneIn.classList.add('error');
    ok = false;
  } else {
    phoneErr.classList.add('hidden');
    phoneIn.classList.remove('error');
  }

  // ✅ Birthday Validation (REQUIRED)
  if (!bday) {
    bdayErr.textContent = "Birthday is required";
    bdayErr.classList.remove('hidden');
    bdayIn.classList.add('error');
    ok = false;
  } else {
    const dob = new Date(bday);
    const today = new Date();

    if (dob > today) {
      bdayErr.textContent = "Birthday cannot be in the future";
      bdayErr.classList.remove('hidden');
      bdayIn.classList.add('error');
      ok = false;
    } else {
      bdayErr.classList.add('hidden');
      bdayIn.classList.remove('error');
    }
  }

  if (!ok) return;

  const uid = userId(phone);
  const users = getAllUsers();

  if (!users[uid]) {
    users[uid] = { name, phone, city, bday, wishlist: [] };
  } else {
    users[uid].name = name;
    users[uid].city = city;
    users[uid].bday = bday;
  }

  saveUsers(users);
  setCurrentUserId(uid);

  closeSignupModal();
  loadDashboard();
  showPage('dashboard');
  switchSectionByName('section-wishlist');
  showToast('Wishlist created! 🎁');
}
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("signup-bday").max =
    new Date().toISOString().split("T")[0];
});

function loadDashboard() {
  const user = getCurrentUser();
  if (!user) return;

  // Profile section
  document.getElementById('profile-av-letter').textContent =
    user.name.charAt(0).toUpperCase();

  document.getElementById('profile-display-name').textContent =
    user.name;

  document.getElementById('profile-display-phone').textContent =
    '+91 ' + user.phone;

  document.getElementById('profile-city-stat').textContent =
    user.city || '—';

  // ✅ ADD THIS BIRTHDAY DISPLAY PART
  const bdayDisplay = document.getElementById('profile-display-bday');

  if (bdayDisplay) {
    if (user.bday) {
      const dateObj = new Date(user.bday);

      const formatted = dateObj.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });

      bdayDisplay.textContent = "🎂 " + formatted;
    } else {
      bdayDisplay.textContent = "🎂 —";
    }
  }

  // Share URL
  const shareURL = getShareURL(user);
  const el = document.getElementById('share-url-display');
  if (el)
    el.textContent =
      shareURL.length > 60
        ? shareURL.slice(0, 57) + '…'
        : shareURL;

  renderWishlist();
}

// ─── Render wishlist grid (dashboard) ─────────────────────
function renderWishlist() {
  const user = getCurrentUser();
  if (!user) return;

  const items = user.wishlist || [];
  const grid = document.getElementById('wishlist-grid');
  const empty = document.getElementById('empty-state');

  grid.innerHTML = '';

  if (items.length === 0) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    items.forEach((item, i) => {
      grid.appendChild(buildCard(item, i, true));
    });
  }

  // Stats
  document.getElementById('stat-total').textContent = items.length;
  document.getElementById('stat-high').textContent  = items.filter(x => x.priority === 'High').length;
  document.getElementById('stat-items').textContent = items.length;
}

// ─── Build a wishlist card ─────────────────────────────────
function buildCard(item, index, isOwner) {
  const card = document.createElement('div');
  card.className = 'wish-card';
  card.style.setProperty('--anim-delay', (index * 0.06) + 's');

  const imgHTML = item.image
    ? `<img src="${escHtml(item.image)}" alt="${escHtml(item.name)}" onerror="this.parentElement.innerHTML='<div class=\\'fallback\\'>🎁</div>'" />`
    : `<div class="fallback">🎁</div>`;

  const notesHTML = item.notes
    ? `<p class="wish-card-notes">${escHtml(item.notes)}</p>`
    : '';

  const deleteBtn = isOwner
    ? `<button class="wish-card-del" onclick="deleteItem('${item.id}')" title="Remove item">✕</button>`
    : '';

  card.innerHTML = `
    ${deleteBtn}
    <div class="wish-card-img">${imgHTML}</div>
    <div class="wish-card-body">
      <p class="wish-card-name">${escHtml(item.name)}</p>
      ${notesHTML}
      <span class="priority-badge ${item.priority}">${item.priority} Priority</span>
    </div>
  `;
  return card;
}

// ─── Delete item ───────────────────────────────────────────
function deleteItem(itemId) {
  const uid = getCurrentUserId();
  const users = getAllUsers();
  if (!uid || !users[uid]) return;

  users[uid].wishlist = users[uid].wishlist.filter(x => x.id !== itemId);
  saveUsers(users);

  // Also update share URL
  const shareURL = getShareURL(users[uid]);
  const el = document.getElementById('share-url-display');
  if (el) el.textContent = shareURL.length > 60 ? shareURL.slice(0, 57) + '…' : shareURL;

  renderWishlist();
  showToast('Item removed');
}

// ─── Add item form ─────────────────────────────────────────
function addItem() {
  const name  = document.getElementById('gift-name').value.trim();
  const image = document.getElementById('gift-image').value.trim();
  const notes = document.getElementById('gift-notes').value.trim();
  const priority = document.querySelector('input[name="priority"]:checked')?.value || 'High';

  const nameErr = document.getElementById('name-error');
  const nameIn  = document.getElementById('gift-name');

  if (!name) {
    nameErr.classList.remove('hidden'); nameIn.classList.add('error'); return;
  }
  nameErr.classList.add('hidden'); nameIn.classList.remove('error');

  const uid = getCurrentUserId();
  const users = getAllUsers();
  if (!uid || !users[uid]) return;

  const item = { id: 'i_' + Date.now(), name, image, notes, priority };
  users[uid].wishlist.push(item);
  saveUsers(users);

  // Update share URL with new data
  const shareURL = getShareURL(users[uid]);
  const el = document.getElementById('share-url-display');
  if (el) el.textContent = shareURL.length > 60 ? shareURL.slice(0, 57) + '…' : shareURL;

  // Reset form
  document.getElementById('gift-name').value = '';
  document.getElementById('gift-image').value = '';
  document.getElementById('gift-notes').value = '';
  document.querySelector('input[name="priority"][value="High"]').checked = true;
  document.getElementById('preview-name').textContent = 'Gift name appears here';
  document.getElementById('preview-badge').className = 'priority-badge High';
  document.getElementById('preview-badge').textContent = 'High Priority';
  resetPreviewImg();

  renderWishlist();
  switchSectionByName('section-wishlist');
  showToast('Item added to wishlist! 🎁');
}

function cancelAdd() { switchSectionByName('section-wishlist'); }

// ─── Live preview ──────────────────────────────────────────
function updatePreview() {
  const val = document.getElementById('gift-name').value.trim();
  document.getElementById('preview-name').textContent = val || 'Gift name appears here';
}

function updatePreviewImg() {
  const url = document.getElementById('gift-image').value.trim();
  const box = document.getElementById('preview-img-box');
  if (!url) { resetPreviewImg(); return; }

  // Remove existing img if any
  const existing = box.querySelector('img');
  if (existing) existing.remove();

  const img = document.createElement('img');
  img.src = url;
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:0';
  img.onerror = resetPreviewImg;
  box.appendChild(img);
}

function resetPreviewImg() {
  const box = document.getElementById('preview-img-box');
  box.querySelectorAll('img').forEach(i => i.remove());
}

function updatePreviewBadge(val) {
  const badge = document.getElementById('preview-badge');
  badge.className = 'priority-badge ' + val;
  badge.textContent = val + ' Priority';
}

// ─── Find wishlist (homepage) ──────────────────────────────
function findWishlist() {
  const phone = document.getElementById('find-phone').value.replace(/\D/g,'').trim();
  const resultEl = document.getElementById('find-result');

  if (phone.length !== 10) {
    resultEl.innerHTML = `<div class="not-found-card"><div class="nf-icon">⚠️</div><p>Please enter a valid <strong>10-digit mobile number</strong>.</p></div>`;
    return;
  }

  const uid  = userId(phone);
  const users = getAllUsers();
  const user  = users[uid];

  if (!user) {
    resultEl.innerHTML = `
      <div class="not-found-card">
        <div class="nf-icon">🔍</div>
        <p>No wishlist found for <strong>+91 ${phone}</strong>.<br/>Ask them to create one on Giftly!</p>
        <div class="demo-nums">
          <span class="demo-num" onclick="tryDemo()">Try a demo</span>
        </div>
      </div>`;
    return;
  }

  resultEl.innerHTML = '';
  openPublicWishlist(user);
}

function tryDemo() {
  // Pre-fill a demo user for testing
  const demoPhone = '9999999999';
  const uid = userId(demoPhone);
  const users = getAllUsers();
  if (!users[uid]) {
    users[uid] = {
      name: 'Arjun Patel',
      phone: demoPhone,
      city: 'Delhi',
      bday: 'July 22',
      wishlist: [
        { id: 'demo1', name: 'Mechanical Keyboard', image: '', notes: 'Cherry MX Red switches', priority: 'High' },
        { id: 'demo2', name: 'Coffee Brewing Kit', image: '', notes: 'AeroPress preferred', priority: 'Medium' },
        { id: 'demo3', name: 'Running Shoes', image: '', notes: 'Size 9, Nike preferred', priority: 'High' }
      ]
    };
    saveUsers(users);
  }
  document.getElementById('find-phone').value = demoPhone;
  openPublicWishlist(users[uid]);
}

// ─── Open public wishlist (cross-device safe) ──────────────
function openPublicWishlist(user) {
  if (!user) return;

  document.getElementById('found-initial').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('found-name').textContent = user.name + "'s Wishlist";

  const meta = [user.city ? '📍 ' + user.city : '', user.bday ? '🎂 ' + user.bday : ''].filter(Boolean).join('  ·  ');
  document.getElementById('found-meta').textContent = meta;

  const grid  = document.getElementById('found-grid');
  const empty = document.getElementById('found-empty');
  grid.innerHTML = '';

  const items = user.wishlist || [];
  if (items.length === 0) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    items.forEach((item, i) => grid.appendChild(buildCard(item, i, false)));
  }

  showPage('found');
}

// ─── Copy share link ───────────────────────────────────────
function copyLink() {
  const uid   = getCurrentUserId();
  const users = getAllUsers();
  if (!uid || !users[uid]) { showToast('No user found'); return; }

  const url = getShareURL(users[uid]);

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast('Link copied! Share it with friends 🔗'));
  } else {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Link copied! Share it with friends 🔗'); }
    catch { showToast('Please copy the URL manually'); }
    document.body.removeChild(ta);
  }
}

// ─── Occasions ─────────────────────────────────────────────
function addOccasion() {
  const name = prompt('Occasion name (e.g. Best Friend\'s Birthday):');
  if (!name || !name.trim()) return;
  const date = prompt('Date (e.g. July 15):') || '—';
  const icons = ['🎂','🎉','🎊','❤️','🌟','🪔','🎈','🥳','🎁','🌸'];
  const icon  = icons[Math.floor(Math.random() * icons.length)];
  const bgColors = ['#FFF0F0','#FFF5EA','#FFFEF0','#F0F8FF','#F5F0FF'];
  const bg = bgColors[Math.floor(Math.random() * bgColors.length)];

  const list = document.getElementById('occasions-list');
  const delay = (list.children.length * 0.07) + 's';

  const card = document.createElement('div');
  card.className = 'occasion-card';
  card.style.setProperty('--d', delay);
  card.innerHTML = `
    <div class="occ-top">
      <div class="occ-icon" style="background:${bg}">${icon}</div>
      <span class="occ-tag upcoming">Upcoming</span>
    </div>
    <h3 class="occ-name">${escHtml(name.trim())}</h3>
    <p class="occ-date">${escHtml(date.trim())}</p>
    <div class="occ-foot"><span>0 items</span><span class="occ-arr">→</span></div>
  `;
  list.appendChild(card);
  showToast('Occasion added!');
}

// ─── Escape HTML ───────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

// ─── URL Hash routing (shareable links) ───────────────────
// The share link looks like: yoursite.com/index.html#view/BASE64DATA
// The BASE64DATA contains the entire wishlist, so it works on
// ANY device even if the recipient has never visited the site.
function handleHashRoute() {
  const hash = window.location.hash;

  if (hash.startsWith('#view/')) {
    const encoded = hash.slice(6);
    const user = decodeUserFromURL(encoded);
    if (user) {
      openPublicWishlist(user);
      return true;
    }
  }
  return false;
}

// ─── Init ──────────────────────────────────────────────────
(function init() {
  // First: check if this is a shared wishlist URL
  updateHomeButton();
  if (handleHashRoute()) return;

  // Second: restore session if user was logged in
  const uid = getCurrentUserId();
  const users = getAllUsers();
  if (uid && users[uid]) {
    loadDashboard();
    showPage('dashboard');
    switchSectionByName('section-wishlist');
    return;
  }

  // Default: show homepage
  showPage('home');
})();

// Handle hash changes (e.g. browser back/forward)
window.addEventListener('hashchange', function() {
  handleHashRoute();
});

function updateHomeButton() {
  const btn = document.getElementById("home-action-btn");
  const uid = getCurrentUserId();
  const users = getAllUsers();

  if (!btn) return;

  if (uid && users[uid]) {
    btn.textContent = "My Wishlist";
    btn.onclick = function () {
      loadDashboard();
      showPage("dashboard");
      switchSectionByName("section-wishlist");
    };
  } else {
    btn.textContent = "Get Started";
    btn.onclick = openSignupModal;
  }
}
updateHomeButton();