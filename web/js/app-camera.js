/* ============================================
   2by2 Web App - Camera / Upload
   ============================================ */

var CameraState = {
  stream: null,
  photo: null,        // existing photo to complete (blend with)
  capturedImage: null, // captured/selected image data URL
  facingMode: 'environment',
};

// --- Open Camera ---
function openCamera(existingPhoto) {
  CameraState.photo = existingPhoto || null;
  CameraState.capturedImage = null;

  var modal = document.getElementById('camera-modal');
  modal.classList.remove('hidden');

  var video = document.getElementById('camera-video');
  var preview = document.getElementById('camera-preview');
  var placeholder = document.getElementById('camera-placeholder');
  var shutter = document.getElementById('camera-shutter');
  var uploadBtn = document.getElementById('camera-upload');
  var selfieBtn = document.getElementById('camera-selfie');
  var libraryBtn = document.getElementById('camera-library');
  var blendPicker = document.getElementById('blend-mode-picker');
  var progressDiv = document.getElementById('upload-progress');

  // Reset state
  video.classList.add('hidden');
  preview.classList.add('hidden');
  placeholder.classList.remove('hidden');
  shutter.classList.remove('upload-mode');
  uploadBtn.classList.add('hidden');
  libraryBtn.classList.remove('hidden');
  progressDiv.classList.add('hidden');
  selfieBtn.style.display = '';

  // Show blend picker if completing a photo
  if (existingPhoto) {
    blendPicker.classList.remove('hidden');
  } else {
    blendPicker.classList.add('hidden');
  }

  // Try to access camera
  startCamera();
}

// --- Start Camera ---
function startCamera() {
  var video = document.getElementById('camera-video');
  var placeholder = document.getElementById('camera-placeholder');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    placeholder.innerHTML = '<p>Camera not available in this browser.</p><p>Use the Library button to select a photo.</p>';
    return;
  }

  var constraints = {
    video: {
      facingMode: CameraState.facingMode,
      width: { ideal: 640 },
      height: { ideal: 640 },
    },
  };

  navigator.mediaDevices.getUserMedia(constraints)
    .then(function(stream) {
      CameraState.stream = stream;
      video.srcObject = stream;
      video.classList.remove('hidden');
      placeholder.classList.add('hidden');
    })
    .catch(function(err) {
      console.log('Camera error:', err);
      placeholder.innerHTML = '<p>Camera access denied.</p><p>Use the Library button to select a photo.</p>';
    });
}

// --- Stop Camera ---
function stopCamera() {
  if (CameraState.stream) {
    CameraState.stream.getTracks().forEach(function(track) {
      track.stop();
    });
    CameraState.stream = null;
  }
  var video = document.getElementById('camera-video');
  video.srcObject = null;
}

// --- Close Camera ---
function closeCamera() {
  stopCamera();
  document.getElementById('camera-modal').classList.add('hidden');
  CameraState.photo = null;
  CameraState.capturedImage = null;
}

// --- Capture Photo ---
function capturePhoto() {
  var video = document.getElementById('camera-video');
  var canvas = document.getElementById('camera-canvas');
  var preview = document.getElementById('camera-preview');

  if (video.classList.contains('hidden') && !CameraState.capturedImage) {
    // No camera, no image - nothing to capture
    showToast('Please select a photo from your library');
    return;
  }

  if (CameraState.capturedImage) {
    // Already have an image, this is the upload action
    uploadPhoto();
    return;
  }

  // Capture from video
  var size = 640;
  canvas.width = size;
  canvas.height = size;
  var ctx = canvas.getContext('2d');

  // Center crop to square
  var vw = video.videoWidth;
  var vh = video.videoHeight;
  var cropSize = Math.min(vw, vh);
  var sx = (vw - cropSize) / 2;
  var sy = (vh - cropSize) / 2;

  ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, size, size);

  // If blending with existing photo, apply blend
  if (CameraState.photo) {
    applyBlend(ctx, size);
  }

  CameraState.capturedImage = canvas.toDataURL('image/jpeg', 0.85);
  preview.src = CameraState.capturedImage;
  preview.classList.remove('hidden');
  video.classList.add('hidden');

  stopCamera();
  switchToUploadMode();
}

