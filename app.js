// ============================================================================
// DUTY HOURS MANAGEMENT SYSTEM - Main Application
// ============================================================================

// Application State
const appState = {
    currentUser: null,
    isLoggedIn: false,
    duties: [],
    users: [],
    messages: [],
    groups: [],
    userSignups: [],
    pendingApprovals: [],
    currentTab: 'home'
};

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadFromLocalStorage();
    
    // Check if user is logged in
    if (appState.currentUser) {
        showMainApp();
    } else {
        showAuthModal();
    }
});

function initializeApp() {
    // Initialize sample data if not exists
    if (!localStorage.getItem('duties')) {
        initializeSampleData();
    }
    
    // Load data from localStorage
    loadFromLocalStorage();
}

function setupEventListeners() {
    // Navigation tabs
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const tab = e.currentTarget.getAttribute('data-tab');
            switchTab(tab);
        });
    });

    // Logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // User profile button
    document.getElementById('user-profile-btn').addEventListener('click', showUserProfile);
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

function showAuthModal() {
    const modal = document.getElementById('auth-modal');
    const container = document.getElementById('auth-form-container');
    
    container.innerHTML = `
        <div style="margin-bottom: 20px;">
            <button class="btn btn-primary btn-block" onclick="showSignInForm()" style="margin-bottom: 8px;">Sign In</button>
            <button class="btn btn-secondary btn-block" onclick="showSignUpForm()">Sign Up</button>
        </div>
        <div id="form-content"></div>
    `;
    
    modal.classList.add('active');
    showSignInForm();
}

function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('active');
}

function showSignInForm() {
    const formContent = document.getElementById('form-content');
    formContent.innerHTML = `
        <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="signin-email" placeholder="your@email.com">
        </div>
        <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" id="signin-password" placeholder="••••••••">
        </div>
        <button class="btn btn-primary btn-block" onclick="handleSignIn()">Sign In</button>
        <div style="text-align: center; margin-top: 12px;">
            <a href="#" onclick="showForgotPasswordForm(event)" style="color: var(--secondary); text-decoration: none; font-size: 12px;">Forgot Password?</a>
        </div>
    `;
}

function showSignUpForm() {
    const formContent = document.getElementById('form-content');
    formContent.innerHTML = `
        <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-input" id="signup-name" placeholder="John Doe">
        </div>
        <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="signup-email" placeholder="your@email.com">
        </div>
        <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" id="signup-password" placeholder="••••••••">
        </div>
        <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-input" id="signup-confirm-password" placeholder="••••••••">
        </div>
        <button class="btn btn-primary btn-block" onclick="handleSignUp()">Sign Up</button>
        <div class="alert alert-info" style="margin-top: 12px; font-size: 12px;">
            Your account will need admin approval before you can sign in.
        </div>
    `;
}

function showForgotPasswordForm(e) {
    e.preventDefault();
    const formContent = document.getElementById('form-content');
    formContent.innerHTML = `
        <div class="alert alert-info">
            A password reset email will be sent to your registered email address. Please check your email for further instructions.
        </div>
        <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="forgot-email" placeholder="your@email.com">
        </div>
        <button class="btn btn-primary btn-block" onclick="handleForgotPassword()">Yes, Proceed</button>
        <button class="btn btn-secondary btn-block" onclick="showSignInForm()" style="margin-top: 8px;">Back to Sign In</button>
    `;
}

function handleSignIn() {
    const email = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value;

    if (!email || !password) {
        showAlert('Please fill in all fields', 'warning');
        return;
    }

    // Find user
    const user = appState.users.find(u => u.email === email && u.password === password);

    if (!user) {
        showAlert('Invalid email or password', 'danger');
        return;
    }

    if (user.status !== 'active') {
        showAlert('Your account is pending approval. Please wait for admin approval.', 'warning');
        return;
    }

    // Sign in successful
    appState.currentUser = user;
    appState.isLoggedIn = true;
    saveToLocalStorage();
    closeAuthModal();
    showMainApp();
}

function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;

    if (!name || !email || !password || !confirmPassword) {
        showAlert('Please fill in all fields', 'warning');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'danger');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters', 'warning');
        return;
    }

    // Check if email already exists
    if (appState.users.some(u => u.email === email)) {
        showAlert('Email already registered', 'danger');
        return;
    }

    // Create new user
    const newUser = {
        id: generateId(),
        email,
        password, // In production, this should be hashed
        fullName: name,
        role: 'user',
        status: 'pending',
        profilePicture: null,
        totalHours: 0,
        minimumHours: 0,
        joinDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    appState.users.push(newUser);
    saveToLocalStorage();

    showAlert('Account created! Please wait for admin approval.', 'success');
    setTimeout(() => showSignInForm(), 2000);
}

