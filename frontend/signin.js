// Supabase Configuration
const SUPABASE_URL = "https://qgivwzdcybhabvgnjwhv.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnaXZ3emRjeWJoYWJ2Z25qd2h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxMTYyNTEsImV4cCI6MjA5MzY5MjI1MX0.AVLmZ9zCzFem0O4eQqM4L_0Q1OzxUrjWIhw7bTiKh4Y";

// Initialize Supabase Client
const { createClient } = window.supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM Elements
const googleSignInBtn = document.getElementById('google-signin-btn');
const signinForm = document.getElementById('signin-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const signinSubmitBtn = document.getElementById('signin-submit-btn');
const loadingIndicator = document.getElementById('loading-indicator');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const loadingText = document.getElementById('loading-text');

// Show Loading State
function showLoading(text = 'Signing in...') {
    loadingText.textContent = text;
    loadingIndicator.style.display = 'flex';
    signinSubmitBtn.disabled = true;
    googleSignInBtn.disabled = true;
}

// Hide Loading State
function hideLoading() {
    loadingIndicator.style.display = 'none';
    signinSubmitBtn.disabled = false;
    googleSignInBtn.disabled = false;
}

// Show Error
function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'flex';
    hideLoading();
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// Clear Error
function clearError() {
    errorMessage.style.display = 'none';
    errorText.textContent = '';
}

// Google Sign In
googleSignInBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    clearError();
    showLoading('Redirecting to Google...');

    try {
        const { data, error } = await supabaseClient.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.href.split('/').slice(0, -1).join('/')}/dashboard.html`
            }
        });

        if (error) {
            throw error;
        }

        // User will be redirected to Google's login page
        console.log('Google OAuth initiated');
    } catch (error) {
        console.error('Google sign in error:', error);
        showError(error.message || 'Failed to sign in with Google. Please try again.');
    }
});

// Email/Password Sign In
signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }

    showLoading('Signing in...');

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw error;
        }

        // Successfully signed in
        console.log('User signed in:', data.user);
        
        // Redirect to dashboard or home page
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.error('Sign in error:', error);
        
        // User-friendly error messages
        let errorMessage = 'Failed to sign in';
        if (error.message.includes('Invalid login credentials')) {
            errorMessage = 'Invalid email or password';
        } else if (error.message.includes('Email not confirmed')) {
            errorMessage = 'Please check your email to confirm your account';
        } else {
            errorMessage = error.message || errorMessage;
        }
        
        showError(errorMessage);
    }
});

// Check if user is already logged in
supabaseClient.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session);
    
    if (event === 'SIGNED_IN' && session) {
        // User is signed in, redirect to dashboard
        window.location.href = 'dashboard.html';
    }
});

// Initialize - Check if user is already authenticated
async function checkAuthStatus() {
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        
        if (session) {
            // User is already logged in, redirect to dashboard
            window.location.href = 'dashboard.html';
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
}

// Check auth status on page load
document.addEventListener('DOMContentLoaded', checkAuthStatus);
