/* ============================================
   2by2 Web App - Profile & Notifications
   ============================================ */

// --- Load Profile Page (current user) ---
function loadProfilePage() {
  var user = MockData.getCurrentUser();
  if (!user) return;

  document.getElementById('profile-avatar').src = user.avatarUrl;
  document.getElementById('profile-username').textContent = user.username;
  document.getElementById('profile-bio').textContent = user.bio || '';
  document.getElementById('stat-photos').textContent = MockData.getUserPhotos(user.objectId).length;
  document.getElementById('stat-followers').textContent = MockData.getFollowers(user.objectId);
  document.getElementById('stat-following').textContent = MockData.getFollowing(user.objectId);

  loadFeed('profile');
}

// --- Open User Profile (other user) ---
function openUserProfile(userId) {
  var currentUser = MockData.getCurrentUser();

  // If it's the current user, go to profile tab
  if (currentUser && userId === currentUser.objectId) {
    App.pageHistory = [];
    showPage('profile');
    loadProfilePage();
    return;
  }

  var user = MockData.getUserById(userId);
  if (!user) {
    showToast('User not found');
    return;
  }

  App.pageHistory.push(App.currentPage);
  showPage('user-profile', false);

  // Update nav title
  document.getElementById('nav-title').textContent = user.fullName.toUpperCase();

  // Fill profile
  document.getElementById('user-profile-avatar').src = user.avatarUrl;
  document.getElementById('user-profile-username').textContent = user.username;
  document.getElementById('user-profile-bio').textContent = user.bio || '';
  document.getElementById('user-stat-photos').textContent = MockData.getUserPhotos(userId).length;
  document.getElementById('user-stat-followers').textContent = MockData.getFollowers(userId);
  document.getElementById('user-stat-following').textContent = MockData.getFollowing(userId);

  // Follow button
  var followBtn = document.getElementById('btn-follow-user');
  updateFollowButton(followBtn, userId);

  // Load photos
  loadUserFeed(userId);
}

// --- Update Follow Button ---
function updateFollowButton(btn, userId) {
  var isFollowing = MockData.isFollowing(userId);
  btn.textContent = isFollowing ? 'Following' : 'Follow';
  btn.className = 'btn-action ' + (isFollowing ? 'btn-gray' : 'btn-green');
  btn.dataset.userid = userId;
}

// --- Open Edit Profile ---
function openEditProfile() {
  var user = MockData.getCurrentUser();
  if (!user) return;

  App.pageHistory.push(App.currentPage);
  showPage('edit-profile', false);

  document.getElementById('edit-profile-avatar').src = user.avatarUrl;
  document.getElementById('edit-name').value = user.fullName;
  document.getElementById('edit-email').value = user.email;
  document.getElementById('edit-username').value = user.username;
  document.getElementById('edit-bio').value = user.bio || '';
  document.getElementById('bio-char-count').textContent = (user.bio || '').length;
}

// --- Save Profile ---
function saveProfile() {
  var username = document.getElementById('edit-username').value.trim();
  var bio = document.getElementById('edit-bio').value.trim();

  if (!username) {
    showToast('Username cannot be empty');
    return;
  }

  MockData.updateProfile({ username: username, bio: bio });
  showToast('Profile saved successfully!');
  goBack();
  loadProfilePage();
}

// --- Load Notifications ---
function loadNotifications() {
  var notifications = MockData.getNotifications();
  var container = document.getElementById('notifications-list');
  container.innerHTML = '';

  if (notifications.length === 0) {
    container.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-state-icon">&#128276;</div>' +
        '<div class="empty-state-title">No notifications</div>' +
        '<div class="empty-state-text">You\'re all caught up!</div>' +
      '</div>';
    return;
  }

  notifications.forEach(function(notif) {
    var div = document.createElement('div');
    div.className = 'notification-item';

    var thumbHtml = '';
    if (notif.photoThumb) {
      thumbHtml = '<img class="notification-thumb" src="' + escapeHtml(notif.photoThumb) + '" alt="" loading="lazy">';
    }

    div.innerHTML =
      '<img class="avatar-small" src="' + escapeHtml(notif.byUserAvatar) + '" alt="">' +
      '<div class="notification-content">' +
        '<div class="notification-text">' + notif.content + '</div>' +
        '<div class="notification-time">' + MockData.timeAgo(notif.createdAt) + '</div>' +
      '</div>' +
      thumbHtml;

    div.addEventListener('click', function() {
      if (notif.photoID && notif.photoID !== '0') {
        openPDP(notif.photoID);
      } else {
        openUserProfile(notif.byUserID);
      }
    });

    container.appendChild(div);
  });
}

// --- Update Notification Badge ---
function updateNotificationBadge() {
  var notifications = MockData.getNotifications();
  var badge = document.getElementById('btn-notification-badge');
  var count = notifications.length;
  if (count > 0) {
    badge.classList.remove('hidden');
    badge.querySelector('.notification-count').textContent = count > 9 ? '9+' : count;
  } else {
    badge.classList.add('hidden');
  }
}

// --- Init Profile Listeners ---
function initProfileListeners() {
  // Edit profile
  document.getElementById('btn-edit-profile').addEventListener('click', function() {
    openEditProfile();
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', function() {
    if (confirm('Are you sure you want to log out?')) {
      handleLogout();
    }
  });

  // Save profile
  document.getElementById('btn-save-profile').addEventListener('click', function() {
    saveProfile();
  });

  // Bio character count
  document.getElementById('edit-bio').addEventListener('input', function() {
    document.getElementById('bio-char-count').textContent = this.value.length;
  });

  // Follow user button
  document.getElementById('btn-follow-user').addEventListener('click', function() {
    var userId = this.dataset.userid;
    MockData.toggleFollow(userId);
    updateFollowButton(this, userId);

    var isFollowing = MockData.isFollowing(userId);
    showToast(isFollowing ? 'Following!' : 'Unfollowed');

    // Update follower count
    document.getElementById('user-stat-followers').textContent = MockData.getFollowers(userId);
  });
}
