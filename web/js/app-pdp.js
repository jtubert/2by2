/* ============================================
   2by2 Web App - Photo Detail Page (PDP)
   ============================================ */

// --- Open PDP ---
function openPDP(photoId) {
  var photo = MockData.getPhotoById(photoId);
  if (!photo) {
    showToast('Photo not found');
    return;
  }

  App.pageHistory.push(App.currentPage);
  showPage('pdp', false);

  renderPDP(photo);
  loadPDPComments(photoId);
}

// --- Render PDP ---
function renderPDP(photo) {
  var user1 = photo.user;
  var user2 = photo.userFull;
  var isLiked = MockData.isLikedByMe(photo);
  var comments = MockData.getComments(photo.objectId);

  // User 1
  document.getElementById('pdp-user1-avatar').src = user1.avatarUrl;
  document.getElementById('pdp-user1-name').textContent = user1.username;
  document.getElementById('pdp-user1-name').dataset.userid = user1.objectId;

  // User 2
  var user2Info = document.getElementById('pdp-user2-info');
  var ampersand = document.getElementById('pdp-ampersand');
  if (user2) {
    document.getElementById('pdp-user2-avatar').src = user2.avatarUrl;
    document.getElementById('pdp-user2-name').textContent = user2.username;
    document.getElementById('pdp-user2-name').dataset.userid = user2.objectId;
    user2Info.classList.remove('hidden');
    ampersand.classList.remove('hidden');
  } else {
    user2Info.classList.add('hidden');
    ampersand.classList.add('hidden');
  }

  // Image
  document.getElementById('pdp-image').src = photo.imageUrl;

  // Like button
  var likeBtn = document.getElementById('pdp-like-btn');
  likeBtn.className = 'footer-btn' + (isLiked ? ' liked' : '');
  likeBtn.querySelector('.icon').className = isLiked ? 'icon icon-like active' : 'icon icon-like';
  document.getElementById('pdp-like-count').textContent = photo.likes.length;
  document.getElementById('pdp-comment-count').textContent = photo.commentCount || '0';

  // Action button (flag or delete)
  var actionBtn = document.getElementById('pdp-action-btn');
  if (MockData.canDelete(photo)) {
    actionBtn.querySelector('.icon').className = 'icon icon-delete';
  } else {
    actionBtn.querySelector('.icon').className = 'icon icon-flag';
  }

  // Likers
  renderPDPLikers(photo);

  // Store current photo ID for actions
  likeBtn.dataset.photoid = photo.objectId;
  document.getElementById('pdp-comment-btn').dataset.photoid = photo.objectId;
  document.getElementById('pdp-map-btn').dataset.photoid = photo.objectId;
  document.getElementById('pdp-share-btn').dataset.photoid = photo.objectId;
  actionBtn.dataset.photoid = photo.objectId;
}

// --- PDP Likers ---
function renderPDPLikers(photo) {
  var likersDiv = document.getElementById('pdp-likers');
  if (!photo.likes || photo.likes.length === 0) {
    likersDiv.innerHTML = '';
    likersDiv.style.display = 'none';
    return;
  }

  likersDiv.style.display = '';
  var html = '<div class="likers-row">';
  photo.likes.forEach(function(userId) {
    var user = MockData.getUserById(userId);
    if (user) {
      html += '<img class="liker-avatar" src="' + escapeHtml(user.avatarUrl) + '" alt="' + escapeHtml(user.username) + '" title="' + escapeHtml(user.username) + '">';
    }
  });
  html += '<span class="likers-label">' + photo.likes.length + ' like' + (photo.likes.length !== 1 ? 's' : '') + '</span>';
  html += '</div>';
  likersDiv.innerHTML = html;
}

