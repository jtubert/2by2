/* ============================================
   2by2 Web App - Feed Rendering
   ============================================ */

// --- Load Feed ---
function loadFeed(feedName) {
  var mode = App.feedModes[feedName] || { view: 'grid', mode: 'double' };
  var photos = [];

  switch (feedName) {
    case 'popular':
      photos = MockData.getPopularPhotos();
      break;
    case 'public':
      photos = MockData.getPublicPhotos(mode.mode === 'single' ? 'single' : 'double');
      break;
    case 'friends':
      photos = MockData.getFriendsPhotos(mode.mode === 'single' ? 'single' : 'double');
      break;
    case 'profile':
      photos = MockData.getUserPhotos(null, mode.mode === 'single' ? 'single' : 'double');
      break;
  }

  var container = document.getElementById('feed-' + feedName);
  if (!container) return;

  if (mode.view === 'feed') {
    container.className = 'feed-grid feed-mode';
    renderFeedCards(container, photos, feedName);
  } else {
    container.className = 'feed-grid';
    renderThumbGrid(container, photos, feedName);
  }
}

// --- Render Thumbnail Grid ---
function renderThumbGrid(container, photos, feedName) {
  container.innerHTML = '';

  if (photos.length === 0) {
    container.innerHTML = renderEmptyState(feedName);
    return;
  }

  photos.forEach(function(photo) {
    var div = document.createElement('div');
    div.className = 'thumb-cell';
    div.innerHTML =
      '<img src="' + escapeHtml(photo.imageUrl) + '" alt="Photo" loading="lazy">' +
      (photo.state === 'half' ? '<div class="half-badge"></div>' : '');

    div.addEventListener('click', function() {
      if (photo.state === 'half' && MockData.getCurrentUser() &&
          photo.user.objectId !== MockData.getCurrentUser().objectId) {
        openCamera(photo);
      } else {
        openPDP(photo.objectId);
      }
    });

    container.appendChild(div);
  });
}

// --- Render Feed Cards ---
function renderFeedCards(container, photos, feedName) {
  container.innerHTML = '';

  if (photos.length === 0) {
    container.innerHTML = renderEmptyState(feedName);
    return;
  }

  photos.forEach(function(photo) {
    var card = createFeedCard(photo, true);
    container.appendChild(card);
  });
}

// --- Create Feed Card ---
function createFeedCard(photo, shouldHaveDetailLink) {
  var card = document.createElement('div');
  card.className = 'feed-card';

  var user1 = photo.user;
  var user2 = photo.userFull;
  var isLiked = MockData.isLikedByMe(photo);

  // Header
  var headerHtml =
    '<div class="card-header">' +
      '<div class="user-info">' +
        '<img class="avatar-small" src="' + escapeHtml(user1.avatarUrl) + '" alt="">' +
        '<button class="username-link" data-userid="' + escapeHtml(user1.objectId) + '">' + escapeHtml(user1.username) + '</button>' +
      '</div>';

  if (user2) {
    headerHtml +=
      '<span class="ampersand">&amp;</span>' +
      '<div class="user-info">' +
        '<img class="avatar-small" src="' + escapeHtml(user2.avatarUrl) + '" alt="">' +
        '<button class="username-link" data-userid="' + escapeHtml(user2.objectId) + '">' + escapeHtml(user2.username) + '</button>' +
      '</div>';
  }
  headerHtml += '</div>';

  // Image
  var imageHtml =
    '<div class="card-image-container">' +
      '<img class="card-image" src="' + escapeHtml(photo.imageUrl) + '" alt="Photo" loading="lazy">';

  if (photo.state === 'half') {
    imageHtml += '<div class="complete-badge" data-photoid="' + photo.objectId + '">Complete this 2by2</div>';
  }
  imageHtml += '</div>';

  // Footer
  var likeIcon = isLiked ? '<span class="icon icon-like active"></span>' : '<span class="icon icon-like"></span>';
  var canDel = MockData.canDelete(photo);
  var actionIcon = canDel ? '<span class="icon icon-delete"></span>' : '<span class="icon icon-flag"></span>';

  var footerHtml =
    '<div class="card-footer">' +
      '<button class="footer-btn' + (isLiked ? ' liked' : '') + '" data-action="like" data-photoid="' + photo.objectId + '">' +
        likeIcon + ' <span>' + photo.likes.length + '</span>' +
      '</button>' +
      '<button class="footer-btn" data-action="comment" data-photoid="' + photo.objectId + '">' +
        '<span class="icon icon-comment"></span> <span>' + (photo.commentCount || '0') + '</span>' +
      '</button>' +
      '<button class="footer-btn" data-action="map" data-photoid="' + photo.objectId + '">' +
        '<span class="icon icon-map"></span>' +
      '</button>';

  if (shouldHaveDetailLink) {
    footerHtml +=
      '<button class="footer-btn" data-action="details" data-photoid="' + photo.objectId + '">' +
        'Details' +
      '</button>';
  }

  footerHtml +=
      '<button class="footer-btn" data-action="tool" data-photoid="' + photo.objectId + '">' +
        actionIcon +
      '</button>' +
    '</div>';

  card.innerHTML = headerHtml + imageHtml + footerHtml;

  // Attach event listeners
  card.querySelectorAll('.username-link').forEach(function(link) {
    link.addEventListener('click', function(e) {
      e.stopPropagation();
      var userId = this.dataset.userid;
      openUserProfile(userId);
    });
  });

  card.querySelectorAll('[data-action]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var action = this.dataset.action;
      var photoId = this.dataset.photoid;
      handleCardAction(action, photoId, this);
    });
  });

  var completeBadge = card.querySelector('.complete-badge');
  if (completeBadge) {
    completeBadge.addEventListener('click', function(e) {
      e.stopPropagation();
      var pid = this.dataset.photoid;
      var p = MockData.getPhotoById(pid);
      if (p) openCamera(p);
    });
  }

  return card;
}