function handleForgotPassword() {
    const email = document.getElementById('forgot-email').value.trim();

    if (!email) {
        showAlert('Please enter your email', 'warning');
        return;
    }

    const user = appState.users.find(u => u.email === email);

    if (!user) {
        showAlert('Email not found', 'danger');
        return;
    }

    // In production, send email with reset link
    showAlert('Password reset email sent! Check your inbox.', 'success');
    
    // For demo, show reset form
    setTimeout(() => {
        const formContent = document.getElementById('form-content');
        formContent.innerHTML = `
            <div class="alert alert-info">
                Someone attempted to login to your account. Click "Reset Password" if this was you.
            </div>
            <button class="btn btn-primary btn-block" onclick="showResetPasswordForm('${email}')">Reset Password</button>
            <button class="btn btn-secondary btn-block" onclick="showSignInForm()" style="margin-top: 8px;">Back to Sign In</button>
        `;
    }, 1500);
}

function showResetPasswordForm(email) {
    const formContent = document.getElementById('form-content');
    formContent.innerHTML = `
        <div class="form-group">
            <label class="form-label">New Password</label>
            <input type="password" class="form-input" id="reset-password" placeholder="••••••••">
        </div>
        <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-input" id="reset-confirm-password" placeholder="••••••••">
        </div>
        <button class="btn btn-primary btn-block" onclick="handleResetPassword('${email}')">Update Password</button>
    `;
}

function handleResetPassword(email) {
    const password = document.getElementById('reset-password').value;
    const confirmPassword = document.getElementById('reset-confirm-password').value;

    if (!password || !confirmPassword) {
        showAlert('Please fill in all fields', 'warning');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'danger');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters', 'warning');
        return;
    }

    // Update user password
    const user = appState.users.find(u => u.email === email);
    if (user) {
        user.password = password;
        user.updatedAt = new Date().toISOString();
        saveToLocalStorage();
        showAlert('Password updated successfully!', 'success');
        setTimeout(() => showSignInForm(), 1500);
    }
}

function logout() {
    appState.currentUser = null;
    appState.isLoggedIn = false;
    saveToLocalStorage();
    showAuthModal();
}

// ============================================================================
// MAIN APP DISPLAY
// ============================================================================

function showMainApp() {
    document.getElementById('auth-modal').classList.remove('active');
    updateUserDisplay();
    updateAdminNavVisibility();
    switchTab('home');
}

function updateUserDisplay() {
    if (appState.currentUser) {
        const initials = appState.currentUser.fullName
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase();
        
        document.getElementById('user-avatar-mini').textContent = initials;
        document.getElementById('user-name-mini').textContent = appState.currentUser.fullName;
        document.getElementById('user-role-mini').textContent = appState.currentUser.role === 'admin' ? 'Admin' : 'User';
    }
}

function updateAdminNavVisibility() {
    const adminNav = document.getElementById('admin-nav');
    if (appState.currentUser && appState.currentUser.role === 'admin') {
        adminNav.classList.remove('hidden');
    } else {
        adminNav.classList.add('hidden');
    }
}

function switchTab(tabName) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update page title
    const titles = {
        home: 'Home - Duties',
        profile: 'My Profile',
        chat: 'Chat & Communication',
        admin: 'Admin Dashboard'
    };
    document.getElementById('page-title').textContent = titles[tabName] || 'Home';

    appState.currentTab = tabName;

    // Load content
    const contentArea = document.getElementById('content-area');
    
    switch(tabName) {
        case 'home':
            loadHomeTab();
            break;
        case 'profile':
            loadProfileTab();
            break;
        case 'chat':
            loadChatTab();
            break;
        case 'admin':
            if (appState.currentUser && appState.currentUser.role === 'admin') {
                loadAdminTab();
            } else {
                contentArea.innerHTML = '<div class="alert alert-danger">Access denied. Admin only.</div>';
            }
            break;
    }
}

// ============================================================================
// HOME TAB - DUTY MANAGEMENT
// ============================================================================

