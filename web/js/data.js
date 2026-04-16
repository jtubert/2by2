/* ============================================
   2by2 Web App - Mock Data Layer
   Replaces Parse backend with local mock data
   ============================================ */

const MockData = (() => {
  // --- Helpers ---
  let idCounter = 100;
  function nextId() { return String(idCounter++); }

  function randomDate(daysBack) {
    const now = Date.now();
    return new Date(now - Math.random() * daysBack * 86400000);
  }

  function timeAgo(date) {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + 'm ago';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + 'd ago';
    return date.toLocaleDateString();
  }

  // Placeholder image URL generator
  function photoUrl(seed, size) {
    size = size || 400;
    // Use picsum.photos for realistic placeholder images
    return `https://picsum.photos/seed/${seed}/${size}/${size}`;
  }

  function avatarUrl(userId) {
    // Generates a consistent avatar for each user
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`;
  }

  // --- Mock Users ---
  const users = [
    { objectId: 'user1', username: 'alex_photo', fullName: 'Alex Chen', email: 'alex@example.com', bio: 'Photography enthusiast | NYC', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('alex') },
    { objectId: 'user2', username: 'maya_art', fullName: 'Maya Rodriguez', email: 'maya@example.com', bio: 'Digital artist & explorer', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('maya') },
    { objectId: 'user3', username: 'sam_wild', fullName: 'Sam Wilson', email: 'sam@example.com', bio: 'Nature & wildlife photography', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('sam') },
    { objectId: 'user4', username: 'luna_lens', fullName: 'Luna Park', email: 'luna@example.com', bio: 'Street photography | Seoul', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('luna') },
    { objectId: 'user5', username: 'kai_clicks', fullName: 'Kai Johnson', email: 'kai@example.com', bio: 'Landscape lover', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('kai') },
    { objectId: 'user6', username: 'nina_snap', fullName: 'Nina Torres', email: 'nina@example.com', bio: 'Food & travel', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('nina') },
    { objectId: 'user7', username: 'oscar_cam', fullName: 'Oscar Lee', email: 'oscar@example.com', bio: 'Portraits & fashion', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('oscar') },
    { objectId: 'user8', username: 'zoe_view', fullName: 'Zoe Miller', email: 'zoe@example.com', bio: 'Architecture & urban', facebookId: '', twitterProfileImageURL: '', avatarUrl: avatarUrl('zoe') },
  ];

  // Current logged-in user
  let currentUser = null;

  // --- Mock Photos ---
  const photos = [];
  const photoSeeds = [
    'cityscape', 'mountains', 'ocean', 'forest', 'sunset', 'street', 'portrait1', 'food1',
    'architecture', 'wildlife', 'flowers', 'beach', 'snow', 'desert', 'rain', 'night',
    'abstract1', 'vintage', 'minimal', 'colors', 'bridge', 'garden', 'market', 'cafe',
    'train', 'boat', 'skyline', 'park', 'autumn', 'spring',
  ];

  // Generate mock photos
  for (let i = 0; i < 30; i++) {
    const userIdx = i % (users.length - 1); // Don't use user at index 0 as creator for all
    const user = users[userIdx + 1];
    const isFull = i < 20; // First 20 are complete (full), rest are half
    const userFull = isFull ? users[(userIdx + 2) % users.length] : null;

    const photo = {
      objectId: `photo_${i}`,
      imageUrl: photoUrl(photoSeeds[i % photoSeeds.length]),
      imageHalfUrl: photoUrl(photoSeeds[i % photoSeeds.length] + '_half'),
      state: isFull ? 'full' : 'half',
      user: { ...user },
      userFull: userFull ? { ...userFull } : null,
      likes: [],
      commentCount: String(Math.floor(Math.random() * 8)),
      createdAt: randomDate(30),
      featured: i < 6,
      locationHalf: { latitude: 40.7128 + (Math.random() - 0.5) * 2, longitude: -74.006 + (Math.random() - 0.5) * 2 },
      locationFull: isFull ? { latitude: 34.0522 + (Math.random() - 0.5) * 2, longitude: -118.2437 + (Math.random() - 0.5) * 2 } : null,
      locationHalfStr: 'New York, US',
      locationFullStr: isFull ? 'Los Angeles, US' : '',
      filter: isFull ? 'Lighten' : '',
    };

    // Add random likes
    const likeCount = Math.floor(Math.random() * 6);
    for (let j = 0; j < likeCount; j++) {
      const liker = users[j % users.length];
      if (!photo.likes.includes(liker.objectId)) {
        photo.likes.push(liker.objectId);
      }
    }

    photos.push(photo);
  }

  // Sort by date desc
  photos.sort((a, b) => b.createdAt - a.createdAt);

  // --- Mock Followers ---
  const followers = {};
  // user1 follows user2, user3, user4
  // Others have random follow relationships
  users.forEach(u => { followers[u.objectId] = []; });
  users.forEach((u, idx) => {
    const followCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < followCount; i++) {
      const targetIdx = (idx + i + 1) % users.length;
      if (!followers[u.objectId].includes(users[targetIdx].objectId)) {
        followers[u.objectId].push(users[targetIdx].objectId);
      }
    }
  });

  // --- Mock Comments ---
  const comments = {};
  const commentTexts = [
    'Amazing shot!', 'Love the colors!', 'Great composition', 'This is beautiful!',
    'Incredible blend!', 'Where is this?', 'So creative!', 'Wow!',
    'The light is perfect', 'Nice work!', '#photography #2by2',
    'This made my day!', 'Can we collab?', 'Fantastic!', 'So inspiring',
  ];

  photos.forEach(photo => {
    const count = parseInt(photo.commentCount) || 0;
    comments[photo.objectId] = [];
    for (let i = 0; i < count; i++) {
      const commenter = users[Math.floor(Math.random() * users.length)];
      comments[photo.objectId].push({
        objectId: nextId(),
        commentID: photo.objectId,
        text: commentTexts[Math.floor(Math.random() * commentTexts.length)],
        username: commenter.username,
        userId: commenter.objectId,
        avatarUrl: commenter.avatarUrl,
        createdAt: new Date(photo.createdAt.getTime() + Math.random() * 86400000),
      });
    }
    comments[photo.objectId].sort((a, b) => a.createdAt - b.createdAt);
  });

  // --- Mock Notifications ---
  function generateNotifications(userId) {
    const types = ['like', 'comment', 'follow', 'complete'];
    const notifs = [];
    for (let i = 0; i < 12; i++) {
      const type = types[i % types.length];
      const byUser = users[Math.floor(Math.random() * users.length)];
      if (byUser.objectId === userId) continue;
      const photo = photos[Math.floor(Math.random() * photos.length)];

      let content = '';
      switch (type) {
        case 'like':
          content = `<strong>${byUser.username}</strong> liked your photo`;
          break;
        case 'comment':
          content = `<strong>${byUser.username}</strong> commented on your photo`;
          break;
        case 'follow':
          content = `<strong>${byUser.username}</strong> started following you`;
          break;
        case 'complete':
          content = `<strong>${byUser.username}</strong> completed a 2by2 with your photo`;
          break;
      }

      notifs.push({
        objectId: nextId(),
        notificationID: userId,
        content,
        byUserID: byUser.objectId,
        byUserAvatar: byUser.avatarUrl,
        photoID: (type === 'follow') ? '0' : photo.objectId,
        photoThumb: (type === 'follow') ? '' : photo.imageUrl,
        createdAt: randomDate(14),
      });
    }
    return notifs.sort((a, b) => b.createdAt - a.createdAt);
  }

  // --- Public API ---
  return {
    timeAgo,
    photoUrl,
    avatarUrl,
    nextId,

    // Auth
    login(provider) {
      // Simulate login - pick a demo user
      currentUser = {
        ...users[0],
        username: 'demo_user',
        fullName: 'Demo User',
        email: 'demo@2by2app.com',
        bio: 'Photography lover | Using 2by2',
        avatarUrl: avatarUrl('demo'),
      };
      return currentUser;
    },

    logout() {
      currentUser = null;
    },

    getCurrentUser() {
      return currentUser;
    },

    updateProfile(data) {
      if (!currentUser) return false;
      if (data.username) currentUser.username = data.username;
      if (data.bio !== undefined) currentUser.bio = data.bio;
      return true;
    },

    // Photos
    getPopularPhotos() {
      return photos.filter(p => p.state === 'full' && p.featured);
    },

    getPublicPhotos(mode) {
      if (mode === 'single') {
        return photos.filter(p => p.state === 'half');
      }
      return photos.filter(p => p.state === 'full');
    },

    getFriendsPhotos(mode) {
      if (!currentUser) return [];
      const friendIds = followers[currentUser.objectId] || [];
      return photos.filter(p => {
        const isFromFriend = friendIds.includes(p.user.objectId) ||
          (p.userFull && friendIds.includes(p.userFull.objectId));
        if (mode === 'single') return isFromFriend && p.state === 'half';
        return isFromFriend && p.state === 'full';
      });
    },

    getUserPhotos(userId, mode) {
      const uid = userId || (currentUser && currentUser.objectId);
      return photos.filter(p => {
        const isUser = p.user.objectId === uid || (p.userFull && p.userFull.objectId === uid);
        if (mode === 'single') return isUser && p.state === 'half';
        return isUser && p.state === 'full';
      });
    },

    getPhotoById(photoId) {
      return photos.find(p => p.objectId === photoId) || null;
    },

    // Likes
    toggleLike(photoId) {
      if (!currentUser) return null;
      const photo = photos.find(p => p.objectId === photoId);
      if (!photo) return null;

      const idx = photo.likes.indexOf(currentUser.objectId);
      if (idx >= 0) {
        photo.likes.splice(idx, 1);
      } else {
        photo.likes.push(currentUser.objectId);
      }
      return photo;
    },

    isLikedByMe(photo) {
      if (!currentUser || !photo) return false;
      return photo.likes.includes(currentUser.objectId);
    },

    // Comments
    getComments(photoId) {
      return comments[photoId] || [];
    },

    addComment(photoId, text) {
      if (!currentUser || !text.trim()) return null;
      const comment = {
        objectId: nextId(),
        commentID: photoId,
        text: text.trim(),
        username: currentUser.username,
        userId: currentUser.objectId,
        avatarUrl: currentUser.avatarUrl,
        createdAt: new Date(),
      };
      if (!comments[photoId]) comments[photoId] = [];
      comments[photoId].push(comment);

      // Update comment count on photo
      const photo = photos.find(p => p.objectId === photoId);
      if (photo) {
        photo.commentCount = String(comments[photoId].length);
      }
      return comment;
    },

    // Followers
    getFollowers(userId) {
      const uid = userId || (currentUser && currentUser.objectId);
      // Count users following this user
      let count = 0;
      Object.keys(followers).forEach(k => {
        if (followers[k].includes(uid)) count++;
      });
      return count;
    },

    getFollowing(userId) {
      const uid = userId || (currentUser && currentUser.objectId);
      return (followers[uid] || []).length;
    },

    isFollowing(userId) {
      if (!currentUser) return false;
      return (followers[currentUser.objectId] || []).includes(userId);
    },

    toggleFollow(userId) {
      if (!currentUser) return;
      const myFollows = followers[currentUser.objectId] || [];
      const idx = myFollows.indexOf(userId);
      if (idx >= 0) {
        myFollows.splice(idx, 1);
      } else {
        myFollows.push(userId);
      }
    },

    // Notifications
    getNotifications() {
      if (!currentUser) return [];
      return generateNotifications(currentUser.objectId);
    },

    // Users
    getUserById(userId) {
      return users.find(u => u.objectId === userId) || null;
    },

    // Upload photo
    uploadPhoto(imageDataUrl, existingPhotoId, blendMode) {
      const photo = {
        objectId: 'photo_' + nextId(),
        imageUrl: imageDataUrl,
        imageHalfUrl: imageDataUrl,
        state: existingPhotoId ? 'full' : 'half',
        user: existingPhotoId ? photos.find(p => p.objectId === existingPhotoId)?.user : { ...currentUser },
        userFull: existingPhotoId ? { ...currentUser } : null,
        likes: [],
        commentCount: '0',
        createdAt: new Date(),
        featured: false,
        locationHalf: { latitude: 40.7128, longitude: -74.006 },
        locationFull: existingPhotoId ? { latitude: 34.0522, longitude: -118.2437 } : null,
        locationHalfStr: 'New York, US',
        locationFullStr: existingPhotoId ? 'Your Location' : '',
        filter: blendMode || '',
      };

      if (!existingPhotoId) {
        photo.user = { ...currentUser };
      }

      photos.unshift(photo);
      comments[photo.objectId] = [];
      return photo;
    },

    deletePhoto(photoId) {
      const idx = photos.findIndex(p => p.objectId === photoId);
      if (idx >= 0) {
        photos.splice(idx, 1);
        delete comments[photoId];
        return true;
      }
      return false;
    },

    canDelete(photo) {
      if (!currentUser || !photo) return false;
      return photo.user.objectId === currentUser.objectId ||
        (photo.userFull && photo.userFull.objectId === currentUser.objectId);
    },
  };
})();