// --- Card Action Handler ---
function handleCardAction(action, photoId, btn) {
  switch (action) {
    case 'like':
      var photo = MockData.toggleLike(photoId);
      if (photo) {
        var isLiked = MockData.isLikedByMe(photo);
        btn.classList.toggle('liked', isLiked);
        var iconEl = btn.querySelector('.icon');
        if (iconEl) {
          iconEl.className = isLiked ? 'icon icon-like active' : 'icon icon-like';
        }
        var countEl = btn.querySelector('span:last-child');
        if (countEl) countEl.textContent = photo.likes.length;
      }
      break;

    case 'comment':
    case 'details':
      openPDP(photoId);
      break;

    case 'map':
      showToast('Map view - photo locations displayed');
      break;

    case 'tool':
      var p = MockData.getPhotoById(photoId);
      if (MockData.canDelete(p)) {
        if (confirm('Are you sure you want to delete this photo?')) {
          MockData.deletePhoto(photoId);
          loadFeed(App.currentPage);
          showToast('Photo deleted');
        }
      } else {
        if (confirm('Flag this photo as inappropriate?')) {
          showToast('Photo has been flagged. Thank you.');
        }
      }
      break;
  }
}

// --- Empty State ---
function renderEmptyState(feedName) {
  var messages = {
    popular: { icon: '&#9733;', title: 'No popular photos yet', text: 'Featured photos will appear here' },
    public: { icon: '&#127760;', title: 'No public photos', text: 'Take a photo to get started!' },
    friends: { icon: '&#128101;', title: 'No photos from friends', text: 'Follow people to see their photos here' },
    profile: { icon: '&#128247;', title: 'No photos yet', text: 'Take your first photo!' },
  };
  var msg = messages[feedName] || messages.public;
  return '<div class="empty-state">' +
    '<div class="empty-state-icon">' + msg.icon + '</div>' +
    '<div class="empty-state-title">' + msg.title + '</div>' +
    '<div class="empty-state-text">' + msg.text + '</div>' +
  '</div>';
}

// --- Load User Feed (for user profile sub-page) ---
function loadUserFeed(userId) {
  var photos = MockData.getUserPhotos(userId, 'double');
  var container = document.getElementById('feed-user-profile');
  if (!container) return;
  container.className = 'feed-grid';
  renderThumbGrid(container, photos, 'user-profile');
}

// --- Utility ---
function escapeHtml(str) {
  if (!str) return '';
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
