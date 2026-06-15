// frontend/js/api.js
const API_URL = window.location.pathname.includes('/cvkuberkahsite') 
    ? '/cvkuberkahsite/backend/api' 
    : '/backend/api';

const api = {
    async request(endpoint, method = 'GET', data = null, isFormData = false) {
        const options = {
            method
        };
        
        if (data) {
            if (isFormData) {
                // If it is FormData, the browser will set the Content-Type automatically along with the boundary
                options.body = data;
            } else {
                options.headers = {
                    'Content-Type': 'application/json'
                };
                options.body = JSON.stringify(data);
            }
        }

        try {
            const response = await fetch(`${API_URL}/${endpoint}`, options);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error("API Request failed:", error);
            throw error;
        }
    },

    auth: {
        signup: (name, username, password) => api.request('auth.php?action=signup', 'POST', { name, username, password }),
        login: (username, password) => api.request('auth.php?action=login', 'POST', { username, password }),
        logout: () => api.request('auth.php?action=logout', 'GET'),
        check: () => api.request('auth.php?action=check', 'GET')
    },
    
    cv: {
        list: () => api.request('cv.php', 'GET'),
        get: (id) => api.request(`cv.php?id=${id}`, 'GET'),
        create: (formData) => api.request('cv.php', 'POST', formData, true)
    },
    
    admin: {
        stats: () => api.request('admin.php?action=stats', 'GET'),
        requests: () => api.request('admin.php?action=requests', 'GET'),
        verifyPayment: (id, status) => api.request('admin.php?action=verify_payment', 'POST', { id, status }),
        savePackage: (pkgData) => api.request('admin.php?action=save_package', 'POST', pkgData),
        deletePackage: (id) => api.request(`admin.php?action=delete_package&id=${id}`, 'GET'),
        saveTestimonial: (testData) => api.request('admin.php?action=save_testimonial', 'POST', testData),
        deleteTestimonial: (id) => api.request(`admin.php?action=delete_testimonial&id=${id}`, 'GET'),
        saveConfig: (configData) => api.request('admin.php?action=save_config', 'POST', configData),
        templates: () => api.request('admin.php?action=templates', 'GET'),
        saveTemplate: (formData) => api.request('admin.php?action=save_template', 'POST', formData, true),
        deleteTemplate: (id) => api.request(`admin.php?action=delete_template&id=${id}`, 'GET')
    },
    
    public: {
        fetch: () => api.request('public.php', 'GET')
    }
};
