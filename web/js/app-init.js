/* ============================================
   2by2 Web App - Bootstrap / Init
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
  initLoginListeners();
  initNavListeners();
  initPDPListeners();
  initCameraListeners();
  initProfileListeners();

  // Check if already "logged in" (for demo, auto-login)
  // Remove this for real auth
  var user = MockData.getCurrentUser();
  if (user) {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    initMainApp();
  }
});
