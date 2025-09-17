// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Offline mode flag
let OFFLINE_MODE = false;

// API Client Class
class BuldhanaAPI {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('token');
  }

  // Set authorization token
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  // Get authorization headers
  getHeaders(contentType = 'application/json') {
    const headers = {};
    
    if (contentType) {
      headers['Content-Type'] = contentType;
    }
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  // Generic API request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(options.contentType),
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      // Reset offline mode on successful request
      OFFLINE_MODE = false;
      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      
      // Check if it's a network error (backend not running)
      if (error.message.includes('fetch') || error.name === 'TypeError') {
        OFFLINE_MODE = true;
        console.warn('Backend appears to be offline. Some features may not work.');
      }
      
      throw error;
    }
  }

  // Auth methods
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async login(credentials) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    if (response.token) {
      this.setToken(response.token);
    }
    
    return response;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.setToken(null);
    }
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updateProfile(userData) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  async changePassword(passwordData) {
    return this.request('/auth/password', {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
  }

  // Complaints methods
  async getComplaints(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      return this.request(`/complaints${queryString ? '?' + queryString : ''}`);
    } catch (error) {
      // Return mock data if backend is offline
      if (OFFLINE_MODE) {
        return {
          success: true,
          total: 150,
          count: 10,
          pages: 15,
          currentPage: 1,
          data: []
        };
      }
      throw error;
    }
  }

  async getComplaint(id) {
    return this.request(`/complaints/${id}`);
  }

  async createComplaint(complaintData) {
    return this.request('/complaints', {
      method: 'POST',
      body: JSON.stringify(complaintData)
    });
  }

  async updateComplaint(id, complaintData) {
    return this.request(`/complaints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(complaintData)
    });
  }

  async deleteComplaint(id) {
    return this.request(`/complaints/${id}`, {
      method: 'DELETE'
    });
  }

  async updateComplaintStatus(id, status, comment) {
    return this.request(`/complaints/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, comment })
    });
  }

  async addComplaintComment(id, message, isPublic = true) {
    return this.request(`/complaints/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ message, isPublic })
    });
  }

  async rateComplaint(id, score, feedback) {
    return this.request(`/complaints/${id}/rate`, {
      method: 'POST',
      body: JSON.stringify({ score, feedback })
    });
  }

  // File upload methods
  async uploadFiles(files) {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return this.request('/uploads/complaint', {
      method: 'POST',
      contentType: null, // Let browser set content-type for FormData
      body: formData
    });
  }

  async uploadSingleFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    return this.request('/uploads/single', {
      method: 'POST',
      contentType: null,
      body: formData
    });
  }

  async deleteFile(filename) {
    return this.request(`/uploads/${filename}`, {
      method: 'DELETE'
    });
  }

  // Admin methods
  async getAdminDashboard() {
    return this.request('/admin/dashboard');
  }

  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/admin/users${queryString ? '?' + queryString : ''}`);
  }

  async createOfficer(officerData) {
    return this.request('/admin/officers', {
      method: 'POST',
      body: JSON.stringify(officerData)
    });
  }

  async updateUserStatus(userId, isActive) {
    return this.request(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive })
    });
  }

  async getComplaintStats(filters = {}) {
    const queryString = new URLSearchParams(filters).toString();
    return this.request(`/complaints/stats/overview${queryString ? '?' + queryString : ''}`);
  }

  // User methods
  async getUserProfile(userId) {
    return this.request(`/users/${userId}`);
  }

  async getUserComplaints(userId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/users/${userId}/complaints${queryString ? '?' + queryString : ''}`);
  }

  async getOfficers() {
    return this.request('/users/officers');
  }
}

// UI Helper Functions
class UIHelper {
  static showLoading(element, text = 'Loading...') {
    if (typeof element === 'string') {
      element = document.getElementById(element);
    }
    if (element) {
      element.innerHTML = `
        <div class="loading-spinner">
          <div class="spinner"></div>
          <span>${text}</span>
        </div>
      `;
    }
  }

  static hideLoading(element) {
    if (typeof element === 'string') {
      element = document.getElementById(element);
    }
    if (element) {
      element.innerHTML = '';
    }
  }

  static showError(element, message, type = 'error') {
    if (typeof element === 'string') {
      element = document.getElementById(element);
    }
    if (element) {
      element.innerHTML = `
        <div class="alert alert-${type}">
          <i class="icon-${type}"></i>
          <span>${message}</span>
        </div>
      `;
    }
  }

  static showSuccess(element, message) {
    this.showError(element, message, 'success');
  }

  static clearMessage(element) {
    if (typeof element === 'string') {
      element = document.getElementById(element);
    }
    if (element) {
      element.innerHTML = '';
    }
  }

  static formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static getStatusBadge(status) {
    const statusClasses = {
      'registered': 'badge-primary',
      'acknowledged': 'badge-info',
      'in-progress': 'badge-warning',
      'resolved': 'badge-success',
      'closed': 'badge-secondary',
      'reopened': 'badge-danger'
    };
    
    return `<span class="badge ${statusClasses[status] || 'badge-secondary'}">${status.toUpperCase()}</span>`;
  }

  static getPriorityBadge(priority) {
    const priorityClasses = {
      'low': 'badge-secondary',
      'medium': 'badge-info',
      'high': 'badge-warning',
      'critical': 'badge-danger'
    };
    
    return `<span class="badge ${priorityClasses[priority] || 'badge-secondary'}">${priority.toUpperCase()}</span>`;
  }

  static createPagination(currentPage, totalPages, onPageClick) {
    if (totalPages <= 1) return '';

    let pagination = '<div class="pagination">';
    
    // Previous button
    if (currentPage > 1) {
      pagination += `<button class="page-btn" onclick="${onPageClick}(${currentPage - 1})">Previous</button>`;
    }

    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    if (startPage > 1) {
      pagination += `<button class="page-btn" onclick="${onPageClick}(1)">1</button>`;
      if (startPage > 2) pagination += '<span class="page-dots">...</span>';
    }

    for (let i = startPage; i <= endPage; i++) {
      pagination += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="${onPageClick}(${i})">${i}</button>`;
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pagination += '<span class="page-dots">...</span>';
      pagination += `<button class="page-btn" onclick="${onPageClick}(${totalPages})">${totalPages}</button>`;
    }

    // Next button
    if (currentPage < totalPages) {
      pagination += `<button class="page-btn" onclick="${onPageClick}(${currentPage + 1})">Next</button>`;
    }

    pagination += '</div>';
    return pagination;
  }
}

