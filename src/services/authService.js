/**
 * Authentication Service
 * Handles user registration, login, and session management
 * Uses localStorage as a simple database (can be upgraded to backend later)
 */

const USERS_KEY = 'split_it_users';
const SESSION_KEY = 'split_it_session';

/**
 * Simple hash function for passwords (for demo - use bcrypt in production)
 */
const hashPassword = async (password) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Get all users from localStorage
 */
const getUsers = () => {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
};

/**
 * Save users to localStorage
 */
const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

/**
 * Register a new user
 */
export const registerUser = async ({ name, email, password }) => {
    const users = getUsers();

    // Check if email already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('An account with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const newUser = {
        id: `user_${Date.now()}`,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        avatar: null,
        trustScore: 65, // Starting trust score
        walletAddress: null,
        createdAt: new Date().toISOString(),
        settings: {
            currency: 'INR',
            notifications: true,
            darkMode: true,
        }
    };

    // Save to "database"
    users.push(newUser);
    saveUsers(users);

    // Create session (auto-login after registration)
    const session = createSession(newUser);

    return { user: sanitizeUser(newUser), session };
};

/**
 * Login user
 */
export const loginUser = async ({ email, password }) => {
    const users = getUsers();

    // Find user by email
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!user) {
        throw new Error('No account found with this email');
    }

    // Verify password
    const hashedPassword = await hashPassword(password);
    if (user.password !== hashedPassword) {
        throw new Error('Incorrect password');
    }

    // Create session
    const session = createSession(user);

    return { user: sanitizeUser(user), session };
};

/**
 * Create a session for the user
 */
const createSession = (user) => {
    const session = {
        userId: user.id,
        email: user.email,
        name: user.name,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
};

/**
 * Get current session
 */
export const getSession = () => {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;

    const session = JSON.parse(sessionStr);

    // Check if session expired
    if (new Date(session.expiresAt) < new Date()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
    }

    return session;
};

/**
 * Get current logged in user
 */
export const getCurrentUser = () => {
    const session = getSession();
    if (!session) return null;

    const users = getUsers();
    const user = users.find(u => u.id === session.userId);

    return user ? sanitizeUser(user) : null;
};

/**
 * Logout user
 */
export const logoutUser = () => {
    localStorage.removeItem(SESSION_KEY);
};

/**
 * Update user profile
 */
export const updateUser = (userId, updates) => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        throw new Error('User not found');
    }

    users[userIndex] = { ...users[userIndex], ...updates };
    saveUsers(users);

    return sanitizeUser(users[userIndex]);
};

/**
 * Remove sensitive data from user object
 */
const sanitizeUser = (user) => {
    const { password, ...safeUser } = user;
    return safeUser;
};

/**
 * Validate email format
 */
export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
    const issues = [];

    if (password.length < 8) {
        issues.push('At least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
        issues.push('One uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
        issues.push('One lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
        issues.push('One number');
    }

    return {
        valid: issues.length === 0,
        issues,
        strength: issues.length === 0 ? 'strong' : issues.length <= 2 ? 'medium' : 'weak'
    };
};