// --- Load PDP Comments ---
function loadPDPComments(photoId) {
  var comments = MockData.getComments(photoId);
  var container = document.getElementById('pdp-comments');
  container.innerHTML = '';

  comments.forEach(function(comment) {
    var div = document.createElement('div');
    div.className = 'comment-item';
    div.innerHTML =
      '<div class="comment-header">' +
        '<img class="avatar-small" src="' + escapeHtml(comment.avatarUrl) + '" alt="">' +
        '<span class="comment-username">' + escapeHtml(comment.username) + '</span>' +
        '<span class="comment-time">' + MockData.timeAgo(comment.createdAt) + '</span>' +
      '</div>' +
      '<div class="comment-text">' + escapeHtml(comment.text) + '</div>';
    container.appendChild(div);
  });
}

// --- Init PDP Listeners ---
function initPDPListeners() {
  // Username links in PDP header
  document.getElementById('pdp-user1-name').addEventListener('click', function() {
    openUserProfile(this.dataset.userid);
  });
  document.getElementById('pdp-user2-name').addEventListener('click', function() {
    openUserProfile(this.dataset.userid);
  });

  // Like button
  document.getElementById('pdp-like-btn').addEventListener('click', function() {
    var photoId = this.dataset.photoid;
    var photo = MockData.toggleLike(photoId);
    if (photo) {
      renderPDP(photo);
    }
  });

  // Comment button - scrolls to comment input
  document.getElementById('pdp-comment-btn').addEventListener('click', function() {
    document.getElementById('pdp-comment-input').focus();
  });

  // Map button
  document.getElementById('pdp-map-btn').addEventListener('click', function() {
    var photoId = this.dataset.photoid;
    var photo = MockData.getPhotoById(photoId);
    if (!photo) return;

    var mapDiv = document.getElementById('pdp-map');
    var imgDiv = document.getElementById('pdp-image');
    if (mapDiv.classList.contains('hidden')) {
      // Show map
      var locationText = '';
      if (photo.locationHalfStr) locationText += photo.user.username + ': ' + photo.locationHalfStr;
      if (photo.locationFullStr && photo.userFull) {
        locationText += '\n' + photo.userFull.username + ': ' + photo.locationFullStr;
      }
      if (!locationText) locationText = 'No location shared';
      mapDiv.textContent = locationText;
      mapDiv.style.whiteSpace = 'pre-line';
      mapDiv.classList.remove('hidden');
      imgDiv.classList.add('hidden');
    } else {
      mapDiv.classList.add('hidden');
      imgDiv.classList.remove('hidden');
    }
  });

  // Share button
  document.getElementById('pdp-share-btn').addEventListener('click', function() {
    var photoId = this.dataset.photoid;
    if (navigator.share) {
      navigator.share({
        title: '2by2 Photo',
        text: 'Check out this photo on 2by2!',
        url: window.location.href,
      }).catch(function() {});
    } else {
      showToast('Link copied to clipboard!');
    }
  });

  // Action button (flag/delete)
  document.getElementById('pdp-action-btn').addEventListener('click', function() {
    var photoId = this.dataset.photoid;
    var photo = MockData.getPhotoById(photoId);
    if (!photo) return;

    if (MockData.canDelete(photo)) {
      if (confirm('Are you sure you want to delete this photo?')) {
        MockData.deletePhoto(photoId);
        showToast('Photo deleted');
        goBack();
      }
    } else {
      if (confirm('Flag this photo as inappropriate?')) {
        showToast('Photo has been flagged. Thank you.');
      }
    }
  });

  // Send comment
  document.getElementById('pdp-send-comment').addEventListener('click', function() {
    sendPDPComment();
  });

  document.getElementById('pdp-comment-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendPDPComment();
    }
  });
}

function sendPDPComment() {
  var input = document.getElementById('pdp-comment-input');
  var text = input.value.trim();
  if (!text) return;

  var photoId = document.getElementById('pdp-like-btn').dataset.photoid;
  var comment = MockData.addComment(photoId, text);
  if (comment) {
    input.value = '';
    loadPDPComments(photoId);
    // Update comment count
    var photo = MockData.getPhotoById(photoId);
    if (photo) {
      document.getElementById('pdp-comment-count').textContent = photo.commentCount;
    }
    // Scroll to bottom
    var commentsDiv = document.getElementById('pdp-comments');
    commentsDiv.scrollTop = commentsDiv.scrollHeight;
  }
}
