/**
 * Clear Frontend Cache & Test Login
 * ==================================
 * Clear localStorage và test đăng nhập
 */

console.log('🧹 Clear Frontend Cache Test\n');
console.log('Instructions:');
console.log('1. Open your browser (Chrome/Edge)');
console.log('2. Press F12 to open DevTools');
console.log('3. Go to Console tab');
console.log('4. Copy and paste this code:\n');

console.log('--- START COPY FROM HERE ---');
console.log(`
// Clear all localStorage
localStorage.clear();
sessionStorage.clear();
console.log('✅ Cleared localStorage and sessionStorage');

// Clear all cookies
document.cookie.split(";").forEach(function(c) { 
  document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
});
console.log('✅ Cleared cookies');

// Reload page
console.log('✅ Reloading page...');
window.location.href = '/auth/login';
`);
console.log('--- END COPY ---\n');

console.log('5. Press Enter to execute');
console.log('6. Browser will redirect to login page');
console.log('7. Try login again with:');
console.log('   Email: gv.nguyen@ntt.edu.vn');
console.log('   Password: 123456\n');
