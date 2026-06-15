// frontend/views/Auth.js
const Auth = {
    template: `
        <div class="auth-page">
            <div class="auth-container">
                <div class="auth-brand">
                    <router-link to="/" class="logo">
                        <span class="logo-accent">CV</span>Kuberkah
                    </router-link>
                    <p>Satu langkah lebih dekat dengan karir impian Anda.</p>
                </div>
                
                <div class="auth-card">
                    <!-- Tabs -->
                    <div class="auth-tabs">
                        <button class="tab-btn" :class="{ 'active': currentTab === 'signin' }" @click="switchTab('signin')">Sign In</button>
                        <button class="tab-btn" :class="{ 'active': currentTab === 'signup' }" @click="switchTab('signup')">Daftar</button>
                    </div>
                    
                    <!-- Alert Message -->
                    <div v-if="alertMsg" class="alert" :class="'alert-' + alertType">
                        {{ alertMsg }}
                    </div>

                    <!-- Sign In Form -->
                    <form v-if="currentTab === 'signin'" @submit.prevent="handleLogin" class="auth-form">
                        <div class="form-group">
                            <label for="login-username">Username</label>
                            <input type="text" id="login-username" v-model="login.username" placeholder="Masukkan username" required class="form-control">
                        </div>
                        
                        <div class="form-group">
                            <label for="login-password">Password</label>
                            <input type="password" id="login-password" v-model="login.password" placeholder="Masukkan password" required class="form-control">
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
                            <span v-if="loading">Loading...</span>
                            <span v-else>Masuk ke Akun</span>
                        </button>
                    </form>

                    <!-- Sign Up Form -->
                    <form v-else @submit.prevent="handleSignup" class="auth-form">
                        <div class="form-group">
                            <label for="reg-name">Nama Lengkap</label>
                            <input type="text" id="reg-name" v-model="signup.name" placeholder="Contoh: Budi Santoso" required class="form-control">
                        </div>

                        <div class="form-group">
                            <label for="reg-username">Username</label>
                            <input type="text" id="reg-username" v-model="signup.username" placeholder="Buat username unik" required class="form-control">
                        </div>
                        
                        <div class="form-group">
                            <label for="reg-password">Password</label>
                            <input type="password" id="reg-password" v-model="signup.password" placeholder="Buat password minimal 6 karakter" required class="form-control">
                        </div>
                        
                        <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
                            <span v-if="loading">Loading...</span>
                            <span v-else>Daftar Sekarang</span>
                        </button>
                    </form>
                    
                    <div class="auth-footer">
                        <p v-if="currentTab === 'signin'">Belum punya akun? <a href="#" @click.prevent="switchTab('signup')">Daftar di sini</a></p>
                        <p v-else>Sudah punya akun? <a href="#" @click.prevent="switchTab('signin')">Sign In di sini</a></p>
                        <router-link to="/" class="back-home">← Kembali ke Beranda</router-link>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            currentTab: 'signin',
            login: {
                username: '',
                password: ''
            },
            signup: {
                name: '',
                username: '',
                password: ''
            },
            alertMsg: '',
            alertType: 'error',
            loading: false
        };
    },
    created() {
        const tab = this.$route.query.tab;
        if (tab === 'signup') {
            this.currentTab = 'signup';
        }
    },
    methods: {
        switchTab(tab) {
            this.currentTab = tab;
            this.alertMsg = '';
        },
        handleLogin() {
            this.loading = true;
            this.alertMsg = '';
            
            api.auth.login(this.login.username, this.login.password).then(res => {
                this.loading = false;
                if (res.status === 'success') {
                    localStorage.setItem('user', JSON.stringify(res.user));
                    this.$root.currentUser = res.user;
                    
                    this.alertType = 'success';
                    this.alertMsg = 'Login berhasil! Mengalihkan...';
                    
                    setTimeout(() => {
                        const redirectPath = this.$route.query.redirect || '/';
                        if (res.user.role === 'admin') {
                            this.$router.push('/admin');
                        } else {
                            this.$router.push(redirectPath);
                        }
                    }, 1000);
                } else {
                    this.alertType = 'error';
                    this.alertMsg = res.message;
                }
            }).catch(err => {
                this.loading = false;
                this.alertType = 'error';
                this.alertMsg = 'Terjadi kesalahan sistem. Silakan coba lagi.';
                console.error(err);
            });
        },
        handleSignup() {
            if (this.signup.password.length < 6) {
                this.alertType = 'error';
                this.alertMsg = 'Password minimal 6 karakter.';
                return;
            }
            
            this.loading = true;
            this.alertMsg = '';
            
            api.auth.signup(this.signup.name, this.signup.username, this.signup.password).then(res => {
                this.loading = false;
                if (res.status === 'success') {
                    this.alertType = 'success';
                    this.alertMsg = res.message;
                    // Auto fill signin username and switch tab
                    this.login.username = this.signup.username;
                    setTimeout(() => {
                        this.switchTab('signin');
                        this.signup = { name: '', username: '', password: '' };
                    }, 1500);
                } else {
                    this.alertType = 'error';
                    this.alertMsg = res.message;
                }
            }).catch(err => {
                this.loading = false;
                this.alertType = 'error';
                this.alertMsg = 'Gagal mendaftar. Silakan coba lagi.';
                console.error(err);
            });
        }
    }
};
