class ReferralSystem {
  constructor() {
    this.apiBase = '/api';
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadUsers();
    this.updateStats();
  }

  bindEvents() {
    const form = document.getElementById('registrationForm');
    form.addEventListener('submit', (e) => this.handleRegistration(e));

    const refreshBtn = document.getElementById('refreshBtn');
    refreshBtn.addEventListener('click', () => this.loadUsers());

    const inputs = form.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearFieldError(input));
    });
  }

  async handleRegistration(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    if (!this.validateForm(data)) {
      return;
    }

    const registerBtn = document.getElementById('registerBtn');
    const btnText = registerBtn.querySelector('.btn-text');
    const btnLoader = registerBtn.querySelector('.btn-loader');

    registerBtn.disabled = true;
    registerBtn.classList.add('loading');

    try {
      const response = await fetch(`${this.apiBase}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok) {
        this.showMessage(result.message, 'success');
        form.reset();
        await this.loadUsers();
        this.updateStats();

        document.querySelector('.users-section').scrollIntoView({
          behavior: 'smooth'
        });
      } else {
        this.showMessage(result.error || 'Registration failed', 'error');
      }
    } catch (error) {
      console.error('Registration error:', error);
      this.showMessage('Network error. Please try again.', 'error');
    } finally {
      registerBtn.disabled = false;
      registerBtn.classList.remove('loading');
    }
  }

  validateForm(data) {
    let isValid = true;
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Name is required');
      isValid = false;
    }

    if (!data.email || data.email.trim().length === 0) {
      errors.push('Email is required');
      isValid = false;
    } else if (!this.isValidEmail(data.email)) {
      errors.push('Please enter a valid email address');
      isValid = false;
    }

    if (!isValid) {
      this.showMessage(errors.join('. '), 'error');
    }

    return isValid;
  }

  validateField(input) {
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';

    switch (input.name) {
      case 'name':
        if (!value) {
          errorMessage = 'Name is required';
          isValid = false;
        }
        break;
      case 'email':
        if (!value) {
          errorMessage = 'Email is required';
          isValid = false;
        } else if (!this.isValidEmail(value)) {
          errorMessage = 'Please enter a valid email';
          isValid = false;
        }
        break;
    }

    this.setFieldValidation(input, isValid, errorMessage);
    return isValid;
  }

  setFieldValidation(input, isValid, message) {
    const formGroup = input.parentElement;

    if (existingError) {
      existingError.remove();
    }

    if (!isValid) {
      input.style.borderColor = 'var(--error)';

      const errorDiv = document.createElement('small');
      errorDiv.className = 'field-error';
      errorDiv.style.color = 'var(--error)';
      errorDiv.textContent = message;
      formGroup.appendChild(errorDiv);
    } else {
      input.style.borderColor = '';
    }
  }

  clearFieldError(input) {
    input.style.borderColor = '';
    const formGroup = input.parentElement;
    const existingError = formGroup.querySelector('.field-error');
    if (existingError) {
      existingError.remove();
    }
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async loadUsers() {
    const usersGrid = document.getElementById('usersGrid');

    try {
      usersGrid.innerHTML = `
                <div class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading users...</p>
                </div>
            `;

      const response = await fetch(`${this.apiBase}/users`);

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const users = await response.json();
      this.renderUsers(users);
      this.updateStats();

    } catch (error) {
      console.error('Error loading users:', error);
      usersGrid.innerHTML = `
                <div class="empty-state">
                    <p>Failed to load users. Please try again.</p>
                    <button class="btn-secondary" onclick="referralSystem.loadUsers()">Retry</button>
                </div>
            `;
    }
  }

  renderUsers(users) {
    const usersGrid = document.getElementById('usersGrid');

    if (users.length === 0) {
      usersGrid.innerHTML = `
                <div class="empty-state">
                    <p>No users found. Be the first to join!</p>
                </div>
            `;
      return;
    }

    const sortedUsers = users.sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }
      return a.name.localeCompare(b.name);
    });

    usersGrid.innerHTML = sortedUsers.map(user => `
            <div class="user-card" onclick="referralSystem.copyReferralCode('${user.referralCode}', '${user.name}')">
                <div class="user-info">
                    <div class="user-details">
                        <h3>${this.escapeHtml(user.name)}</h3>
                        <p>${this.escapeHtml(user.email)}</p>
                    </div>
                    <div class="user-stats">
                        <div class="referral-code" title="Click to copy referral code">${user.referralCode}</div>
                        <div class="points">${user.points} points</div>
                    </div>
                </div>
            </div>
        `).join('');
  }

  async copyReferralCode(code, userName) {
    try {
      await navigator.clipboard.writeText(code);
      this.showMessage(`Copied ${userName}'s referral code: ${code}`, 'success');
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      this.showMessage(`Copied ${userName}'s referral code: ${code}`, 'success');
    }
  }

  updateStats() {
    fetch(`${this.apiBase}/users`)
      .then(response => response.json())
      .then(users => {
        const totalUsers = document.getElementById('totalUsers');
        totalUsers.textContent = users.length;

        // Add animation
        totalUsers.style.transform = 'scale(1.1)';
        setTimeout(() => {
          totalUsers.style.transform = 'scale(1)';
        }, 200);
      })
      .catch(error => {
        console.error('Error updating stats:', error);
      });
  }

  showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type} show`;

    setTimeout(() => {
      messageDiv.classList.remove('show');
    }, 5000);

    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.referralSystem = new ReferralSystem();
});

document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
  buttons.forEach(button => {
    button.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: scale(0);
                animation: ripple 0.6s linear;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
            `;

      this.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  const style = document.createElement('style');
  style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        .btn-primary, .btn-secondary {
            position: relative;
            overflow: hidden;
        }
    `;
  document.head.appendChild(style);

  const logo = document.querySelector('.logo h1');
  if (logo) {
    logo.addEventListener('mouseenter', () => {
      logo.style.animation = 'float 2s ease-in-out infinite';
    });

    logo.addEventListener('mouseleave', () => {
      logo.style.animation = '';
    });
  }

  const floatStyle = document.createElement('style');
  floatStyle.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
    `;
  document.head.appendChild(floatStyle);

  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;
    document.body.style.backgroundPosition = `center ${rate}px`;
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});
