// frontend/views/AdminLogin.js
const AdminLogin = {
    template: `
        <div class="admin-login-page">
            <div class="admin-login-split-container">
                <!-- Left Column: Visual & Brand -->
                <div class="admin-login-visual">
                    <div class="visual-brand">
                        <div class="logo">
                            <span class="logo-accent">CV</span>Kuberkah <span class="admin-badge">ADMIN</span>
                        </div>
                        <p class="visual-subtitle">Sistem Portal Administrator & Kelola Layanan</p>
                    </div>
                    <div class="visual-image-wrapper">
                        <img src="frontend/images/admin_illustration.png" alt="Admin Dashboard Portal" class="admin-visual-img">
                    </div>
                    <div class="visual-footer">
                        <p>&copy; 2026 CV Kuberkah Admin Console.</p>
                    </div>
                </div>

                <!-- Right Column: Login Form -->
                <div class="admin-login-form-wrapper">
                    <div class="admin-login-card">
                        <h3 class="login-title">Sign In Admin</h3>
                        <p class="login-subtitle">Masukkan detail kredensial Anda untuk mengakses dashboard manajemen.</p>
                        
                        <div v-if="alertMsg" class="alert" :class="'alert-' + alertType">
                            {{ alertMsg }}
                        </div>

                        <form @submit.prevent="handleAdminLogin">
                            <div class="form-group">
                                <label>Username Admin</label>
                                <div class="input-with-icon">
                                    <span class="input-icon">👤</span>
                                    <input type="text" v-model="username" class="form-control" placeholder="Masukkan username" required autofocus>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label>Password</label>
                                <div class="input-with-icon">
                                    <span class="input-icon">🔒</span>
                                    <input type="password" v-model="password" class="form-control" placeholder="Masukkan password" required>
                                </div>
                            </div>
                            
                            <button type="submit" class="btn btn-secondary btn-block mt-4" :disabled="loading">
                                <span v-if="loading">Mengautentikasi...</span>
                                <span v-else>Masuk ke Dashboard ➔</span>
                            </button>
                        </form>
                        
                        <div class="text-center mt-4">
                            <a href="index.html" class="back-home-admin">← Kembali ke Portal Pelanggan</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            username: '',
            password: '',
            alertMsg: '',
            alertType: 'error',
            loading: false
        };
    },
    methods: {
        handleAdminLogin() {
            this.loading = true;
            this.alertMsg = '';
            
            api.auth.login(this.username, this.password).then(res => {
                this.loading = false;
                if (res.status === 'success') {
                    if (res.user.role !== 'admin') {
                        this.alertType = 'error';
                        this.alertMsg = 'Akses ditolak. Akun Anda bukan Administrator.';
                        api.auth.logout(); // Clear session
                        return;
                    }
                    
                    localStorage.setItem('user', JSON.stringify(res.user));
                    this.alertType = 'success';
                    this.alertMsg = 'Login Berhasil! Mengalihkan ke Dashboard...';
                    
                    setTimeout(() => {
                        this.$router.push('/dashboard');
                    }, 1000);
                } else {
                    this.alertType = 'error';
                    this.alertMsg = res.message;
                }
            }).catch(err => {
                this.loading = false;
                this.alertType = 'error';
                this.alertMsg = 'Terjadi kesalahan sistem.';
                console.error(err);
            });
        }
    }
};
