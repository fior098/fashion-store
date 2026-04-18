import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

const firebaseConfig = {
  apiKey: "AIzaSyBXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:xxxxxxxxxxxxx"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let currentToken = null;

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentToken = await user.getIdToken();
    localStorage.setItem('firebaseToken', currentToken);

    try {
      await fetch('/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: currentToken })
      });

      updateUIForAuthenticatedUser(user);
    } catch (error) {
      console.error('Verification error:', error);
    }
  } else {
    currentToken = null;
    localStorage.removeItem('firebaseToken');
    updateUIForUnauthenticatedUser();
  }
});

async function login(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const token = await userCredential.user.getIdToken();
    window.location.href = '/';
  } catch (error) {
    console.error('Login error:', error);
    alert('Ошибка входа: ' + error.message);
  }
}

async function register(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const token = await userCredential.user.getIdToken();
    window.location.href = '/';
  } catch (error) {
    console.error('Registration error:', error);
    alert('Ошибка регистрации: ' + error.message);
  }
}

async function logout() {
  try {
    await signOut(auth);
    window.location.href = '/';
  } catch (error) {
    console.error('Logout error:', error);
  }
}

function updateUIForAuthenticatedUser(user) {
  const authButtons = document.getElementById('auth-buttons');
  if (authButtons) {
    authButtons.innerHTML = `
      <div style="font-size: 14px; color: #4b5563;">
        <strong>${user.email}</strong>
        <button onclick="logout()" class="session-btn" style="margin-left: 10px;">Выйти</button>
      </div>
    `;
  }
}

function updateUIForUnauthenticatedUser() {
  const authButtons = document.getElementById('auth-buttons');
  if (authButtons) {
    authButtons.innerHTML = `
      <a href="/login" class="session-btn">Войти</a>
    `;
  }
}

window.login = login;
window.register = register;
window.logout = logout;

async function makeAuthenticatedRequest(url, options = {}) {
  const token = localStorage.getItem('firebaseToken');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${token}`,
  };

  return fetch(url, { ...options, headers });
}

window.makeAuthenticatedRequest = makeAuthenticatedRequest;