// Form Validation Helper
class FormValidator {
  static validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  static validatePhone(phone) {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone);
  }

  static validatePassword(password) {
    return password.length >= 6;
  }

  static validateRequired(value) {
    return value && value.trim().length > 0;
  }

  static validateForm(formData, rules) {
    const errors = {};

    for (const field in rules) {
      const value = formData[field];
      const fieldRules = rules[field];

      for (const rule of fieldRules) {
        if (rule.type === 'required' && !this.validateRequired(value)) {
          errors[field] = rule.message || `${field} is required`;
          break;
        }
        if (rule.type === 'email' && value && !this.validateEmail(value)) {
          errors[field] = rule.message || 'Invalid email format';
          break;
        }
        if (rule.type === 'phone' && value && !this.validatePhone(value)) {
          errors[field] = rule.message || 'Invalid phone number format';
          break;
        }
        if (rule.type === 'password' && value && !this.validatePassword(value)) {
          errors[field] = rule.message || 'Password must be at least 6 characters';
          break;
        }
        if (rule.type === 'minLength' && value && value.length < rule.value) {
          errors[field] = rule.message || `Minimum ${rule.value} characters required`;
          break;
        }
        if (rule.type === 'maxLength' && value && value.length > rule.value) {
          errors[field] = rule.message || `Maximum ${rule.value} characters allowed`;
          break;
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  static displayErrors(errors, formElement) {
    // Clear previous errors
    const errorElements = formElement.querySelectorAll('.error-message');
    errorElements.forEach(el => el.remove());

    // Display new errors
    for (const field in errors) {
      const input = formElement.querySelector(`[name="${field}"], #${field}`);
      if (input) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = errors[field];
        input.parentNode.insertBefore(errorDiv, input.nextSibling);
        input.classList.add('error');
      }
    }
  }

  static clearErrors(formElement) {
    const errorElements = formElement.querySelectorAll('.error-message');
    errorElements.forEach(el => el.remove());
    
    const inputElements = formElement.querySelectorAll('.error');
    inputElements.forEach(el => el.classList.remove('error'));
  }
}

// Initialize API instance
const api = new BuldhanaAPI();

// Authentication helper functions
const auth = {
  isLoggedIn() {
    return !!localStorage.getItem('token');
  },

  getUser() {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  },

  setUser(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
  },

  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async checkAuth() {
    if (!this.isLoggedIn()) return false;
    
    try {
      const response = await api.getMe();
      this.setUser(response.data);
      return true;
    } catch (error) {
      this.clearAuth();
      return false;
    }
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  requireRole(role) {
    const user = this.getUser();
    if (!user || user.role !== role) {
      alert('Access denied. Insufficient permissions.');
      return false;
    }
    return true;
  }
};

// Utility functions
const utils = {
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  getLocationFromBrowser() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  },

  copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  },

  downloadFile(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { BuldhanaAPI, UIHelper, FormValidator, auth, utils };
}
