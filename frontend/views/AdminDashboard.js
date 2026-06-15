// frontend/views/AdminDashboard.js
const AdminDashboard = {
    template: `
        <div class="admin-page">
            <!-- Navbar -->
            <nav class="navbar admin-navbar">
                <div class="nav-container">
                    <a href="index.html" class="logo">
                        <span class="logo-accent">CV</span>Kuberkah <span class="admin-badge">ADMIN</span>
                    </a>
                    <div class="nav-user-info">
                        <span class="user-welcome">Administrator: <strong>{{ user.name }}</strong></span>
                        <a href="index.html#/cv-creator" class="btn btn-secondary btn-sm">Creator CV</a>
                        <button id="admin-theme-toggle" class="btn-theme-toggle" @click="$root.toggleTheme()" :title="$root.theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'" aria-label="Toggle dark mode">
                            <span v-if="$root.theme === 'dark'">☀️</span>
                            <span v-else>🌙</span>
                        </button>
                        <button @click="logout" class="btn btn-outline btn-sm">Logout</button>
                    </div>
                </div>
            </nav>

            <div class="admin-layout">
                <!-- Sidebar -->
                <div class="admin-sidebar">
                    <button class="sidebar-tab-btn" :class="{ 'active': activeTab === 'stats' }" @click="switchTab('stats')">
                        📊 Ringkasan Keuangan
                    </button>
                    <button class="sidebar-tab-btn" :class="{ 'active': activeTab === 'requests' }" @click="switchTab('requests')">
                        📂 Request CV ({{ stats.pending_requests || 0 }} Pending)
                    </button>
                    <button class="sidebar-tab-btn" :class="{ 'active': activeTab === 'packages' }" @click="switchTab('packages')">
                        🏷️ Kelola Paket Harga
                    </button>
                    <button class="sidebar-tab-btn" :class="{ 'active': activeTab === 'testimonials' }" @click="switchTab('testimonials')">
                        💬 Kelola Testimoni
                    </button>

                    <button class="sidebar-tab-btn" :class="{ 'active': activeTab === 'config' }" @click="switchTab('config')">
                        ⚙️ Pengaturan Website
                    </button>
                </div>

                <!-- Content Area -->
                <div class="admin-content">
                    
                    <!-- Alert Message -->
                    <div v-if="adminAlert" class="alert" :class="'alert-' + adminAlertType">
                        {{ adminAlert }}
                    </div>

                    <!-- 1. STATS TAB -->
                    <div v-if="activeTab === 'stats'" class="tab-pane">
                        <div class="stats-cards-grid">
                            <div class="stats-card">
                                <div class="card-icon blue">💰</div>
                                <div class="card-info">
                                    <h3>Rp {{ formatRupiah(stats.total_revenue) }}</h3>
                                    <p>Total Pendapatan</p>
                                </div>
                            </div>
                            <div class="stats-card">
                                <div class="card-icon green">📅</div>
                                <div class="card-info">
                                    <h3>Rp {{ formatRupiah(stats.monthly_revenue) }}</h3>
                                    <p>Pendapatan Bulan Ini</p>
                                </div>
                            </div>
                            <div class="stats-card">
                                <div class="card-icon purple">📑</div>
                                <div class="card-info">
                                    <h3>{{ stats.total_requests }}</h3>
                                    <p>Total Request CV</p>
                                </div>
                            </div>
                            <div class="stats-card">
                                <div class="card-icon orange">⏳</div>
                                <div class="card-info">
                                    <h3>{{ stats.pending_requests }}</h3>
                                    <p>Menunggu Verifikasi</p>
                                </div>
                            </div>
                        </div>
                        
                        <div class="workspace-card mt-4">
                            <h3>Aksi Cepat Admin</h3>
                            <p>Gunakan menu navigasi sebelah kiri untuk mengelola konten dan melihat detail pesanan CV dari pelanggan secara real-time.</p>
                        </div>
                    </div>

                    <!-- 2. REQUEST CV TAB -->
                    <div v-if="activeTab === 'requests'" class="tab-pane">
                        <div class="workspace-card">
                            <div class="card-header-flex">
                                <h3>Daftar Request Pembuatan CV</h3>
                                <button @click="fetchRequests" class="btn btn-outline btn-sm">🔄 Refresh Data</button>
                            </div>
                            
                            <div v-if="loadingRequests" class="text-center p-5">
                                Loading request...
                            </div>
                            
                            <div v-else-if="requests.length === 0" class="text-center p-5">
                                Belum ada data request CV masuk.
                            </div>
                            
                            <div v-else class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Pelanggan</th>
                                            <th>Data Kontak</th>
                                            <th>Layanan / Paket</th>
                                            <th>Tanggal</th>
                                            <th>Status</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="req in requests" :key="req.id">
                                            <td>#{{ req.id }}</td>
                                            <td>
                                                <strong>{{ req.customer_name }}</strong><br>
                                                <small class="text-muted">(@{{ req.customer_username }})</small>
                                            </td>
                                            <td>
                                                📧 {{ req.email }}<br>
                                                📱 {{ req.no_hp }}
                                            </td>
                                            <td>
                                                <strong>{{ req.package_name }}</strong><br>
                                                Rp {{ formatRupiah(req.package_price) }}
                                            </td>
                                            <td>{{ formatDate(req.created_at) }}</td>
                                            <td>
                                                <button @click="togglePaymentStatus(req)" :class="req.status === 'verified' ? 'badge badge-success btn-badge' : 'badge badge-warning btn-badge'">
                                                    {{ req.status === 'verified' ? 'Verified' : 'Pending' }}
                                                </button>
                                            </td>
                                            <td>
                                                <div class="table-actions">
                                                    <button @click="viewCvDetail(req)" class="btn btn-sm btn-secondary">🔍 Detail</button>
                                                    <a :href="'https://wa.me/' + (req.no_hp.startsWith('0') ? '62' + req.no_hp.slice(1) : req.no_hp)" target="_blank" class="btn btn-sm btn-outline">💬 WA</a>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- 3. KELOLA PAKET TAB -->
                    <div v-if="activeTab === 'packages'" class="tab-pane">
                        <div class="workspace-card">
                            <div class="card-header-flex">
                                <h3>Kelola Pilihan Paket Layanan</h3>
                                <button @click="openPackageForm(null)" class="btn btn-primary btn-sm">+ Tambah Paket Baru</button>
                            </div>

                            <div class="table-responsive mt-3">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Nama Paket</th>
                                            <th>Harga</th>
                                            <th>Tipe</th>
                                            <th>Fitur</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="pkg in packages" :key="pkg.id">
                                            <td>
                                                <strong>{{ pkg.name }}</strong>
                                                <span v-if="parseInt(pkg.is_best_seller) === 1" class="badge badge-success" style="margin-left: 8px; display: inline-flex; align-items: center; gap: 4px;">🔥 Terlaris</span>
                                            </td>
                                            <td>Rp {{ formatRupiah(pkg.price) }}</td>
                                            <td>
                                                <span class="badge badge-neutral">{{ pkg.type.toUpperCase() }}</span>
                                            </td>
                                            <td>
                                                <ul class="td-features-list">
                                                    <li v-for="f in splitFeatures(pkg.features)">{{ f }}</li>
                                                </ul>
                                            </td>
                                            <td>
                                                <div class="table-actions">
                                                    <button @click="openPackageForm(pkg)" class="btn btn-sm btn-secondary">✏️ Edit</button>
                                                    <button @click="deletePackage(pkg.id)" class="btn btn-sm btn-remove">🗑️ Hapus</button>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- 4. KELOLA TESTIMONI TAB -->
                    <div v-if="activeTab === 'testimonials'" class="tab-pane">
                        <div class="workspace-card">
                            <div class="card-header-flex">
                                <h3>Kelola Testimoni Pelanggan</h3>
                                <button @click="openTestimonialForm(null)" class="btn btn-primary btn-sm">+ Tambah Testimoni</button>
                            </div>

                            <div class="table-responsive mt-3">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Nama</th>
                                            <th>Profesi / Role</th>
                                            <th>Konten Testimoni</th>
                                            <th>Rating</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="test in testimonials" :key="test.id">
                                            <td><strong>{{ test.name }}</strong></td>
                                            <td>{{ test.role }}</td>
                                            <td class="text-wrap">"{{ test.content }}"</td>
                                            <td>⭐ {{ test.rating }}/5</td>
                                            <td>
                                                <div class="table-actions">
                                                    <button @click="openTestimonialForm(test)" class="btn btn-sm btn-secondary">✏️ Edit</button>
                                                    <button @click="deleteTestimonial(test.id)" class="btn btn-sm btn-remove">🗑️ Hapus</button>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- 5. CONFIG WEBSITE TAB -->
                    <div v-if="activeTab === 'config'" class="tab-pane">
                        <div class="workspace-card">
                            <h3>Pengaturan Profil Perusahaan & Admin</h3>
                            <p class="subtitle">Sesuaikan data company profile yang tampil pada halaman landing depan.</p>
                            
                            <form @submit.prevent="saveConfigs" class="form-configs mt-4">
                                <div class="form-group">
                                    <label>Nama Perusahaan / Website</label>
                                    <input type="text" v-model="config.company_name" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>No. WhatsApp Penerima Verifikasi Pembayaran (Gunakan kode negara tanpa +, contoh: 6281234567890)</label>
                                    <input type="text" v-model="config.whatsapp_admin" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Tentang Kami (About Us)</label>
                                    <textarea v-model="config.about_us" rows="4" class="form-control" required></textarea>
                                </div>
                                <div class="form-group">
                                    <label>Alamat Kantor</label>
                                    <input type="text" v-model="config.company_address" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label>Email Dukungan</label>
                                    <input type="email" v-model="config.company_email" class="form-control" required>
                                </div>
                                
                                <button type="submit" class="btn btn-primary mt-3" :disabled="savingConfig">
                                    <span v-if="savingConfig">Menyimpan...</span>
                                    <span v-else>💾 Simpan Pengaturan</span>
                                </button>
                            </form>
                        </div>
                    </div>



                </div>
            </div>

            <!-- MODAL: VIEW CV DETAIL -->
            <div v-if="showDetailModal" class="modal-backdrop">
                <div class="modal-card modal-lg">
                    <div class="modal-header">
                        <h4>📄 Detail CV ATS #{{ selectedRequest.id }} ({{ selectedRequest.nama }})</h4>
                        <button @click="showDetailModal = false" class="btn-close">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="cv-detail-grid">
                            
                            <!-- Sidebar profile info -->
                            <div class="cv-profile-sidebar">
                                <div class="profile-avatar-wrapper text-center">
                                    <img v-if="selectedRequest.foto" :src="'/cvkuberkahsite/backend/' + selectedRequest.foto" alt="Foto Profil" class="avatar-large">
                                    <div v-else class="avatar-large-placeholder">No Photo</div>
                                </div>
                                <div class="profile-details-list mt-3">
                                    <p><strong>Nama:</strong> {{ selectedRequest.nama }}</p>
                                    <p><strong>Email:</strong> {{ selectedRequest.email }}</p>
                                    <p><strong>No HP:</strong> {{ selectedRequest.no_hp }}</p>
                                    <p><strong>LinkedIn:</strong> <a v-if="selectedRequest.linkedin" :href="selectedRequest.linkedin" target="_blank">{{ selectedRequest.linkedin }}</a><span v-else>-</span></p>
                                    <p><strong>Alamat:</strong> {{ selectedRequest.alamat }}</p>
                                </div>
                                <hr>
                                <div class="payment-control mt-3">
                                    <p><strong>Status Pembayaran:</strong></p>
                                    <span :class="selectedRequest.status === 'verified' ? 'badge badge-success' : 'badge badge-warning'">
                                        {{ selectedRequest.status === 'verified' ? 'Verified' : 'Pending' }}
                                    </span>
                                    <button @click="togglePaymentStatus(selectedRequest)" class="btn btn-outline btn-block btn-sm mt-3">
                                        {{ selectedRequest.status === 'verified' ? 'Ubah ke Pending' : 'Verifikasi Pembayaran' }}
                                    </button>
                                </div>
                            </div>
                            
                            <!-- Main CV detail contents -->
                            <div class="cv-content-detail">
                                <div class="detail-section">
                                    <h5>TENTANG SAYA / PROFIL RINGKAS</h5>
                                    <p class="summary-text">{{ selectedRequest.tentang_saya }}</p>
                                </div>
                                <hr>
                                <div class="detail-section">
                                    <h5>RIWAYAT PENDIDIKAN</h5>
                                    <ul>
                                        <li v-for="(edu, idx) in selectedRequest.pendidikan" :key="idx" class="detail-list-item">
                                            <strong>{{ edu.jurusan }}</strong> - {{ edu.institusi }} ({{ edu.periode }})
                                        </li>
                                    </ul>
                                </div>
                                <hr>
                                <div class="detail-section">
                                    <h5>PENGALAMAN KERJA</h5>
                                    <div v-for="(job, idx) in selectedRequest.pengalaman_kerja" :key="idx" class="detail-list-item">
                                        <strong>{{ job.role }}</strong> di {{ job.kantor }} ({{ job.periode }})
                                        <p class="job-jobdesk-preview">{{ job.jobdesk }}</p>
                                    </div>
                                </div>
                                <hr>
                                <div class="detail-section">
                                    <h5>PENGALAMAN ORGANISASI</h5>
                                    <div v-for="(org, idx) in selectedRequest.organisasi" :key="idx" class="detail-list-item">
                                        <strong>{{ org.role }}</strong> di {{ org.nama_organisasi }} ({{ org.periode }})
                                        <p class="job-jobdesk-preview">{{ org.jobdesk }}</p>
                                    </div>
                                </div>
                                <hr>
                                <div class="detail-section">
                                    <h5>KEAHLIAN (SKILLS)</h5>
                                    <p><strong>Hard Skills:</strong> {{ selectedRequest.hard_skill }}</p>
                                    <p><strong>Soft Skills:</strong> {{ selectedRequest.soft_skill }}</p>
                                </div>
                                <hr>
                                <div class="detail-section" v-if="selectedRequest.sertifikat && selectedRequest.sertifikat.length > 0">
                                    <h5>SERTIFIKASI</h5>
                                    <ul>
                                        <li v-for="(cert, idx) in selectedRequest.sertifikat" :key="idx">{{ cert }}</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MODAL: ADD/EDIT PACKAGE -->
            <div v-if="showPackageModal" class="modal-backdrop">
                <div class="modal-card">
                    <div class="modal-header">
                        <h4>{{ packageForm.id ? '✏️ Edit Paket Layanan' : '🏷️ Tambah Paket Baru' }}</h4>
                        <button @click="showPackageModal = false" class="btn-close">×</button>
                    </div>
                    <form @submit.prevent="savePackage">
                        <div class="modal-body">
                            <div class="form-group">
                                <label>Nama Paket</label>
                                <input type="text" v-model="packageForm.name" class="form-control" required placeholder="Contoh: Paket CV ATS Premium">
                            </div>
                            <div class="form-group">
                                <label>Harga (Rupiah)</label>
                                <input type="number" v-model="packageForm.price" class="form-control" required placeholder="Contoh: 45000">
                            </div>
                            <div class="form-group">
                                <label>Tipe Paket</label>
                                <select v-model="packageForm.type" class="form-control" required>
                                    <option value="cv">CV ATS Only</option>
                                    <option value="surat_lamaran">Surat Lamaran Only</option>
                                    <option value="bundle">Bundle (CV + Surat Lamaran)</option>
                                </select>
                            </div>
                            <div class="form-group checkbox-group" style="margin: 1rem 0;">
                                <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600;">
                                    <input type="checkbox" v-model="packageForm.is_best_seller" :true-value="1" :false-value="0" style="width: auto; cursor: pointer;">
                                    Tandai sebagai Paket Terlaris (Best Seller)
                                </label>
                            </div>
                            <div class="form-group">
                                <label>Fitur / Deskripsi Paket (Pisahkan setiap fitur dengan baris baru / Enter)</label>
                                <textarea v-model="packageForm.features" rows="5" class="form-control" required placeholder="Fitur 1&#10;Fitur 2&#10;Fitur 3"></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" @click="showPackageModal = false" class="btn btn-outline btn-sm">Batal</button>
                            <button type="submit" class="btn btn-primary btn-sm">Simpan Paket</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- MODAL: ADD/EDIT TESTIMONIAL -->
            <div v-if="showTestimonialModal" class="modal-backdrop">
                <div class="modal-card">
                    <div class="modal-header">
                        <h4>{{ testimonialForm.id ? '✏️ Edit Testimoni' : '💬 Tambah Testimoni Baru' }}</h4>
                        <button @click="showTestimonialModal = false" class="btn-close">×</button>
                    </div>
                    <form @submit.prevent="saveTestimonial">
                        <div class="modal-body">
                            <div class="form-group">
                                <label>Nama Customer</label>
                                <input type="text" v-model="testimonialForm.name" class="form-control" required placeholder="Contoh: Siti Rahma">
                            </div>
                            <div class="form-group">
                                <label>Pekerjaan / Bidang (e.g. Fresh Graduate IT)</label>
                                <input type="text" v-model="testimonialForm.role" class="form-control" required placeholder="Contoh: Fresh Graduate UI">
                            </div>
                            <div class="form-group">
                                <label>Rating Bintang (1 - 5)</label>
                                <input type="number" v-model="testimonialForm.rating" min="1" max="5" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label>Isi Ulasan / Review</label>
                                <textarea v-model="testimonialForm.content" rows="4" class="form-control" required placeholder="Masukkan isi testimoni..."></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" @click="showTestimonialModal = false" class="btn btn-outline btn-sm">Batal</button>
                            <button type="submit" class="btn btn-primary btn-sm">Simpan Testimoni</button>
                        </div>
                    </form>
                </div>
            </div>


        </div>
    `,
    data() {
        return {
            user: {},
            activeTab: 'stats',
            stats: {},
            requests: [],
            packages: [],
            testimonials: [],
            config: {
                company_name: '',
                whatsapp_admin: '',
                about_us: '',
                company_address: '',
                company_email: ''
            },
            

            
            // Alerts
            adminAlert: '',
            adminAlertType: 'error',
            
            // Loaders
            loadingRequests: false,
            savingConfig: false,
            
            // Request detail view modal
            showDetailModal: false,
            selectedRequest: {},
            
            // Package edit/create modal
            showPackageModal: false,
            packageForm: {
                id: null,
                name: '',
                price: '',
                features: '',
                type: 'cv',
                is_best_seller: 0
            },
            
            // Testimonial edit/create modal
            showTestimonialModal: false,
            testimonialForm: {
                id: null,
                name: '',
                role: '',
                rating: 5,
                content: ''
            }
        };
    },
    created() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            this.user = JSON.parse(userStr);
        }
        this.fetchStats();
        this.fetchPublicConfigs(); // Loaded from public fetch to populate settings fields
    },
    methods: {
        switchTab(tab) {
            this.activeTab = tab;
            this.adminAlert = '';
            
            if (tab === 'stats') {
                this.fetchStats();
            } else if (tab === 'requests') {
                this.fetchRequests();
            } else if (tab === 'packages' || tab === 'testimonials') {
                this.fetchPublicConfigs();

            }
        },
        fetchStats() {
            api.admin.stats().then(res => {
                if (res.status === 'success') {
                    this.stats = res.data;
                }
            }).catch(err => {
                console.error(err);
            });
        },
        fetchRequests() {
            this.loadingRequests = true;
            api.admin.requests().then(res => {
                this.loadingRequests = false;
                if (res.status === 'success') {
                    this.requests = res.data;
                }
            }).catch(() => {
                this.loadingRequests = false;
            });
        },
        fetchPublicConfigs() {
            api.public.fetch().then(res => {
                if (res.status === 'success') {
                    this.packages = res.packages;
                    this.testimonials = res.testimonials;
                    
                    // Assign settings fields
                    const cfg = res.company_profile;
                    this.config.company_name = cfg.company_name || '';
                    this.config.whatsapp_admin = cfg.whatsapp_admin || '';
                    this.config.about_us = cfg.about_us || '';
                    this.config.company_address = cfg.company_address || '';
                    this.config.company_email = cfg.company_email || '';
                }
            });
        },
        // Toggle CV payment verified status
        togglePaymentStatus(req) {
            const nextStatus = req.status === 'verified' ? 'pending' : 'verified';
            api.admin.verifyPayment(req.id, nextStatus).then(res => {
                if (res.status === 'success') {
                    this.adminAlertType = 'success';
                    this.adminAlert = `Status CV #${req.id} berhasil diubah ke ${nextStatus}!`;
                    
                    // Sync values in the active requests list without reloading entire table
                    req.status = nextStatus;
                    if (this.selectedRequest && this.selectedRequest.id === req.id) {
                        this.selectedRequest.status = nextStatus;
                    }
                    
                    this.fetchStats(); // Update counters
                } else {
                    this.adminAlertType = 'error';
                    this.adminAlert = res.message;
                }
            }).catch(() => {
                this.adminAlertType = 'error';
                this.adminAlert = 'Gagal memperbarui status pembayaran.';
            });
        },
        // View CV Detail Modal
        viewCvDetail(req) {
            this.selectedRequest = req;
            this.showDetailModal = true;
        },
        // Packages management CRUD
        openPackageForm(pkg) {
            if (pkg) {
                // Edit mode
                this.packageForm.id = pkg.id;
                this.packageForm.name = pkg.name;
                this.packageForm.price = parseInt(pkg.price);
                this.packageForm.features = pkg.features;
                this.packageForm.type = pkg.type;
                this.packageForm.is_best_seller = parseInt(pkg.is_best_seller) || 0;
            } else {
                // Create mode
                this.packageForm = { id: null, name: '', price: '', features: '', type: 'cv', is_best_seller: 0 };
            }
            this.showPackageModal = true;
        },
        savePackage() {
            api.admin.savePackage(this.packageForm).then(res => {
                if (res.status === 'success') {
                    this.showPackageModal = false;
                    this.adminAlertType = 'success';
                    this.adminAlert = 'Paket layanan berhasil disimpan!';
                    this.fetchPublicConfigs(); // Sync
                } else {
                    this.adminAlertType = 'error';
                    this.adminAlert = res.message;
                }
            });
        },
        deletePackage(pkgId) {
            if (confirm('Apakah Anda yakin ingin menghapus paket layanan ini?')) {
                api.admin.deletePackage(pkgId).then(res => {
                    if (res.status === 'success') {
                        this.adminAlertType = 'success';
                        this.adminAlert = 'Paket layanan berhasil dihapus!';
                        this.fetchPublicConfigs(); // Sync
                    }
                });
            }
        },
        // Testimonials management CRUD
        openTestimonialForm(test) {
            if (test) {
                this.testimonialForm.id = test.id;
                this.testimonialForm.name = test.name;
                this.testimonialForm.role = test.role;
                this.testimonialForm.rating = parseInt(test.rating);
                this.testimonialForm.content = test.content;
            } else {
                this.testimonialForm = { id: null, name: '', role: '', rating: 5, content: '' };
            }
            this.showTestimonialModal = true;
        },
        saveTestimonial() {
            api.admin.saveTestimonial(this.testimonialForm).then(res => {
                if (res.status === 'success') {
                    this.showTestimonialModal = false;
                    this.adminAlertType = 'success';
                    this.adminAlert = 'Testimoni berhasil disimpan!';
                    this.fetchPublicConfigs(); // Sync
                } else {
                    this.adminAlertType = 'error';
                    this.adminAlert = res.message;
                }
            });
        },
        deleteTestimonial(testId) {
            if (confirm('Apakah Anda yakin ingin menghapus testimoni ini?')) {
                api.admin.deleteTestimonial(testId).then(res => {
                    if (res.status === 'success') {
                        this.adminAlertType = 'success';
                        this.adminAlert = 'Testimoni berhasil dihapus!';
                        this.fetchPublicConfigs(); // Sync
                    }
                });
            }
        },
        // Settings Configurations SAVE
        saveConfigs() {
            this.savingConfig = true;
            this.adminAlert = '';
            
            api.admin.saveConfig(this.config).then(res => {
                this.savingConfig = false;
                if (res.status === 'success') {
                    this.adminAlertType = 'success';
                    this.adminAlert = 'Pengaturan website berhasil diperbarui!';
                    this.fetchPublicConfigs(); // Sync
                } else {
                    this.adminAlertType = 'error';
                    this.adminAlert = res.message;
                }
            }).catch(() => {
                this.savingConfig = false;
                this.adminAlertType = 'error';
                this.adminAlert = 'Terjadi kesalahan saat menyimpan pengaturan.';
            });
        },
        // Formatting Helpers
        formatRupiah(num) {
            if (!num) return '0';
            return parseFloat(num).toLocaleString('id-ID');
        },
        splitFeatures(featStr) {
            if (!featStr) return [];
            return featStr.split('\n').filter(f => f.trim().length > 0);
        },
        formatDate(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        },

        logout() {
            api.auth.logout().then(() => {
                localStorage.removeItem('user');
                this.$root.currentUser = null;
                this.$router.push({ name: 'admin-login' });
            });
        }
    }
};