// --- Apply Blend Mode ---
function applyBlend(ctx, size) {
  var blendMode = document.getElementById('blend-mode-select').value;
  // Map CSS blend mode names
  var blendMap = {
    'lighten': 'lighten',
    'darken': 'darken',
    'color-dodge': 'color-dodge',
    'color-burn': 'color-burn',
    'soft-light': 'soft-light',
    'hard-light': 'hard-light',
    'multiply': 'multiply',
    'screen': 'screen',
    'overlay': 'overlay',
  };
  ctx.globalCompositeOperation = blendMap[blendMode] || 'lighten';

  // Draw the existing photo on top with blend
  // Since we can't load cross-origin images to canvas easily,
  // we'll simulate the blend with a color overlay
  ctx.fillStyle = 'rgba(0, 204, 153, 0.3)';
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';
}

// --- Switch to Upload Mode ---
function switchToUploadMode() {
  var shutter = document.getElementById('camera-shutter');
  var uploadBtn = document.getElementById('camera-upload');
  var libraryBtn = document.getElementById('camera-library');
  var selfieBtn = document.getElementById('camera-selfie');

  shutter.classList.add('upload-mode');
  uploadBtn.classList.remove('hidden');
  libraryBtn.classList.add('hidden');
  selfieBtn.style.display = 'none';
}

// --- Switch Back to Capture Mode ---
function switchToCaptureMode() {
  var video = document.getElementById('camera-video');
  var preview = document.getElementById('camera-preview');
  var placeholder = document.getElementById('camera-placeholder');
  var shutter = document.getElementById('camera-shutter');
  var uploadBtn = document.getElementById('camera-upload');
  var libraryBtn = document.getElementById('camera-library');
  var selfieBtn = document.getElementById('camera-selfie');

  CameraState.capturedImage = null;
  preview.classList.add('hidden');
  shutter.classList.remove('upload-mode');
  uploadBtn.classList.add('hidden');
  libraryBtn.classList.remove('hidden');
  selfieBtn.style.display = '';

  startCamera();
}

// --- Upload Photo ---
function uploadPhoto() {
  if (!CameraState.capturedImage) return;

  var progressDiv = document.getElementById('upload-progress');
  var progressFill = document.getElementById('progress-fill');
  progressDiv.classList.remove('hidden');

  // Simulate upload progress
  var progress = 0;
  var interval = setInterval(function() {
    progress += Math.random() * 20 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      completeUpload();
    }
    progressFill.style.width = progress + '%';
  }, 200);
}

function completeUpload() {
  var existingId = CameraState.photo ? CameraState.photo.objectId : null;
  var blendMode = document.getElementById('blend-mode-select').value;
  var photo = MockData.uploadPhoto(CameraState.capturedImage, existingId, blendMode);

  showToast('Photo uploaded successfully!');

  setTimeout(function() {
    closeCamera();
    // Open the PDP for the new photo
    openPDP(photo.objectId);
  }, 500);
}

// --- Handle File Selection (Library) ---
function handleFileSelect(file) {
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var canvas = document.getElementById('camera-canvas');
      var size = 640;
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d');

      // Center crop to square
      var cropSize = Math.min(img.width, img.height);
      var sx = (img.width - cropSize) / 2;
      var sy = (img.height - cropSize) / 2;
      ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);

      if (CameraState.photo) {
        applyBlend(ctx, size);
      }

      CameraState.capturedImage = canvas.toDataURL('image/jpeg', 0.85);
      var preview = document.getElementById('camera-preview');
      preview.src = CameraState.capturedImage;
      preview.classList.remove('hidden');

      document.getElementById('camera-video').classList.add('hidden');
      document.getElementById('camera-placeholder').classList.add('hidden');

      stopCamera();
      switchToUploadMode();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// --- Init Camera Listeners ---
function initCameraListeners() {
  // Close
  document.getElementById('camera-close').addEventListener('click', function() {
    if (CameraState.capturedImage) {
      switchToCaptureMode();
    } else {
      closeCamera();
    }
  });

  // Selfie toggle
  document.getElementById('camera-selfie').addEventListener('click', function() {
    CameraState.facingMode = (CameraState.facingMode === 'environment') ? 'user' : 'environment';
    stopCamera();
    startCamera();
  });

  // Shutter / Upload
  document.getElementById('camera-shutter').addEventListener('click', function() {
    if (CameraState.capturedImage) {
      uploadPhoto();
    } else {
      capturePhoto();
    }
  });

  // Library button
  document.getElementById('camera-library').addEventListener('click', function() {
    document.getElementById('file-input').click();
  });

  // Upload button (same as shutter in upload mode)
  document.getElementById('camera-upload').addEventListener('click', function() {
    uploadPhoto();
  });

  // File input
  document.getElementById('file-input').addEventListener('change', function(e) {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
    e.target.value = '';
  });
}