function loadHomeTab() {
    const contentArea = document.getElementById('content-area');
    
    const openDuties = appState.duties.filter(d => d.status === 'open');
    const userSignups = appState.userSignups.filter(s => s.userId === appState.currentUser.id);

    let html = `
        <div class="tabs">
            <button class="tab active" onclick="switchHomeSubTab('available')">Available Duties</button>
            <button class="tab" onclick="switchHomeSubTab('my-signups')">My Signups</button>
        </div>

        <div id="available-duties-section">
            <h2 style="margin-bottom: 16px; color: var(--primary);">Available Duties</h2>
            ${openDuties.length === 0 ? 
                '<div class="alert alert-info">No duties available at the moment.</div>' :
                `<div class="grid grid-2">
                    ${openDuties.map(duty => `
                        <div class="card">
                            <div class="flex-between">
                                <div class="card-header">${escapeHtml(duty.name)}</div>
                                <span class="badge badge-open">Open</span>
                            </div>
                            <div style="font-size: 13px; color: var(--text-light); margin-bottom: 12px;">
                                <div>📅 ${new Date(duty.date).toLocaleDateString()}</div>
                                <div>⏰ ${duty.timeStart} - ${duty.timeEnd}</div>
                                <div>👥 ${duty.manpowerRequired} needed</div>
                                <div>📂 ${duty.type}</div>
                            </div>
                            <div style="margin-bottom: 12px;">
                                <small style="color: var(--text-light);">Signups: ${countDutySignups(duty.id)}/${duty.manpowerRequired}</small>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${(countDutySignups(duty.id) / duty.manpowerRequired) * 100}%"></div>
                                </div>
                            </div>
                            <button class="btn btn-primary btn-block" onclick="signUpForDuty('${duty.id}')">Sign Up</button>
                        </div>
                    `).join('')}
                </div>`
            }
        </div>

        <div id="my-signups-section" class="hidden">
            <h2 style="margin-bottom: 16px; color: var(--primary);">My Signups</h2>
            ${userSignups.length === 0 ? 
                '<div class="alert alert-info">You haven\'t signed up for any duties yet.</div>' :
                `<div class="grid grid-2">
                    ${userSignups.map(signup => {
                        const duty = appState.duties.find(d => d.id === signup.dutyId);
                        return `
                            <div class="card">
                                <div class="flex-between">
                                    <div class="card-header">${escapeHtml(duty.name)}</div>
                                    <span class="badge badge-${signup.status}">${capitalizeFirst(signup.status)}</span>
                                </div>
                                <div style="font-size: 13px; color: var(--text-light); margin-bottom: 12px;">
                                    <div>📅 ${new Date(duty.date).toLocaleDateString()}</div>
                                    <div>⏰ ${duty.timeStart} - ${duty.timeEnd}</div>
                                    <div>⏱️ Hours: ${signup.hoursEarned + (signup.extendedHours || 0)}</div>
                                </div>
                                ${signup.status === 'pending' ? `
                                    <button class="btn btn-danger btn-block" onclick="cancelSignup('${signup.id}')">Cancel Signup</button>
                                ` : signup.status === 'verified' ? `
                                    <button class="btn btn-secondary btn-block" onclick="requestCancelSignup('${signup.id}')">Request Cancellation</button>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>`
            }
        </div>
    `;

    contentArea.innerHTML = html;
}

function switchHomeSubTab(subTab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    document.getElementById('available-duties-section').classList.toggle('hidden', subTab !== 'available');
    document.getElementById('my-signups-section').classList.toggle('hidden', subTab !== 'my-signups');
}

function countDutySignups(dutyId) {
    return appState.userSignups.filter(s => s.dutyId === dutyId && s.status !== 'cancelled').length;
}

function signUpForDuty(dutyId) {
    const duty = appState.duties.find(d => d.id === dutyId);
    
    // Check if already signed up
    if (appState.userSignups.some(s => s.dutyId === dutyId && s.userId === appState.currentUser.id && s.status !== 'cancelled')) {
        showAlert('You already signed up for this duty', 'warning');
        return;
    }

    // Check if duty is full
    if (countDutySignups(dutyId) >= duty.manpowerRequired) {
        showAlert('This duty is now full', 'warning');
        return;
    }

    const signup = {
        id: generateId(),
        dutyId,
        userId: appState.currentUser.id,
        status: 'pending',
        hoursEarned: calculateHours(duty.timeStart, duty.timeEnd),
        extendedHours: 0,
        signupDate: new Date().toISOString(),
        verificationDate: null,
        completionDate: null
    };

    appState.userSignups.push(signup);
    saveToLocalStorage();
    showAlert('Signed up successfully! Waiting for admin verification.', 'success');
    loadHomeTab();
}

function cancelSignup(signupId) {
    const signup = appState.userSignups.find(s => s.id === signupId);
    if (signup && signup.status === 'pending') {
        signup.status = 'cancelled';
        saveToLocalStorage();
        showAlert('Signup cancelled', 'success');
        loadHomeTab();
    }
}

function requestCancelSignup(signupId) {
    showAlert('Cancellation request sent to admin', 'info');
}

// ============================================================================
// PROFILE TAB
// ============================================================================

function loadProfileTab() {
    const contentArea = document.getElementById('content-area');
    const user = appState.currentUser;
    
    const completedSignups = appState.userSignups.filter(s => s.userId === user.id && s.status === 'completed');
    const totalHours = completedSignups.reduce((sum, s) => sum + s.hoursEarned + (s.extendedHours || 0), 0);
    
    // Calculate minimum hours (excluding Compulsory Events)
    const minimumHours = completedSignups
        .filter(s => {
            const duty = appState.duties.find(d => d.id === s.dutyId);
            return duty && duty.type !== 'Compulsory Events';
        })
        .reduce((sum, s) => sum + s.hoursEarned + (s.extendedHours || 0), 0);

    // Get milestones
    const milestones = [];
    for (let i = 30; i <= totalHours; i += 10) {
        milestones.push(i);
    }

    const dutyHistory = completedSignups.map(signup => {
        const duty = appState.duties.find(d => d.id === signup.dutyId);
        return { duty, signup };
    });

    let html = `
        <div class="grid grid-3">
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">TOTAL HOURS</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--primary); margin-bottom: 8px;">${totalHours}</div>
                <div class="progress-bar">
                    <div class="progress-fill success" style="width: 100%"></div>
                </div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">MINIMUM HOURS</div>
                <div style="font-size: 32px; font-weight: 700; color: ${minimumHours >= 10 ? 'var(--success)' : 'var(--warning)'}; margin-bottom: 8px;">${minimumHours}</div>
                <div class="progress-bar">
                    <div class="progress-fill ${minimumHours >= 10 ? 'success' : 'warning'}" style="width: ${Math.min((minimumHours / 10) * 100, 100)}%"></div>
                </div>
                <small style="color: var(--text-light);">Target: 10 hours</small>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">DUTIES COMPLETED</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--primary);">${completedSignups.length}</div>
                <div style="margin-top: 12px;">
                    ${milestones.length > 0 ? `
                        <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">Milestones:</div>
                        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                            ${milestones.map(m => `<span class="badge" style="background: var(--accent); color: white;">🏆 ${m}h</span>`).join('')}
                        </div>
                    ` : '<small style="color: var(--text-light);">Keep going to unlock milestones!</small>'}
                </div>
            </div>
        </div>

        <div class="card" style="margin-top: 24px;">
            <div class="card-header">Profile Information</div>
            <div class="form-group">
                <label class="form-label">Full Name</label>
                <div style="padding: 10px; background: var(--neutral-100); border-radius: var(--border-radius);">${escapeHtml(user.fullName)}</div>
            </div>
            <div class="form-group">
                <label class="form-label">Email</label>
                <div style="padding: 10px; background: var(--neutral-100); border-radius: var(--border-radius);">${escapeHtml(user.email)}</div>
            </div>
            <div class="form-group">
                <label class="form-label">Role</label>
                <div style="padding: 10px; background: var(--neutral-100); border-radius: var(--border-radius);">${capitalizeFirst(user.role)}</div>
            </div>
            <div class="form-group">
                <label class="form-label">Account Status</label>
                <div style="padding: 10px; background: var(--neutral-100); border-radius: var(--border-radius);">
                    <span class="badge badge-${user.status}">${capitalizeFirst(user.status)}</span>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Member Since</label>
                <div style="padding: 10px; background: var(--neutral-100); border-radius: var(--border-radius);">${new Date(user.joinDate).toLocaleDateString()}</div>
            </div>
            <div class="form-group">
                <label class="form-label">Profile Picture</label>
                <div style="display: flex; gap: 12px; align-items: center;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--secondary); display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; font-weight: 700;">
                        ${user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <input type="file" accept="image/*" onchange="uploadProfilePicture(event)" style="flex: 1;">
                </div>
            </div>
        </div>

        <div class="card" style="margin-top: 24px;">
            <div class="card-header">Duty History</div>
            ${dutyHistory.length === 0 ? 
                '<div class="alert alert-info">No completed duties yet.</div>' :
                `<table class="table">
                    <thead>
                        <tr>
                            <th>Duty Name</th>
                            <th>Type</th>
                            <th>Date</th>
                            <th>Hours</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dutyHistory.map(({ duty, signup }) => `
                            <tr>
                                <td>${escapeHtml(duty.name)}</td>
                                <td>${duty.type}</td>
                                <td>${new Date(duty.date).toLocaleDateString()}</td>
                                <td>${signup.hoursEarned + (signup.extendedHours || 0)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>`
            }
        </div>
    `;

    contentArea.innerHTML = html;
}

function uploadProfilePicture(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            appState.currentUser.profilePicture = e.target.result;
            saveToLocalStorage();
            showAlert('Profile picture updated', 'success');
            loadProfileTab();
        };
        reader.readAsDataURL(file);
    }
}

function showUserProfile() {
    switchTab('profile');
}

// ============================================================================
// CHAT TAB
// ============================================================================

function loadChatTab() {
    const contentArea = document.getElementById('content-area');
    
    let html = `
        <div class="tabs">
            <button class="tab active" onclick="switchChatSubTab('announcements')">Announcements</button>
            <button class="tab" onclick="switchChatSubTab('direct')">Direct Messages</button>
            <button class="tab" onclick="switchChatSubTab('groups')">Groups</button>
        </div>

        <div id="announcements-section">
            <div style="margin-bottom: 16px;">
                <h3 style="margin-bottom: 12px;">Admin Announcements</h3>
                <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                    <input type="text" class="form-input" id="announcement-input" placeholder="View announcements..." style="flex: 1;" disabled>
                </div>
                <div id="announcements-list" style="max-height: 500px; overflow-y: auto;">
                    <!-- Announcements will be loaded here -->
                </div>
            </div>
        </div>

        <div id="direct-section" class="hidden">
            <div style="display: grid; grid-template-columns: 250px 1fr; gap: 16px; height: 600px;">
                <div style="border: 1px solid var(--neutral-200); border-radius: var(--border-radius); overflow: hidden; display: flex; flex-direction: column;">
                    <div style="padding: 12px; border-bottom: 1px solid var(--neutral-200);">
                        <input type="text" class="form-input" id="user-search" placeholder="Search users..." style="margin: 0;">
                    </div>
                    <div id="users-list" style="flex: 1; overflow-y: auto;">
                        <!-- Users will be loaded here -->
                    </div>
                </div>
                <div style="border: 1px solid var(--neutral-200); border-radius: var(--border-radius); display: flex; flex-direction: column;">
                    <div id="chat-area" style="flex: 1; overflow-y: auto; padding: 16px;">
                        <div class="alert alert-info">Select a user to start messaging</div>
                    </div>
                    <div style="padding: 12px; border-top: 1px solid var(--neutral-200); display: flex; gap: 8px;">
                        <input type="text" class="form-input" id="message-input" placeholder="Type a message..." style="margin: 0; flex: 1;">
                        <button class="btn btn-primary" onclick="sendMessage()" style="margin: 0;">Send</button>
                    </div>
                </div>
            </div>
        </div>

        <div id="groups-section" class="hidden">
            <div style="margin-bottom: 16px;">
                <button class="btn btn-primary" onclick="showCreateGroupModal()">Create Group</button>
            </div>
            <div id="groups-list">
                <!-- Groups will be loaded here -->
            </div>
        </div>
    `;

    contentArea.innerHTML = html;
    loadAnnouncementsList();
    loadUsersList();
    loadGroupsList();
}

function switchChatSubTab(subTab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    document.getElementById('announcements-section').classList.toggle('hidden', subTab !== 'announcements');
    document.getElementById('direct-section').classList.toggle('hidden', subTab !== 'direct');
    document.getElementById('groups-section').classList.toggle('hidden', subTab !== 'groups');
}

function loadAnnouncementsList() {
    const list = document.getElementById('announcements-list');
    const announcements = appState.messages.filter(m => m.messageType === 'announcement');

    if (announcements.length === 0) {
        list.innerHTML = '<div class="alert alert-info">No announcements yet.</div>';
    } else {
        list.innerHTML = announcements.map(msg => {
            const sender = appState.users.find(u => u.id === msg.senderId);
            return `
                <div class="card" style="margin-bottom: 12px;">
                    <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">
                        ${sender ? escapeHtml(sender.fullName) : 'Unknown'} • ${new Date(msg.timestamp).toLocaleString()}
                    </div>
                    <div>${escapeHtml(msg.content)}</div>
                </div>
            `;
        }).join('');
    }
}

function loadUsersList() {
    const list = document.getElementById('users-list');
    const otherUsers = appState.users.filter(u => u.id !== appState.currentUser.id && u.status === 'active');

    list.innerHTML = otherUsers.map(user => `
        <div class="nav-item" onclick="selectUserForChat('${user.id}')" style="border-left: none; padding: 12px; cursor: pointer; border-bottom: 1px solid var(--neutral-200);">
            <div style="display: flex; align-items: center; gap: 8px; width: 100%;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--secondary); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 600;">
                    ${user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(user.fullName)}</div>
                    <div style="font-size: 11px; opacity: 0.7;">${capitalizeFirst(user.role)}</div>
                </div>
            </div>
        </div>
    `).join('');
}

function selectUserForChat(userId) {
    const user = appState.users.find(u => u.id === userId);
    const chatArea = document.getElementById('chat-area');
    
    const userMessages = appState.messages.filter(m => 
        m.messageType === 'direct' && 
        ((m.senderId === appState.currentUser.id && m.recipientId === userId) ||
         (m.senderId === userId && m.recipientId === appState.currentUser.id))
    );

    chatArea.innerHTML = userMessages.map(msg => `
        <div style="margin-bottom: 12px; text-align: ${msg.senderId === appState.currentUser.id ? 'right' : 'left'};">
            <div style="display: inline-block; max-width: 70%; background: ${msg.senderId === appState.currentUser.id ? 'var(--secondary)' : 'var(--neutral-200)'}; color: ${msg.senderId === appState.currentUser.id ? 'white' : 'var(--text-dark)'}; padding: 8px 12px; border-radius: var(--border-radius);">
                ${escapeHtml(msg.content)}
            </div>
            <div style="font-size: 11px; color: var(--text-light); margin-top: 4px;">
                ${new Date(msg.timestamp).toLocaleTimeString()}
            </div>
        </div>
    `).join('');

    // Store selected user for sending messages
    window.selectedUserId = userId;

    // Scroll to bottom
    chatArea.scrollTop = chatArea.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById('message-input');
    const content = input.value.trim();

    if (!content || !window.selectedUserId) {
        return;
    }

    const message = {
        id: generateId(),
        senderId: appState.currentUser.id,
        recipientId: window.selectedUserId,
        content,
        messageType: 'direct',
        timestamp: new Date().toISOString(),
        isRead: false
    };

    appState.messages.push(message);
    saveToLocalStorage();
    input.value = '';
    selectUserForChat(window.selectedUserId);
}

function loadGroupsList() {
    const list = document.getElementById('groups-list');
    const userGroups = appState.groups.filter(g => g.members.includes(appState.currentUser.id));

    if (userGroups.length === 0) {
        list.innerHTML = '<div class="alert alert-info">You are not in any groups yet.</div>';
    } else {
        list.innerHTML = userGroups.map(group => `
            <div class="card" style="margin-bottom: 12px;">
                <div class="card-header">${escapeHtml(group.name)}</div>
                <div style="font-size: 13px; color: var(--text-light); margin-bottom: 12px;">
                    Members: ${group.members.length}
                </div>
                <button class="btn btn-secondary btn-block" onclick="openGroupChat('${group.id}')">Open Chat</button>
            </div>
        `).join('');
    }
}

function showCreateGroupModal() {
    showAlert('Group creation requires admin approval', 'info');
}

function openGroupChat(groupId) {
    showAlert('Group chat feature coming soon', 'info');
}

// ============================================================================
// ADMIN TAB
// ============================================================================

function loadAdminTab() {
    const contentArea = document.getElementById('content-area');

    let html = `
        <div class="tabs">
            <button class="tab active" onclick="switchAdminSubTab('dashboard')">Dashboard</button>
            <button class="tab" onclick="switchAdminSubTab('users')">Users</button>
            <button class="tab" onclick="switchAdminSubTab('duties')">Duties</button>
            <button class="tab" onclick="switchAdminSubTab('approvals')">Approvals</button>
        </div>

        <div id="dashboard-section">
            ${loadAdminDashboard()}
        </div>

        <div id="users-section" class="hidden">
            ${loadAdminUsers()}
        </div>

        <div id="duties-section" class="hidden">
            ${loadAdminDuties()}
        </div>

        <div id="approvals-section" class="hidden">
            ${loadAdminApprovals()}
        </div>
    `;

    contentArea.innerHTML = html;
}

function switchAdminSubTab(subTab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    document.getElementById('dashboard-section').classList.toggle('hidden', subTab !== 'dashboard');
    document.getElementById('users-section').classList.toggle('hidden', subTab !== 'users');
    document.getElementById('duties-section').classList.toggle('hidden', subTab !== 'duties');
    document.getElementById('approvals-section').classList.toggle('hidden', subTab !== 'approvals');
}

function loadAdminDashboard() {
    const totalDuties = appState.duties.length;
    const completedDuties = appState.duties.filter(d => d.status === 'completed').length;
    const totalUsers = appState.users.filter(u => u.status === 'active').length;
    const pendingApprovals = appState.users.filter(u => u.status === 'pending').length;
    const totalHoursDistributed = appState.userSignups
        .filter(s => s.status === 'completed')
        .reduce((sum, s) => sum + s.hoursEarned + (s.extendedHours || 0), 0);

    return `
        <div class="grid grid-3">
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">TOTAL DUTIES</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--primary);">${totalDuties}</div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">COMPLETED DUTIES</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--success);">${completedDuties}</div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">ACTIVE MEMBERS</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--primary);">${totalUsers}</div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">PENDING APPROVALS</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--accent);">${pendingApprovals}</div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">TOTAL HOURS DISTRIBUTED</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--secondary);">${totalHoursDistributed}</div>
            </div>
            <div class="card">
                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">PENDING VERIFICATIONS</div>
                <div style="font-size: 32px; font-weight: 700; color: var(--warning);">${appState.userSignups.filter(s => s.status === 'pending').length}</div>
            </div>
        </div>
    `;
}

function loadAdminUsers() {
    const activeUsers = appState.users.filter(u => u.status === 'active');

    return `
        <div class="card">
            <div class="card-header">Active Users</div>
            <table class="table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Total Hours</th>
                        <th>Min Hours</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${activeUsers.map(user => `
                        <tr>
                            <td>${escapeHtml(user.fullName)}</td>
                            <td>${escapeHtml(user.email)}</td>
                            <td>${capitalizeFirst(user.role)}</td>
                            <td>${user.totalHours}</td>
                            <td>${user.minimumHours}</td>
                            <td>
                                <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="promoteToAdmin('${user.id}')">Promote</button>
                                <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;" onclick="deactivateUser('${user.id}')">Deactivate</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function loadAdminDuties() {
    return `
        <button class="btn btn-primary" onclick="showCreateDutyModal()" style="margin-bottom: 16px;">Create New Duty</button>
        <div class="card">
            <div class="card-header">All Duties</div>
            <table class="table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Manpower</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${appState.duties.map(duty => `
                        <tr>
                            <td>${escapeHtml(duty.name)}</td>
                            <td>${new Date(duty.date).toLocaleDateString()}</td>
                            <td>${duty.type}</td>
                            <td>${countDutySignups(duty.id)}/${duty.manpowerRequired}</td>
                            <td><span class="badge badge-${duty.status}">${capitalizeFirst(duty.status)}</span></td>
                            <td>
                                <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;" onclick="editDuty('${duty.id}')">Edit</button>
                                <button class="btn btn-primary" style="padding: 6px 12px; font-size: 12px;" onclick="manageDutySignups('${duty.id}')">Manage</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function loadAdminApprovals() {
    const pendingUsers = appState.users.filter(u => u.status === 'pending');

    return `
        <div class="card">
            <div class="card-header">Pending User Approvals</div>
            ${pendingUsers.length === 0 ? 
                '<div class="alert alert-info">No pending approvals.</div>' :
                `<table class="table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Signup Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pendingUsers.map(user => `
                            <tr>
                                <td>${escapeHtml(user.fullName)}</td>
                                <td>${escapeHtml(user.email)}</td>
                                <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <button class="btn btn-success" style="padding: 6px 12px; font-size: 12px;" onclick="approveUser('${user.id}')">Approve</button>
                                    <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;" onclick="rejectUser('${user.id}')">Reject</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>`
            }
        </div>
    `;
}

function showCreateDutyModal() {
    const modal = document.getElementById('auth-modal');
    const content = modal.querySelector('.modal-content');
    
    content.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">Create New Duty</h2>
            <button class="modal-close" onclick="closeModal()">✕</button>
        </div>
        <div class="modal-body">
            <div class="form-group">
                <label class="form-label">Duty Name</label>
                <input type="text" class="form-input" id="duty-name" placeholder="e.g., Canteen Duty">
            </div>
            <div class="form-group">
                <label class="form-label">Date</label>
                <input type="date" class="form-input" id="duty-date">
            </div>
            <div class="form-group">
                <label class="form-label">Start Time</label>
                <input type="time" class="form-input" id="duty-start-time">
            </div>
            <div class="form-group">
                <label class="form-label">End Time</label>
                <input type="time" class="form-input" id="duty-end-time">
            </div>
            <div class="form-group">
                <label class="form-label">Duty Type</label>
                <select class="form-select" id="duty-type">
                    <option>Assigned Duty</option>
                    <option>Voluntary Duty</option>
                    <option>Compulsory Events</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Manpower Required</label>
                <input type="number" class="form-input" id="duty-manpower" min="1" value="5">
            </div>
            <div class="form-group">
                <label class="form-label">Description (Optional)</label>
                <textarea class="form-textarea" id="duty-description" placeholder="Additional details..."></textarea>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="createDuty()">Create Duty</button>
        </div>
    `;
    
    modal.classList.add('active');
}

function createDuty() {
    const name = document.getElementById('duty-name').value.trim();
    const date = document.getElementById('duty-date').value;
    const timeStart = document.getElementById('duty-start-time').value;
    const timeEnd = document.getElementById('duty-end-time').value;
    const type = document.getElementById('duty-type').value;
    const manpowerRequired = parseInt(document.getElementById('duty-manpower').value);
    const description = document.getElementById('duty-description').value.trim();

    if (!name || !date || !timeStart || !timeEnd) {
        showAlert('Please fill in all required fields', 'warning');
        return;
    }

    const duty = {
        id: generateId(),
        name,
        date,
        timeStart,
        timeEnd,
        type,
        manpowerRequired,
        description,
        status: 'open',
        createdBy: appState.currentUser.fullName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null
    };

    appState.duties.push(duty);
    saveToLocalStorage();
    closeModal();
    showAlert('Duty created successfully', 'success');
    loadAdminTab();
}

function manageDutySignups(dutyId) {
    const duty = appState.duties.find(d => d.id === dutyId);
    const signups = appState.userSignups.filter(s => s.dutyId === dutyId);

    const modal = document.getElementById('auth-modal');
    const content = modal.querySelector('.modal-content');
    
    content.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">Manage: ${escapeHtml(duty.name)}</h2>
            <button class="modal-close" onclick="closeModal()">✕</button>
        </div>
        <div class="modal-body">
            <div style="max-height: 400px; overflow-y: auto;">
                <table class="table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${signups.map(signup => {
                            const user = appState.users.find(u => u.id === signup.userId);
                            return `
                                <tr>
                                    <td>${escapeHtml(user.fullName)}</td>
                                    <td><span class="badge badge-${signup.status}">${capitalizeFirst(signup.status)}</span></td>
                                    <td>
                                        ${signup.status === 'pending' ? `
                                            <button class="btn btn-success" style="padding: 4px 8px; font-size: 11px;" onclick="verifySignup('${signup.id}')">Verify</button>
                                        ` : signup.status === 'verified' ? `
                                            <button class="btn btn-primary" style="padding: 4px 8px; font-size: 11px;" onclick="startDuty('${dutyId}')">Start Duty</button>
                                        ` : ''}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--neutral-200);">
                <label class="form-label">Duty Status</label>
                <select class="form-select" id="duty-status" value="${duty.status}">
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
                <label class="form-label" style="margin-top: 12px;">Extended Hours (Optional)</label>
                <input type="number" class="form-input" id="extended-hours" min="0" value="0" placeholder="Additional hours">
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" onclick="closeModal()">Close</button>
            <button class="btn btn-primary" onclick="updateDutyStatus('${dutyId}')">Update Status</button>
        </div>
    `;
    
    modal.classList.add('active');
}

function verifySignup(signupId) {
    const signup = appState.userSignups.find(s => s.id === signupId);
    signup.status = 'verified';
    signup.verificationDate = new Date().toISOString();
    saveToLocalStorage();
    showAlert('Signup verified', 'success');
}

function updateDutyStatus(dutyId) {
    const duty = appState.duties.find(d => d.id === dutyId);
    const newStatus = document.getElementById('duty-status').value;
    const extendedHours = parseInt(document.getElementById('extended-hours').value) || 0;

    duty.status = newStatus;
    duty.updatedAt = new Date().toISOString();

    if (newStatus === 'completed') {
        duty.completedAt = new Date().toISOString();
        
        // Update user signups
        const signups = appState.userSignups.filter(s => s.dutyId === dutyId && s.status === 'verified');
        signups.forEach(signup => {
            signup.status = 'completed';
            signup.completionDate = new Date().toISOString();
            signup.extendedHours = extendedHours;
            
            // Update user hours
            const user = appState.users.find(u => u.id === signup.userId);
            if (user) {
                user.totalHours += signup.hoursEarned + extendedHours;
                if (duty.type !== 'Compulsory Events') {
                    user.minimumHours += signup.hoursEarned + extendedHours;
                }
            }
        });
    }

    saveToLocalStorage();
    closeModal();
    showAlert('Duty status updated', 'success');
    loadAdminTab();
}

function approveUser(userId) {
    const user = appState.users.find(u => u.id === userId);
    user.status = 'active';
    user.updatedAt = new Date().toISOString();
    saveToLocalStorage();
    showAlert(`User ${user.fullName} approved! Confirmation email sent.`, 'success');
    loadAdminTab();
}

function rejectUser(userId) {
    const user = appState.users.find(u => u.id === userId);
    appState.users = appState.users.filter(u => u.id !== userId);
    saveToLocalStorage();
    showAlert('User rejected and removed', 'success');
    loadAdminTab();
}

function promoteToAdmin(userId) {
    const user = appState.users.find(u => u.id === userId);
    user.role = 'admin';
    user.updatedAt = new Date().toISOString();
    saveToLocalStorage();
    showAlert(`${user.fullName} promoted to admin`, 'success');
    loadAdminTab();
}

function deactivateUser(userId) {
    const user = appState.users.find(u => u.id === userId);
    user.status = 'inactive';
    user.updatedAt = new Date().toISOString();
    saveToLocalStorage();
    showAlert(`${user.fullName} deactivated`, 'success');
    loadAdminTab();
}

function editDuty(dutyId) {
    showAlert('Edit duty feature coming soon', 'info');
}

function startDuty(dutyId) {
    const duty = appState.duties.find(d => d.id === dutyId);
    duty.status = 'in_progress';
    saveToLocalStorage();
    showAlert('Duty started', 'success');
}

function closeModal() {
    document.getElementById('auth-modal').classList.remove('active');
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function calculateHours(startTime, endTime) {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startTotalMin = startHour * 60 + startMin;
    const endTotalMin = endHour * 60 + endMin;
    
    return (endTotalMin - startTotalMin) / 60;
}

function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 2000; max-width: 400px; animation: slideIn 0.3s ease;';
    alert.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer; font-size: 18px; margin-left: 12px;">×</button>
    `;
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// ============================================================================
// LOCAL STORAGE
// ============================================================================

function saveToLocalStorage() {
    localStorage.setItem('appState', JSON.stringify(appState));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('appState');
    if (saved) {
        const loaded = JSON.parse(saved);
        Object.assign(appState, loaded);
    }
}

function initializeSampleData() {
    // Create admin user
    const adminUser = {
        id: generateId(),
        email: 'admin@school.com',
        password: 'admin123',
        fullName: 'Admin Teacher',
        role: 'admin',
        status: 'active',
        profilePicture: null,
        totalHours: 0,
        minimumHours: 0,
        joinDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    appState.users.push(adminUser);

    // Create sample duties
    const today = new Date();
    const sampleDuties = [
        {
            id: generateId(),
            name: 'Canteen Duty',
            date: new Date(today.getTime() + 86400000).toISOString().split('T')[0],
            timeStart: '12:00',
            timeEnd: '13:00',
            type: 'Assigned Duty',
            manpowerRequired: 5,
            description: 'Help manage canteen operations',
            status: 'open',
            createdBy: 'Admin Teacher',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            completedAt: null
        },
        {
            id: generateId(),
            name: 'Library Duty',
            date: new Date(today.getTime() + 172800000).toISOString().split('T')[0],
            timeStart: '14:00',
            timeEnd: '15:30',
            type: 'Voluntary Duty',
            manpowerRequired: 3,
            description: 'Organize and manage library',
            status: 'open',
            createdBy: 'Admin Teacher',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            completedAt: null
        }
    ];

    appState.duties.push(...sampleDuties);

    // Create sample announcement
    const announcement = {
        id: generateId(),
        senderId: adminUser.id,
        content: 'Welcome to the Duty Hours Management System! Please sign up for duties and track your hours.',
        messageType: 'announcement',
        timestamp: new Date().toISOString(),
        isRead: false
    };

    appState.messages.push(announcement);

    saveToLocalStorage();
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
