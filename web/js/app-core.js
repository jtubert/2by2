/* ============================================
   2by2 Web App - Core (Navigation, Auth, Utils)
   ============================================ */

const App = {
  currentPage: 'popular',
  pageHistory: [],
  feedModes: {
    popular: { view: 'grid', mode: 'double' },
    public: { view: 'grid', mode: 'double' },
    friends: { view: 'grid', mode: 'double' },
    profile: { view: 'grid', mode: 'double' },
  },
};

// --- Toast ---
function showToast(message, duration) {
  duration = duration || 2000;
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function() {
    toast.classList.add('hidden');
  }, duration);
}

// --- Navigation ---
function showPage(pageId, addToHistory) {
  if (addToHistory === undefined) addToHistory = true;

  // Hide all pages
  document.querySelectorAll('.page').forEach(function(p) {
    p.classList.remove('active');
  });

  // Show target page
  var page = document.getElementById('page-' + pageId);
  if (page) {
    page.classList.add('active');
  }

  // Track history for back button
  if (addToHistory && App.currentPage !== pageId) {
    App.pageHistory.push(App.currentPage);
  }
  App.currentPage = pageId;

  // Update tab bar active state
  var mainTabs = ['popular', 'public', 'friends', 'profile'];
  document.querySelectorAll('.tab-btn[data-tab]').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.tab === pageId);
  });

  // Show/hide back button
  var backBtn = document.getElementById('btn-back');
  var isSubPage = ['pdp', 'user-profile', 'edit-profile'].indexOf(pageId) >= 0;
  backBtn.classList.toggle('hidden', !isSubPage && App.pageHistory.length === 0);

  // Update nav title
  updateNavTitle(pageId);

  // Show/hide tab bar for sub-pages
  var tabBar = document.querySelector('.tab-bar');
  if (pageId === 'pdp') {
    tabBar.style.display = 'none';
  } else {
    tabBar.style.display = '';
  }
}

function goBack() {
  if (App.pageHistory.length > 0) {
    var prev = App.pageHistory.pop();
    showPage(prev, false);
  }
}

function updateNavTitle(pageId) {
  var title = document.getElementById('nav-title');
  var titles = {
    popular: '2by2',
    public: 'Public',
    friends: 'Friends',
    profile: 'Profile',
    notifications: 'Notifications',
    pdp: 'Details',
    'user-profile': '',
    'edit-profile': 'Edit Profile',
  };
  title.textContent = titles[pageId] || '2by2';
}

// --- Auth ---
function handleLogin(provider) {
  var user = MockData.login(provider);
  if (user) {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    initMainApp();
  }
}

function handleLogout() {
  MockData.logout();
  document.getElementById('main-screen').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  App.pageHistory = [];
  App.currentPage = 'popular';
}

// --- Init Login Listeners ---
function initLoginListeners() {
  document.getElementById('btn-facebook-login').addEventListener('click', function() {
    handleLogin('facebook');
  });
  document.getElementById('btn-twitter-login').addEventListener('click', function() {
    handleLogin('twitter');
  });
}

// --- Init Nav Listeners ---
function initNavListeners() {
  // Back button
  document.getElementById('btn-back').addEventListener('click', goBack);

  // Tab bar
  document.querySelectorAll('.tab-btn[data-tab]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var tab = this.dataset.tab;
      App.pageHistory = [];
      showPage(tab);

      // Load content for the tab
      if (tab === 'popular') loadFeed('popular');
      else if (tab === 'public') loadFeed('public');
      else if (tab === 'friends') loadFeed('friends');
      else if (tab === 'profile') loadProfilePage();
      else if (tab === 'notifications') loadNotifications();
    });
  });

  // Camera button
  document.getElementById('btn-camera').addEventListener('click', function() {
    openCamera();
  });

  // Notification badge
  document.getElementById('btn-notification-badge').addEventListener('click', function() {
    App.pageHistory = [App.currentPage];
    showPage('notifications');
    loadNotifications();
  });

  // Toggle buttons (view: grid/feed, mode: single/double)
  document.querySelectorAll('.toggle-btn[data-view]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var feed = this.dataset.feed;
      var view = this.dataset.view;
      // Toggle active in group
      this.parentElement.querySelectorAll('.toggle-btn').forEach(function(b) {
        b.classList.remove('active');
      });
      this.classList.add('active');
      App.feedModes[feed].view = view;
      loadFeed(feed);
    });
  });

  document.querySelectorAll('.toggle-btn[data-mode]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var feed = this.dataset.feed;
      var mode = this.dataset.mode;
      this.parentElement.querySelectorAll('.toggle-btn').forEach(function(b) {
        b.classList.remove('active');
      });
      this.classList.add('active');
      App.feedModes[feed].mode = mode;
      loadFeed(feed);
    });
  });
}

// --- Main App Init ---
function initMainApp() {
  loadFeed('popular');
  updateNotificationBadge();
}
