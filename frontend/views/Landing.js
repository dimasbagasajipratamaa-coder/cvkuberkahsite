// frontend/views/Landing.js
const Landing = {
    template: `
        <div class="landing-page">
            <!-- Navigation -->
            <nav class="navbar">
                <div class="nav-container">
                    <router-link to="/" class="logo">
                        <span class="logo-accent">CV</span>Kuberkah
                    </router-link>
                    
                    <div class="nav-links" :class="{ 'active': mobileMenuOpen }">
                        <a href="#about" @click="closeMenu">Tentang Kami</a>
                        <a href="#templates" @click="closeMenu">Template CV & Surat</a>
                        <a href="#pricing" @click="closeMenu">Paket & Harga</a>
                        <a href="#testimonials" @click="closeMenu">Testimoni</a>
                        
                        <div class="nav-auth-buttons">
                            <template v-if="user">
                                <a v-if="user.role === 'admin'" href="admin.html" class="btn btn-secondary">Dashboard Admin</a>
                                <router-link v-else to="/cv-creator" class="btn btn-primary">Buat CV Sekarang</router-link>
                                <button @click="logout" class="btn btn-outline">Logout</button>
                            </template>
                            <template v-else>
                                <router-link to="/auth" class="btn btn-outline">Sign In</router-link>
                                <router-link to="/auth?tab=signup" class="btn btn-primary">Daftar</router-link>
                            </template>
                        </div>
                    </div>
                    
                    <!-- Dark / Light Mode Toggle -->
                    <button id="theme-toggle-btn" class="btn-theme-toggle" @click="$root.toggleTheme()" :title="$root.theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'" aria-label="Toggle dark mode">
                        <span v-if="$root.theme === 'dark'">☀️</span>
                        <span v-else>🌙</span>
                    </button>

                    <button class="mobile-toggle" @click="mobileMenuOpen = !mobileMenuOpen">
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </nav>

            <!-- Hero Section -->
            <header class="hero-section">
                <div class="hero-container">
                    <div class="hero-content">
                        <div class="badge">🔥 #1 Layanan Pembuat CV ATS Indonesia</div>
                        <h1>Bangun Karir Impianmu Dengan <span>CV ATS Professional</span></h1>
                        <p>Buat CV ramah sistem ATS (Applicant Tracking System) dan Surat Lamaran Kerja standar HRD secara instan. Terbukti meningkatkan peluang panggilan interview hingga 3x lipat!</p>
                        
                        <div class="hero-actions">
                            <router-link to="/cv-creator" class="btn btn-primary btn-lg">Buat CV Sekarang</router-link>
                            <a href="#pricing" class="btn btn-secondary btn-lg">Lihat Pilihan Paket</a>
                        </div>
                        
                        <div class="hero-stats">
                            <div class="stat-item">
                                <h3>10k+</h3>
                                <p>CV Sukses Dibuat</p>
                            </div>
                            <div class="stat-item">
                                <h3>98%</h3>
                                <p>Tingkat Lolos ATS</p>
                            </div>
                            <div class="stat-item">
                                <h3>24/7</h3>
                                <p>Auto Chat Admin</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="hero-image-container">
                        <img src="frontend/images/hero_illustration.png" alt="CV ATS Builder Illustration" class="hero-main-img">
                        <div class="hero-preview-card floating-preview">
                            <div class="card-header">
                                <span class="dot red"></span>
                                <span class="dot yellow"></span>
                                <span class="dot green"></span>
                                <span class="title-bar">Preview Template ATS Standard</span>
                            </div>
                            <div class="card-body-preview">
                                <div class="preview-name">Budi Santoso</div>
                                <div class="preview-title">Software Engineer</div>
                                <hr>
                                <div class="preview-section-title">PENGALAMAN KERJA</div>
                                <div class="preview-job-item">
                                    <div class="job-meta"><strong>Junior Developer</strong> - PT Maju Mundur</div>
                                    <div class="job-desc">• Mengembangkan web app dengan Vue & PHP</div>
                                </div>
                            </div>
                        </div>
                        <div class="floating-accent-1"></div>
                        <div class="floating-accent-2"></div>
                    </div>
                </div>
            </header>

            <!-- Company Profile / About Section -->
            <section id="about" class="section about-section">
                <div class="container">
                    <div class="section-header">
                        <h2>Tentang {{ companyProfile.company_name || 'CV Kuberkah' }}</h2>
                        <div class="header-divider"></div>
                        <p class="section-subtitle">Solusi digital terbaik untuk persiapan karir profesional Anda.</p>
                    </div>
                    
                    <div class="about-grid">
                        <div class="about-info">
                            <h3>Membantu Menembus Sistem Rekrutmen Modern</h3>
                            <p>{{ companyProfile.about_us || 'Kami membantu para pencari kerja mendapatkan karir impian mereka melalui penyusunan CV ATS-Friendly dan Surat Lamaran Kerja profesional. Kami memastikan CV Anda terbaca dengan baik oleh sistem rekrutmen modern (ATS) dan menarik perhatian HRD.' }}</p>
                            
                            <ul class="features-list">
                                <li>
                                    <span class="icon-check">✓</span>
                                    <div>
                                        <strong>Optimasi Keyword ATS</strong>
                                        <p>CV didesain khusus agar dibaca dengan skor tinggi oleh software pemilah CV HRD.</p>
                                    </div>
                                </li>
                                <li>
                                    <span class="icon-check">✓</span>
                                    <div>
                                        <strong>Surat Lamaran Custom</strong>
                                        <p>Dilengkapi template surat lamaran yang persuasif untuk meyakinkan rekruter.</p>
                                    </div>
                                </li>
                                <li>
                                    <span class="icon-check">✓</span>
                                    <div>
                                        <strong>Verifikasi Instan WhatsApp</strong>
                                        <p>Sistem verifikasi auto-chat admin WA memudahkan download CV seketika setelah pembayaran.</p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                        
                        <div class="about-details-card">
                            <h4>Hubungi Kami</h4>
                            <div class="detail-item">
                                <span class="detail-icon">📍</span>
                                <div>
                                    <h5>Alamat Kantor</h5>
                                    <p>{{ companyProfile.company_address || 'Jl. Sukses Selalu No. 99, Jakarta Selatan' }}</p>
                                </div>
                            </div>
                            <div class="detail-item">
                                <span class="detail-icon">📧</span>
                                <div>
                                    <h5>Email Dukungan</h5>
                                    <p>{{ companyProfile.company_email || 'support@cvkuberkah.com' }}</p>
                                </div>
                            </div>
                            <div class="detail-item">
                                <span class="detail-icon">💬</span>
                                <div>
                                    <h5>WhatsApp Admin</h5>
                                    <p>+{{ companyProfile.whatsapp_admin || '6281234567890' }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Templates Showcase Section -->
            <section id="templates" class="section templates-section">
                <div class="container">
                    <div class="section-header">
                        <h2>Contoh Template Professional</h2>
                        <div class="header-divider"></div>
                        <p class="section-subtitle">Pilih gaya template yang sesuai dengan industri karir target Anda.</p>
                    </div>
                    
                    <div class="templates-grid">
                        <!-- Template 1: ATS Classic -->
                        <div class="template-card">
                            <div class="template-img-holder classical-ats">
                                <div class="ats-preview-layout">
                                    <div class="line title"></div>
                                    <div class="line subtitle"></div>
                                    <div class="line text short"></div>
                                    <div class="line heading"></div>
                                    <div class="line text long"></div>
                                    <div class="line text long"></div>
                                    <div class="line heading"></div>
                                    <div class="line text long"></div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>Template CV ATS Standard (Classic)</h3>
                                <p>Sangat ideal untuk posisi di bidang Korporat, Finansial, Hukum, dan Administrasi. Desain clean 1 kolom.</p>
                                <span class="badge badge-success">Sangat Direkomendasikan</span>
                            </div>
                        </div>

                        <!-- Template 2: ATS Modern -->
                        <div class="template-card">
                            <div class="template-img-holder modern-ats">
                                <div class="ats-preview-layout split">
                                    <div class="col col-left">
                                        <div class="avatar-placeholder"></div>
                                        <div class="line text-sm"></div>
                                        <div class="line text-sm"></div>
                                        <div class="line text-sm"></div>
                                    </div>
                                    <div class="col col-right">
                                        <div class="line title"></div>
                                        <div class="line text short"></div>
                                        <div class="line heading"></div>
                                        <div class="line text long"></div>
                                        <div class="line text long"></div>
                                    </div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>Template CV ATS Premium (Modern)</h3>
                                <p>Gaya kontemporer dengan penataan 2 kolom (atau 1 kolom dengan sidebar kontak). Cocok untuk IT, Agensi, dan Marketing.</p>
                                <span class="badge badge-accent">Populer</span>
                            </div>
                        </div>

                        <!-- Template 3: Surat Lamaran -->
                        <div class="template-card">
                            <div class="template-img-holder cover-letter">
                                <div class="cover-letter-preview-layout">
                                    <div class="line text-sm right"></div>
                                    <div class="line text-sm"></div>
                                    <div class="line text-sm"></div>
                                    <div class="line title short"></div>
                                    <div class="line text long"></div>
                                    <div class="line text long"></div>
                                    <div class="line text long"></div>
                                    <div class="line text short"></div>
                                    <div class="line text-sm right"></div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>Surat Lamaran Kerja Formal</h3>
                                <p>Draft surat lamaran yang persuasif, formal, dan disesuaikan dengan bidang kerja target. Bikin HRD terpikat.</p>
                                <span class="badge badge-neutral">Pelengkap CV</span>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            <!-- Pricing Section -->
            <section id="pricing" class="section pricing-section">
                <div class="container">
                    <div class="section-header">
                        <h2>Pilihan Paket CV & Surat Lamaran</h2>
                        <div class="header-divider"></div>
                        <p class="section-subtitle">Investasi kecil untuk kesuksesan karir jangka panjang Anda. Harga terjangkau dengan hasil premium.</p>
                    </div>
                    
                    <div class="pricing-grid">
                        <div v-for="pkg in packages" :key="pkg.id" class="pricing-card" :class="{ 'featured': parseInt(pkg.is_best_seller) === 1 }">
                            <div v-if="parseInt(pkg.is_best_seller) === 1" class="pricing-featured-badge">Terlaris 🔥</div>
                            <h3>{{ pkg.name }}</h3>
                            <div class="pricing-price">
                                <span class="currency">Rp</span>
                                <span class="amount">{{ formatRupiah(pkg.price) }}</span>
                            </div>
                            
                            <hr>
                            
                            <ul class="pricing-features">
                                <li v-for="feat in splitFeatures(pkg.features)">{{ feat }}</li>
                            </ul>
                            
                            <button @click="selectPackage(pkg.id)" class="btn btn-block" :class="parseInt(pkg.is_best_seller) === 1 ? 'btn-primary' : 'btn-outline'">
                                Pilih Paket Ini
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Testimonials Section -->
            <section id="testimonials" class="section testimonials-section">
                <div class="container">
                    <div class="section-header">
                        <h2>Apa Kata Mereka Yang Sudah Sukses?</h2>
                        <div class="header-divider"></div>
                        <p class="section-subtitle">Telah dipercaya oleh ribuan fresh graduate dan profesional di seluruh Indonesia.</p>
                    </div>
                    
                    <div class="testimonials-grid">
                        <div v-for="test in testimonials" :key="test.id" class="testimonial-card">
                            <div class="rating-stars">
                                <span v-for="i in 5" class="star" :class="{ 'filled': i <= test.rating }">★</span>
                            </div>
                            <p class="testimonial-content">"{{ test.content }}"</p>
                            <div class="testimonial-author">
                                <div class="author-avatar">{{ test.name.charAt(0) }}</div>
                                <div class="author-info">
                                    <h4>{{ test.name }}</h4>
                                    <p>{{ test.role }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Footer -->
            <footer class="footer">
                <div class="footer-container">
                    <div class="footer-brand">
                        <router-link to="/" class="logo">
                            <span class="logo-accent">CV</span>Kuberkah
                        </router-link>
                        <p>Penyedia jasa pembuatan CV ATS-Friendly dan Surat Lamaran Kerja instan dengan hasil review berkualitas tinggi dan profesional.</p>
                    </div>
                    
                    <div class="footer-links">
                        <h4>Navigasi</h4>
                        <a href="#about">Tentang Kami</a>
                        <a href="#templates">Template</a>
                        <a href="#pricing">Paket & Harga</a>
                        <a href="#testimonials">Testimoni</a>
                    </div>
                    
                    <div class="footer-contact">
                        <h4>Hubungi Kami</h4>
                        <p>📍 {{ companyProfile.company_address || 'Jl. Sukses Selalu No. 99, Jakarta Selatan' }}</p>
                        <p>📧 {{ companyProfile.company_email || 'support@cvkuberkah.com' }}</p>
                        <p>💬 +{{ companyProfile.whatsapp_admin || '6281234567890' }}</p>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2026 {{ companyProfile.company_name || 'CV Kuberkah' }}. All rights reserved.</p>
                </div>
            </footer>
        </div>
    `,
    data() {
        return {
            user: null,
            packages: [],
            testimonials: [],
            companyProfile: {},
            cvTemplates: [],
            mobileMenuOpen: false
        };
    },
    created() {
        this.fetchPublicData();
        const userStr = localStorage.getItem('user');
        if (userStr) {
            this.user = JSON.parse(userStr);
        }
    },
    methods: {
        fetchPublicData() {
            api.public.fetch().then(res => {
                if (res.status === 'success') {
                    this.packages = res.packages;
                    this.testimonials = res.testimonials;
                    this.companyProfile = res.company_profile;
                    this.cvTemplates = res.cv_templates || [];
                }
            }).catch(err => {
                console.error("Gagal memuat data public:", err);
            });
        },
        splitFeatures(featStr) {
            if (!featStr) return [];
            return featStr.split('\n').filter(f => f.trim().length > 0);
        },
        formatRupiah(num) {
            return parseFloat(num).toLocaleString('id-ID');
        },
        selectPackage(packageId) {
            if (this.user) {
                this.$router.push({ name: 'cv-creator', query: { package_id: packageId } });
            } else {
                this.$router.push({ name: 'auth', query: { redirect: `/cv-creator?package_id=${packageId}` } });
            }
        },
        logout() {
            api.auth.logout().then(() => {
                localStorage.removeItem('user');
                this.user = null;
                this.$root.currentUser = null;
                this.$router.push({ name: 'landing' });
            });
        },
        closeMenu() {
            this.mobileMenuOpen = false;
        }
    }
};
