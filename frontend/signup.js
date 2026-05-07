// Supabase Configuration
const SUPABASE_URL = "https://qgivwzdcybhabvgnjwhv.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnaXZ3emRjeWJoYWJ2Z25qd2h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxMTYyNTEsImV4cCI6MjA5MzY5MjI1MX0.AVLmZ9zCzFem0O4eQqM4L_0Q1OzxUrjWIhw7bTiKh4Y";

// Initialize Supabase Client
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM Elements
const googleSignUpBtn = document.getElementById('google-signup-btn');
const signupForm = document.getElementById('signup-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const passwordConfirmInput = document.getElementById('password-confirm');
const signupSubmitBtn = document.querySelector('.btn-signin-submit');
const loadingIndicator = document.getElementById('loading-indicator');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const loadingText = document.getElementById('loading-text');

// Show Loading State
function showLoading(text = 'Creating account...') {
    loadingText.textContent = text;
    loadingIndicator.style.display = 'flex';
    signupSubmitBtn.disabled = true;
    googleSignUpBtn.disabled = true;
}

// Hide Loading State
function hideLoading() {
    loadingIndicator.style.display = 'none';
    signupSubmitBtn.disabled = false;
    googleSignUpBtn.disabled = false;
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

// Google Sign Up
googleSignUpBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    clearError();
    showLoading('Redirecting to Google...');

    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/dashboard.html`
            }
        });

        if (error) {
            throw error;
        }

        // User will be redirected to Google's login page
        console.log('Google OAuth initiated');
    } catch (error) {
        console.error('Google sign up error:', error);
        showError(error.message || 'Failed to sign up with Google. Please try again.');
    }
});

// Email/Password Sign Up
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const passwordConfirm = passwordConfirmInput.value;

    if (!email || !password || !passwordConfirm) {
        showError('Please fill in all fields');
        return;
    }

    if (password !== passwordConfirm) {
        showError('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        showError('Password must be at least 6 characters');
        return;
    }

    showLoading('Creating account...');

    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                emailRedirectTo: `${window.location.origin}/dashboard.html`
            }
        });

        if (error) {
            throw error;
        }

        // Check if email confirmation is required
        if (data.user && !data.user.confirmed_at) {
            showError('Please check your email to confirm your account before signing in');
            // Clear form
            signupForm.reset();
        } else {
            // Successfully signed up and confirmed
            console.log('User signed up:', data.user);
            window.location.href = 'dashboard.html';
        }
    } catch (error) {
        console.error('Sign up error:', error);
        
        let errorMessage = 'Failed to sign up';
        if (error.message.includes('User already registered')) {
            errorMessage = 'This email is already registered. Please sign in instead.';
        } else {
            errorMessage = error.message || errorMessage;
        }
        
        showError(errorMessage);
    }
});

// Check if user is already logged in
supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session);
    
    if (event === 'SIGNED_IN' && session) {
        // User is signed in, redirect to dashboard
        window.location.href = 'dashboard.html';
    }
});

// Initialize - Check if user is already authenticated
async function checkAuthStatus() {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        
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
