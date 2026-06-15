// frontend/views/CvCreator.js
const CvCreator = {
    template: `
        <div class="cv-creator-page">
            <!-- Navbar -->
            <nav class="navbar dashboard-navbar">
                <div class="nav-container">
                    <router-link to="/" class="logo">
                        <span class="logo-accent">CV</span>Kuberkah
                    </router-link>
                    <div class="nav-user-info">
                        <span class="user-welcome">Halo, <strong>{{ user.name }}</strong></span>
                        <router-link v-if="user.role === 'admin'" to="/admin" class="btn btn-secondary btn-sm">Panel Admin</router-link>
                        <button id="cv-theme-toggle" class="btn-theme-toggle" @click="$root.toggleTheme()" :title="$root.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'" aria-label="Toggle dark mode">
                            <span v-if="$root.theme === 'dark'">☀️</span>
                            <span v-else>🌙</span>
                        </button>
                        <button @click="logout" class="btn btn-outline btn-sm">Logout</button>
                    </div>
                </div>
            </nav>

            <div class="creator-layout" :class="'tab-' + activeWorkspaceTab">
                <!-- Sidebar / Workspace Navigation -->
                <div class="creator-sidebar">
                    <button class="sidebar-tab-btn" :class="{ 'active': activeWorkspaceTab === 'form' }" @click="activeWorkspaceTab = 'form'">
                        📝 Buat / Edit CV
                    </button>
                    <button class="sidebar-tab-btn mobile-preview-tab" :class="{ 'active': activeWorkspaceTab === 'preview' }" @click="activeWorkspaceTab = 'preview'">
                        👁️ Preview Live
                    </button>
                    <button class="sidebar-tab-btn" :class="{ 'active': activeWorkspaceTab === 'history' }" @click="activeWorkspaceTab = 'history'">
                        ⏳ Riwayat & Pembayaran
                    </button>
                </div>

                <!-- Main Content Area -->
                <div class="creator-content">
                    
                    <!-- 1. FORM WORKSPACE -->
                    <div v-show="activeWorkspaceTab === 'form'" class="form-workspace">
                        <div class="workspace-card">
                            <h2>Formulir Data CV ATS</h2>
                            <p class="subtitle">Lengkapi formulir di bawah ini dengan data asli untuk menghasilkan CV ATS-Friendly.</p>
                            
                            <!-- Alert -->
                            <div v-if="formAlert" class="alert" :class="'alert-' + formAlertType">
                                {{ formAlert }}
                            </div>

                            <!-- ACCORDION -->
                            <div class="accordion">
                                
                                <!-- Step 1: Informasi Kontak -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 1 }">
                                    <div class="accordion-header" @click="toggleStep(1)">
                                        <span class="step-num">1</span>
                                        <span>Data Diri & Kontak</span>
                                        <span class="chevron">{{ activeStep === 1 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div class="form-row">
                                            <div class="form-group col-6">
                                                <label>Nama Lengkap <span class="required">*</span></label>
                                                <input type="text" v-model="cvForm.nama" placeholder="Contoh: Budi Santoso" class="form-control" required>
                                            </div>
                                            <div class="form-group col-6">
                                                <label>Email <span class="required">*</span></label>
                                                <input type="email" v-model="cvForm.email" placeholder="Contoh: budi@email.com" class="form-control" required>
                                            </div>
                                        </div>
                                        <div class="form-row">
                                            <div class="form-group col-6">
                                                <label>No. HP (WhatsApp) <span class="required">*</span></label>
                                                <input type="text" v-model="cvForm.no_hp" placeholder="Contoh: 081234567890" class="form-control" required>
                                            </div>
                                            <div class="form-group col-6">
                                                <label>Link LinkedIn (Optional)</label>
                                                <input type="url" v-model="cvForm.linkedin" placeholder="Contoh: linkedin.com/in/budisantoso" class="form-control">
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <label>Alamat Tinggal <span class="required">*</span></label>
                                            <textarea v-model="cvForm.alamat" placeholder="Contoh: Jl. Merdeka No. 10, Jakarta Selatan" rows="2" class="form-control" required></textarea>
                                        </div>
                                        <div class="form-group">
                                            <label>Foto Profil (Optional)</label>
                                            <div class="file-upload-wrapper">
                                                <input type="file" ref="fotoInput" @change="handleFotoUpload" accept="image/*" class="file-input-hidden" id="foto-file">
                                                <label for="foto-file" class="btn btn-outline btn-sm">Pilih Foto</label>
                                                <span class="file-name">{{ selectedFileName || 'Tidak ada file dipilih' }}</span>
                                                <button v-if="selectedFileName" type="button" @click="clearFoto" class="btn-clear-file">Hapus</button>
                                            </div>
                                            <small class="form-help">Format: JPG, JPEG, PNG. Maksimal 2MB. Foto bersifat opsional untuk CV ATS.</small>
                                        </div>
                                    </div>
                                </div>

                                <!-- Step 2: Tentang Saya -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 2 }">
                                    <div class="accordion-header" @click="toggleStep(2)">
                                        <span class="step-num">2</span>
                                        <span>Tentang Saya (Ringkasan Profesional)</span>
                                        <span class="chevron">{{ activeStep === 2 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div class="helper-box">
                                            <h5>💡 Ringkasan yang baik menjelaskan:</h5>
                                            <ol>
                                                <li>Lulusan dari mana / status pendidikan</li>
                                                <li>Minat karir di bidang apa</li>
                                                <li>Pengalaman apa saja yang dimiliki</li>
                                                <li>Skill utama / keahlian yang dikuasai</li>
                                                <li>Alasan meyakinkan mengapa perusahaan harus menerima Anda</li>
                                            </ol>
                                            <button type="button" @click="autoGenerateTentangSaya" class="btn btn-secondary btn-sm mt-2">
                                                ✨ Auto-Generate Draft Tentang Saya
                                            </button>
                                        </div>
                                        <div class="form-group mt-3">
                                            <label>Ringkasan Tentang Saya <span class="required">*</span></label>
                                            <textarea v-model="cvForm.tentang_saya" placeholder="Tulis deskripsi profesional Anda di sini..." rows="6" class="form-control" required></textarea>
                                        </div>
                                    </div>
                                </div>

                                <!-- Step 3: Pendidikan -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 3 }">
                                    <div class="accordion-header" @click="toggleStep(3)">
                                        <span class="step-num">3</span>
                                        <span>Riwayat Pendidikan</span>
                                        <span class="chevron">{{ activeStep === 3 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div v-for="(edu, index) in cvForm.pendidikan" :key="index" class="dynamic-item-card">
                                            <div class="card-action-header">
                                                <h5>Pendidikan #{{ index + 1 }}</h5>
                                                <button type="button" @click="removeEducation(index)" class="btn-remove">Hapus</button>
                                            </div>
                                            <div class="form-row">
                                                <div class="form-group col-6">
                                                    <label>Nama Institusi / Sekolah <span class="required">*</span></label>
                                                    <input type="text" v-model="edu.institusi" placeholder="Contoh: Universitas Indonesia" class="form-control" required>
                                                </div>
                                                <div class="form-group col-6">
                                                    <label>Jurusan / Bidang Studi <span class="required">*</span></label>
                                                    <input type="text" v-model="edu.jurusan" placeholder="Contoh: S1 Teknik Informatika" class="form-control" required>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <label>Periode Pendidikan (Tahun Mulai - Tahun Selesai/Sekarang) <span class="required">*</span></label>
                                                <input type="text" v-model="edu.periode" placeholder="Contoh: 2020 - 2024 atau 2021 - Sekarang" class="form-control" required>
                                            </div>
                                        </div>
                                        <button type="button" @click="addEducation" class="btn btn-outline btn-sm">+ Tambah Pendidikan</button>
                                    </div>
                                </div>

                                <!-- Step 4: Pengalaman Kerja -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 4 }">
                                    <div class="accordion-header" @click="toggleStep(4)">
                                        <span class="step-num">4</span>
                                        <span>Pengalaman Kerja</span>
                                        <span class="chevron">{{ activeStep === 4 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div v-for="(job, index) in cvForm.pengalaman_kerja" :key="index" class="dynamic-item-card">
                                            <div class="card-action-header">
                                                <h5>Pekerjaan #{{ index + 1 }}</h5>
                                                <button type="button" @click="removeJob(index)" class="btn-remove">Hapus</button>
                                            </div>
                                            <div class="form-row">
                                                <div class="form-group col-6">
                                                    <label>Nama Perusahaan / Kantor <span class="required">*</span></label>
                                                    <input type="text" v-model="job.kantor" placeholder="Contoh: PT Telkom Indonesia" class="form-control" required>
                                                </div>
                                                <div class="form-group col-6">
                                                    <label>Posisi / Role <span class="required">*</span></label>
                                                    <input type="text" v-model="job.role" placeholder="Contoh: Frontend Developer" class="form-control" required>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <label>Periode Kerja <span class="required">*</span></label>
                                                <input type="text" v-model="job.periode" placeholder="Contoh: Jan 2023 - Des 2024 atau Jun 2024 - Sekarang" class="form-control" required>
                                            </div>
                                            <div class="form-group">
                                                <label>Job Desk / Tanggung Jawab <span class="required">*</span></label>
                                                <textarea v-model="job.jobdesk" placeholder="Jelaskan dengan bullet-points (-) tanggung jawab Anda..." rows="3" class="form-control" required></textarea>
                                            </div>
                                        </div>
                                        <button type="button" @click="addJob" class="btn btn-outline btn-sm">+ Tambah Pengalaman Kerja</button>
                                    </div>
                                </div>

                                <!-- Step 5: Pengalaman Organisasi -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 5 }">
                                    <div class="accordion-header" @click="toggleStep(5)">
                                        <span class="step-num">5</span>
                                        <span>Pengalaman Organisasi / Kepanitiaan</span>
                                        <span class="chevron">{{ activeStep === 5 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div v-for="(org, index) in cvForm.organisasi" :key="index" class="dynamic-item-card">
                                            <div class="card-action-header">
                                                <h5>Organisasi #{{ index + 1 }}</h5>
                                                <button type="button" @click="removeOrg(index)" class="btn-remove">Hapus</button>
                                            </div>
                                            <div class="form-row">
                                                <div class="form-group col-6">
                                                    <label>Nama Organisasi <span class="required">*</span></label>
                                                    <input type="text" v-model="org.nama_organisasi" placeholder="Contoh: BEM Universitas" class="form-control" required>
                                                </div>
                                                <div class="form-group col-6">
                                                    <label>Posisi / Role <span class="required">*</span></label>
                                                    <input type="text" v-model="org.role" placeholder="Contoh: Kepala Departemen Hubungan Luar" class="form-control" required>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <label>Periode Organisasi <span class="required">*</span></label>
                                                <input type="text" v-model="org.periode" placeholder="Contoh: 2022 - 2023" class="form-control" required>
                                            </div>
                                            <div class="form-group">
                                                <label>Tugas / Job Desk <span class="required">*</span></label>
                                                <textarea v-model="org.jobdesk" placeholder="Jelaskan kontribusi atau program kerja Anda..." rows="3" class="form-control" required></textarea>
                                            </div>
                                        </div>
                                        <button type="button" @click="addOrg" class="btn btn-outline btn-sm">+ Tambah Pengalaman Organisasi</button>
                                    </div>
                                </div>

                                <!-- Step 6: Keahlian & Sertifikat -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 6 }">
                                    <div class="accordion-header" @click="toggleStep(6)">
                                        <span class="step-num">6</span>
                                        <span>Keahlian & Sertifikasi</span>
                                        <span class="chevron">{{ activeStep === 6 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div class="form-group">
                                            <label>Hard Skills (Keahlian Teknis) <span class="required">*</span></label>
                                            <input type="text" v-model="cvForm.hard_skill" placeholder="Contoh: Vue.js, PHP, MySQL, Git, UI/UX (pisahkan dengan koma)" class="form-control" required>
                                        </div>
                                        <div class="form-group">
                                            <label>Soft Skills (Keahlian Non-Teknis) <span class="required">*</span></label>
                                            <input type="text" v-model="cvForm.soft_skill" placeholder="Contoh: Komunikasi, Kerja Sama Tim, Problem Solving (pisahkan dengan koma)" class="form-control" required>
                                        </div>
                                        <hr>
                                        <div class="form-group">
                                            <label>Sertifikat Keahlian (Optional)</label>
                                            <div v-for="(cert, index) in cvForm.sertifikat" :key="index" class="dynamic-item-card compact-card">
                                                <div class="card-action-header">
                                                    <input type="text" v-model="cvForm.sertifikat[index]" placeholder="Contoh: Sertifikasi Junior Web Developer - BNSP (2025)" class="form-control mr-2" required>
                                                    <button type="button" @click="removeCert(index)" class="btn-remove">Hapus</button>
                                                </div>
                                            </div>
                                            <button type="button" @click="addCert" class="btn btn-outline btn-sm mt-2">+ Tambah Sertifikat</button>
                                        </div>
                                    </div>
                                </div>

                                <!-- Step 7: Pilihan Paket -->
                                <div class="accordion-item" :class="{ 'open': activeStep === 7 }">
                                    <div class="accordion-header" @click="toggleStep(7)">
                                        <span class="step-num">7</span>
                                        <span>Pilih Paket Pembayaran</span>
                                        <span class="chevron">{{ activeStep === 7 ? '▲' : '▼' }}</span>
                                    </div>
                                    <div class="accordion-body">
                                        <div class="packages-list-selector">
                                            <div v-for="pkg in packages" :key="pkg.id" class="package-selector-card" :class="{ 'selected': cvForm.package_id === pkg.id }" @click="cvForm.package_id = pkg.id">
                                                <div class="selector-bullet"></div>
                                                <div class="package-selector-info">
                                                    <h5>{{ pkg.name }}</h5>
                                                    <p class="price">Rp {{ parseFloat(pkg.price).toLocaleString('id-ID') }}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <!-- Form Actions -->
                            <div class="form-actions-bar">
                                <button type="button" @click="saveAndProcessCV" class="btn btn-primary btn-block" :disabled="submitting">
                                    <span v-if="submitting">Memproses...</span>
                                    <span v-else>💾 Simpan & Proses CV</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- 2. HISTORY WORKSPACE -->
                    <div v-show="activeWorkspaceTab === 'history'" class="history-workspace">
                        <div class="workspace-card">
                            <h2>Riwayat Pembuatan CV Anda</h2>
                            <p class="subtitle">Berikut adalah daftar request pembuatan CV yang pernah Anda lakukan.</p>
                            
                            <div v-if="historyLoading" class="text-center p-5">
                                Loading riwayat...
                            </div>
                            
                            <div v-else-if="requests.length === 0" class="empty-history text-center p-5">
                                <div class="empty-icon">📂</div>
                                <h4>Belum ada riwayat pembuatan CV</h4>
                                <p>Silakan isi data pada tab "Buat / Edit CV" untuk memulai.</p>
                                <button @click="activeWorkspaceTab = 'form'" class="btn btn-primary mt-3">Mulai Buat CV</button>
                            </div>
                            
                            <div v-else class="requests-table-container">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Nama CV</th>
                                            <th>Paket</th>
                                            <th>Harga</th>
                                            <th>Status Pembayaran</th>
                                            <th>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="req in requests" :key="req.id">
                                            <td><strong>{{ req.nama }}</strong><br><small class="text-muted">{{ formatDate(req.created_at) }}</small></td>
                                            <td>{{ req.package_name }}</td>
                                            <td>Rp {{ parseFloat(req.package_price).toLocaleString('id-ID') }}</td>
                                            <td>
                                                <span :class="req.status === 'verified' ? 'badge badge-success' : 'badge badge-warning'">
                                                    {{ req.status === 'verified' ? 'Sudah Verifikasi' : 'Menunggu Verifikasi' }}
                                                </span>
                                            </td>
                                            <td>
                                                <div class="table-actions">
                                                    <button @click="loadRequestToPreview(req.id)" class="btn btn-sm btn-secondary">
                                                        👁️ Preview
                                                    </button>
                                                    <button v-if="req.status === 'verified'" @click="loadRequestToPrint(req.id)" class="btn btn-sm btn-primary">
                                                        📥 Cetak / Save PDF
                                                    </button>
                                                    <button v-if="req.status === 'verified'" @click="exportRequestToWord(req)" class="btn btn-sm btn-outline">
                                                        📝 Tarik Word
                                                    </button>
                                                    <button v-else @click="showPaymentModal(req)" class="btn btn-sm btn-accent">
                                                        💳 Verifikasi WA
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Right Side: Sticky Live Preview -->
                <div class="creator-preview">
                    <div class="sticky-preview-container">
                        <div class="preview-toolbar">
                            <h4>👁️ Live Preview CV ATS</h4>
                            <div class="template-selector">
                                <label>Gaya:</label>
                                <select v-model="selectedTemplateStyle" class="form-control-sm">
                                    <option value="classic">ATS Classic (1 Kolom)</option>
                                    <option value="modern">ATS Modern (2 Kolom)</option>
                                </select>
                            </div>
                            <div style="display: flex; gap: 6px;">
                                <button v-if="activePreviewCV && activePreviewCV.status === 'verified'" @click="triggerPrint" class="btn btn-primary btn-sm">
                                    📥 Cetak PDF
                                </button>
                                <button v-if="activePreviewCV && activePreviewCV.status === 'verified'" @click="exportToWord" class="btn btn-secondary btn-sm">
                                    📝 Tarik Word
                                </button>
                                <button v-else-if="activePreviewCV" @click="showPaymentModal(activePreviewCV)" class="btn btn-accent btn-sm">
                                    🔒 Unlock PDF
                                </button>
                            </div>
                        </div>
                        
                        <!-- Simulated A4 Paper (The actual CV) -->
                        <div class="paper-viewport">
                            <div id="ats-cv-preview" :class="'cv-style-' + selectedTemplateStyle">
                                
                                <!-- CLASSIC STYLE -->
                                <template v-if="selectedTemplateStyle === 'classic'">
                                    <!-- Header -->
                                    <div class="cv-header">
                                        <div v-if="fotoPreviewUrl" class="cv-photo-container">
                                            <img :src="fotoPreviewUrl" alt="Foto Profil" class="cv-photo-img">
                                        </div>
                                        <h1 class="cv-name">{{ cvForm.nama || 'NAMA LENGKAP ANDA' }}</h1>
                                        <div class="cv-contact-info">
                                            <span>📧 {{ cvForm.email || 'email@contoh.com' }}</span> | 
                                            <span>📱 {{ cvForm.no_hp || '0812XXXXXXXX' }}</span>
                                            <span v-if="cvForm.linkedin"> | 🔗 {{ cvForm.linkedin }}</span>
                                        </div>
                                        <div class="cv-address">{{ cvForm.alamat || 'Alamat Lengkap Anda' }}</div>
                                    </div>
                                    
                                    <!-- Tentang Saya -->
                                    <div class="cv-section" v-if="cvForm.tentang_saya">
                                        <h3 class="cv-section-title">RINGKASAN PROFESIONAL</h3>
                                        <p class="cv-summary-text">{{ cvForm.tentang_saya }}</p>
                                    </div>
                                    
                                    <!-- Pengalaman Kerja -->
                                    <div class="cv-section" v-if="cvForm.pengalaman_kerja.length > 0 && cvForm.pengalaman_kerja[0].kantor">
                                        <h3 class="cv-section-title">PENGALAMAN KERJA</h3>
                                        <div v-for="(job, i) in cvForm.pengalaman_kerja" :key="i" class="cv-item">
                                            <div class="cv-item-header">
                                                <strong>{{ job.role || 'Role Anda' }}</strong> - {{ job.kantor || 'Nama Perusahaan' }}
                                                <span class="cv-item-date">{{ job.periode || 'Periode' }}</span>
                                            </div>
                                            <div class="cv-item-desc" v-html="formatBulletPoints(job.jobdesk)"></div>
                                        </div>
                                    </div>

                                    <!-- Pengalaman Organisasi -->
                                    <div class="cv-section" v-if="cvForm.organisasi.length > 0 && cvForm.organisasi[0].nama_organisasi">
                                        <h3 class="cv-section-title">PENGALAMAN ORGANISASI & KEPANITIAAN</h3>
                                        <div v-for="(org, i) in cvForm.organisasi" :key="i" class="cv-item">
                                            <div class="cv-item-header">
                                                <strong>{{ org.role || 'Role' }}</strong> - {{ org.nama_organisasi || 'Nama Organisasi' }}
                                                <span class="cv-item-date">{{ org.periode || 'Periode' }}</span>
                                            </div>
                                            <div class="cv-item-desc" v-html="formatBulletPoints(org.jobdesk)"></div>
                                        </div>
                                    </div>

                                    <!-- Pendidikan -->
                                    <div class="cv-section" v-if="cvForm.pendidikan.length > 0 && cvForm.pendidikan[0].institusi">
                                        <h3 class="cv-section-title">RIWAYAT PENDIDIKAN</h3>
                                        <div v-for="(edu, i) in cvForm.pendidikan" :key="i" class="cv-item">
                                            <div class="cv-item-header">
                                                <strong>{{ edu.jurusan || 'Jurusan' }}</strong> - {{ edu.institusi || 'Nama Institusi' }}
                                                <span class="cv-item-date">{{ edu.periode || 'Periode' }}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Keahlian -->
                                    <div class="cv-section" v-if="cvForm.hard_skill || cvForm.soft_skill">
                                        <h3 class="cv-section-title">KEAHLIAN</h3>
                                        <div class="cv-skills-grid">
                                            <p v-if="cvForm.hard_skill"><strong>Hard Skills:</strong> {{ cvForm.hard_skill }}</p>
                                            <p v-if="cvForm.soft_skill"><strong>Soft Skills:</strong> {{ cvForm.soft_skill }}</p>
                                        </div>
                                    </div>

                                    <!-- Sertifikat -->
                                    <div class="cv-section" v-if="cvForm.sertifikat.length > 0 && cvForm.sertifikat[0]">
                                        <h3 class="cv-section-title">SERTIFIKASI</h3>
                                        <ul class="cv-certs-list">
                                            <li v-for="(cert, i) in cvForm.sertifikat" :key="i" v-if="cert">• {{ cert }}</li>
                                        </ul>
                                    </div>
                                </template>

                                <!-- MODERN STYLE -->
                                <template v-else>
                                    <div class="cv-modern-grid">
                                        <!-- Column Left / Sidebar -->
                                        <div class="cv-modern-col-left">
                                            <div v-if="fotoPreviewUrl" class="cv-photo-container modern-avatar">
                                                <img :src="fotoPreviewUrl" alt="Foto Profil" class="cv-photo-img">
                                            </div>
                                            
                                            <div class="modern-sidebar-section">
                                                <h4 class="modern-sub-title">KONTAK</h4>
                                                <p class="modern-contact-item">📧 {{ cvForm.email || 'email@contoh.com' }}</p>
                                                <p class="modern-contact-item">📱 {{ cvForm.no_hp || '0812XXXXXXXX' }}</p>
                                                <p class="modern-contact-item" v-if="cvForm.linkedin">🔗 {{ cvForm.linkedin }}</p>
                                                <p class="modern-contact-item">📍 {{ cvForm.alamat || 'Alamat Lengkap Anda' }}</p>
                                            </div>

                                            <div class="modern-sidebar-section" v-if="cvForm.hard_skill">
                                                <h4 class="modern-sub-title">HARD SKILLS</h4>
                                                <div class="skill-tags">
                                                    <span v-for="tag in splitSkills(cvForm.hard_skill)" class="skill-tag">{{ tag }}</span>
                                                </div>
                                            </div>

                                            <div class="modern-sidebar-section" v-if="cvForm.soft_skill">
                                                <h4 class="modern-sub-title">SOFT SKILLS</h4>
                                                <div class="skill-tags">
                                                    <span v-for="tag in splitSkills(cvForm.soft_skill)" class="skill-tag">{{ tag }}</span>
                                                </div>
                                            </div>

                                            <div class="modern-sidebar-section" v-if="cvForm.sertifikat.length > 0 && cvForm.sertifikat[0]">
                                                <h4 class="modern-sub-title">SERTIFIKASI</h4>
                                                <ul class="modern-certs-list">
                                                    <li v-for="(cert, i) in cvForm.sertifikat" :key="i" v-if="cert">{{ cert }}</li>
                                                </ul>
                                            </div>
                                        </div>
                                        
                                        <!-- Column Right / Main Body -->
                                        <div class="cv-modern-col-right">
                                            <div class="cv-modern-header">
                                                <h1 class="cv-name">{{ cvForm.nama || 'NAMA LENGKAP ANDA' }}</h1>
                                            </div>

                                            <div class="cv-section" v-if="cvForm.tentang_saya">
                                                <h3 class="cv-section-title">TENTANG SAYA</h3>
                                                <p class="cv-summary-text">{{ cvForm.tentang_saya }}</p>
                                            </div>

                                            <div class="cv-section" v-if="cvForm.pengalaman_kerja.length > 0 && cvForm.pengalaman_kerja[0].kantor">
                                                <h3 class="cv-section-title">PENGALAMAN KERJA</h3>
                                                <div v-for="(job, i) in cvForm.pengalaman_kerja" :key="i" class="cv-item">
                                                    <div class="cv-item-header">
                                                        <strong>{{ job.role || 'Role Anda' }}</strong> - {{ job.kantor || 'Nama Perusahaan' }}
                                                        <span class="cv-item-date">{{ job.periode || 'Periode' }}</span>
                                                    </div>
                                                    <div class="cv-item-desc" v-html="formatBulletPoints(job.jobdesk)"></div>
                                                </div>
                                            </div>

                                            <div class="cv-section" v-if="cvForm.organisasi.length > 0 && cvForm.organisasi[0].nama_organisasi">
                                                <h3 class="cv-section-title">PENGALAMAN ORGANISASI</h3>
                                                <div v-for="(org, i) in cvForm.organisasi" :key="i" class="cv-item">
                                                    <div class="cv-item-header">
                                                        <strong>{{ org.role || 'Role' }}</strong> - {{ org.nama_organisasi || 'Nama Organisasi' }}
                                                        <span class="cv-item-date">{{ org.periode || 'Periode' }}</span>
                                                    </div>
                                                    <div class="cv-item-desc" v-html="formatBulletPoints(org.jobdesk)"></div>
                                                </div>
                                            </div>

                                            <div class="cv-section" v-if="cvForm.pendidikan.length > 0 && cvForm.pendidikan[0].institusi">
                                                <h3 class="cv-section-title">RIWAYAT PENDIDIKAN</h3>
                                                <div v-for="(edu, i) in cvForm.pendidikan" :key="i" class="cv-item">
                                                    <div class="cv-item-header">
                                                        <strong>{{ edu.jurusan || 'Jurusan' }}</strong> - {{ edu.institusi || 'Nama Institusi' }}
                                                        <span class="cv-item-date">{{ edu.periode || 'Periode' }}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </template>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- PAYMENT & VERIFICATION MODAL -->
            <div v-if="showPayment" class="modal-backdrop">
                <div class="modal-card">
                    <div class="modal-header">
                        <h4>💳 Verifikasi Pembayaran & Download</h4>
                        <button @click="showPayment = false" class="btn-close">×</button>
                    </div>
                    <div class="modal-body text-center">
                        <div class="payment-icon">🔒</div>
                        <h3>Silakan Lakukan Verifikasi</h3>
                        <p>Untuk men-download PDF CV ATS professional ini, silakan hubungi admin via WhatsApp untuk melakukan verifikasi pembayaran.</p>
                        
                        <div class="billing-summary mt-3 mb-4">
                            <p><strong>Paket Pilihan:</strong> {{ paymentDetail.package_name }}</p>
                            <p><strong>Total Pembayaran:</strong> <span class="text-accent text-lg">Rp {{ parseFloat(paymentDetail.package_price).toLocaleString('id-ID') }}</span></p>
                            <p><strong>ID Request:</strong> #{{ paymentDetail.id }}</p>
                            <p class="text-sm text-muted mt-2">Transfer ke Rekening Bank: <strong>BCA 123-4567-890 a/n CV KUBERKAH</strong></p>
                        </div>
                        
                        <button @click="openWhatsAppVerification" class="btn btn-primary btn-block">
                            💬 Kirim Bukti Bayar ke WhatsApp Admin
                        </button>
                        <p class="text-xs text-muted mt-2">Setelah admin memverifikasi pembayaran Anda, status di tab "Riwayat" akan berubah menjadi "Sudah Verifikasi" dan tombol Download akan aktif.</p>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            user: {},
            activeWorkspaceTab: 'form',
            activeStep: 1,
            selectedTemplateStyle: 'classic',
            
            // CV Form Data
            cvForm: {
                nama: '',
                email: '',
                no_hp: '',
                alamat: '',
                linkedin: '',
                tentang_saya: '',
                pendidikan: [
                    { institusi: '', jurusan: '', periode: '' }
                ],
                organisasi: [
                    { nama_organisasi: '', role: '', jobdesk: '', periode: '' }
                ],
                pengalaman_kerja: [
                    { kantor: '', role: '', jobdesk: '', periode: '' }
                ],
                sertifikat: [''],
                soft_skill: '',
                hard_skill: '',
                package_id: null
            },
            
            selectedFileName: '',
            fotoFile: null,
            fotoPreviewUrl: null,
            
            // Config & Fetch lists
            packages: [],
            companyProfile: {},
            requests: [], // past requests
            
            // Workspace control state
            submitting: false,
            historyLoading: false,
            formAlert: '',
            formAlertType: 'error',
            
            // Active request being previewed/printed
            activePreviewCV: null,
            
            // Payment Verification Modal
            showPayment: false,
            paymentDetail: {},
            
            // Dynamic mobile scaling
            previewScale: 1
        };
    },
    created() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            this.user = JSON.parse(userStr);
            this.cvForm.nama = this.user.name;
        }
        this.fetchPackagesAndConfig();
        this.fetchHistory();
        
        // Auto select package from URL
        const urlPkgId = this.$route.query.package_id;
        if (urlPkgId) {
            this.cvForm.package_id = parseInt(urlPkgId);
        }
    },
    mounted() {
        this.updateScale();
        window.addEventListener('resize', this.updateScale);
    },
    unmounted() {
        window.removeEventListener('resize', this.updateScale);
    },
    watch: {
        activeWorkspaceTab(newVal) {
            if (newVal === 'preview') {
                this.updateScale();
            }
        },
        selectedTemplateStyle() {
            this.updateScale();
        }
    },
    methods: {
        toggleStep(stepNum) {
            this.activeStep = this.activeStep === stepNum ? 0 : stepNum;
        },
        fetchPackagesAndConfig() {
            api.public.fetch().then(res => {
                if (res.status === 'success') {
                    // Filter package types to cv or bundle
                    this.packages = res.packages.filter(p => p.type === 'cv' || p.type === 'bundle');
                    this.companyProfile = res.company_profile;
                    
                    // Default package selector if not selected
                    if (!this.cvForm.package_id && this.packages.length > 0) {
                        this.cvForm.package_id = this.packages[0].id;
                    }
                }
            });
        },
        fetchHistory() {
            this.historyLoading = true;
            api.cv.list().then(res => {
                this.historyLoading = false;
                if (res.status === 'success') {
                    this.requests = res.data;
                }
            }).catch(() => {
                this.historyLoading = false;
            });
        },
        // Auto generator for Tentang Saya based on the 5 guidelines
        autoGenerateTentangSaya() {
            const nama = this.cvForm.nama || '[Nama Lengkap]';
            const jurusan = (this.cvForm.pendidikan.length > 0 && this.cvForm.pendidikan[0].jurusan) 
                ? this.cvForm.pendidikan[0].jurusan 
                : '[Jurusan/Sekolah]';
            const institusi = (this.cvForm.pendidikan.length > 0 && this.cvForm.pendidikan[0].institusi) 
                ? this.cvForm.pendidikan[0].institusi 
                : '[Nama Universitas/Sekolah]';
            const roleKerja = (this.cvForm.pengalaman_kerja.length > 0 && this.cvForm.pengalaman_kerja[0].role) 
                ? this.cvForm.pengalaman_kerja[0].role 
                : '[Bidang Pekerjaan Target]';
            const kantor = (this.cvForm.pengalaman_kerja.length > 0 && this.cvForm.pengalaman_kerja[0].kantor) 
                ? this.cvForm.pengalaman_kerja[0].kantor 
                : '[Nama Kantor]';
            
            const skills = this.cvForm.hard_skill ? this.cvForm.hard_skill : 'HTML, CSS, JavaScript, dan Microsoft Office';

            const draft = `Lulusan ${jurusan} dari ${institusi} yang memiliki ketertarikan tinggi untuk berkarir di bidang ${roleKerja}. Berpengalaman dalam ${roleKerja} selama menempuh masa kerja/kepanitiaan di ${kantor}, serta menguasai keahlian teknis seperti ${skills}. Dengan dedikasi tinggi, kemampuan kerja sama tim yang baik, serta adaptasi yang cepat, saya yakin dapat berkontribusi secara signifikan bagi pertumbuhan bisnis dan efektivitas operasional perusahaan Anda.`;
            
            this.cvForm.tentang_saya = draft;
            this.formAlertType = 'success';
            this.formAlert = 'Draft Ringkasan Profesional berhasil dibuat berdasarkan data Anda!';
            this.activeStep = 2; // Keep focus on Tentang Saya
        },
        // Education methods
        addEducation() {
            this.cvForm.pendidikan.push({ institusi: '', jurusan: '', periode: '' });
        },
        removeEducation(index) {
            this.cvForm.pendidikan.splice(index, 1);
        },
        // Job methods
        addJob() {
            this.cvForm.pengalaman_kerja.push({ kantor: '', role: '', jobdesk: '', periode: '' });
        },
        removeJob(index) {
            this.cvForm.pengalaman_kerja.splice(index, 1);
        },
        // Org methods
        addOrg() {
            this.cvForm.organisasi.push({ nama_organisasi: '', role: '', jobdesk: '', periode: '' });
        },
        removeOrg(index) {
            this.cvForm.organisasi.splice(index, 1);
        },
        // Cert methods
        addCert() {
            this.cvForm.sertifikat.push('');
        },
        removeCert(index) {
            this.cvForm.sertifikat.splice(index, 1);
        },
        // Handle photo files
        handleFotoUpload(event) {
            const file = event.target.files[0];
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    alert('Ukuran file maksimal adalah 2MB.');
                    return;
                }
                this.selectedFileName = file.name;
                this.fotoFile = file;
                // Live preview local image
                this.fotoPreviewUrl = URL.createObjectURL(file);
            }
        },
        clearFoto() {
            this.selectedFileName = '';
            this.fotoFile = null;
            this.fotoPreviewUrl = null;
            if (this.$refs.fotoInput) {
                this.$refs.fotoInput.value = '';
            }
        },
        // Helpers
        formatBulletPoints(text) {
            if (!text) return '';
            const lines = text.split('\n');
            let html = '';
            lines.forEach(line => {
                if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
                    html += `<div>• ${line.replace(/^[-•]\s*/, '')}</div>`;
                } else if (line.trim().length > 0) {
                    html += `<div>• ${line}</div>`;
                }
            });
            return html;
        },
        splitSkills(skillsStr) {
            if (!skillsStr) return [];
            return skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
        },
        formatDate(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
        },
        // Save CV request
        saveAndProcessCV() {
            this.submitting = true;
            this.formAlert = '';
            
            // Build Form Data for file upload
            const fd = new FormData();
            fd.append('nama', this.cvForm.nama);
            fd.append('email', this.cvForm.email);
            fd.append('no_hp', this.cvForm.no_hp);
            fd.append('alamat', this.cvForm.alamat);
            fd.append('linkedin', this.cvForm.linkedin);
            fd.append('tentang_saya', this.cvForm.tentang_saya);
            fd.append('soft_skill', this.cvForm.soft_skill);
            fd.append('hard_skill', this.cvForm.hard_skill);
            fd.append('package_id', this.cvForm.package_id);
            
            fd.append('pendidikan', JSON.stringify(this.cvForm.pendidikan));
            fd.append('organisasi', JSON.stringify(this.cvForm.organisasi));
            fd.append('pengalaman_kerja', JSON.stringify(this.cvForm.pengalaman_kerja));
            fd.append('sertifikat', JSON.stringify(this.cvForm.sertifikat.filter(c => c.trim().length > 0)));
            
            if (this.fotoFile) {
                fd.append('foto', this.fotoFile);
            }
            
            api.cv.create(fd).then(res => {
                this.submitting = false;
                if (res.status === 'success') {
                    this.formAlertType = 'success';
                    this.formAlert = res.message;
                    
                    // Fetch latest requests list
                    this.fetchHistory();
                    
                    // Auto-load newly created CV as preview object
                    const newRequestObj = {
                        id: res.cv_id,
                        nama: this.cvForm.nama,
                        email: this.cvForm.email,
                        status: 'pending',
                        package_name: this.packages.find(p => p.id === this.cvForm.package_id).name,
                        package_price: this.packages.find(p => p.id === this.cvForm.package_id).price
                    };
                    
                    this.activePreviewCV = newRequestObj;
                    this.showPaymentModal(newRequestObj);
                } else {
                    this.formAlertType = 'error';
                    this.formAlert = res.message;
                }
            }).catch(err => {
                this.submitting = false;
                this.formAlertType = 'error';
                this.formAlert = 'Gagal menyimpan data CV. Periksa koneksi jaringan Anda.';
                console.error(err);
            });
        },
        loadRequestToPreview(requestId) {
            api.cv.get(requestId).then(res => {
                if (res.status === 'success') {
                    const data = res.data;
                    this.activePreviewCV = data;
                    
                    // Populate CV form with this request details for editing/viewing
                    this.cvForm.nama = data.nama;
                    this.cvForm.email = data.email;
                    this.cvForm.no_hp = data.no_hp;
                    this.cvForm.alamat = data.alamat;
                    this.cvForm.linkedin = data.linkedin;
                    this.cvForm.tentang_saya = data.tentang_saya;
                    this.cvForm.pendidikan = data.pendidikan;
                    this.cvForm.organisasi = data.organisasi;
                    this.cvForm.pengalaman_kerja = data.pengalaman_kerja;
                    this.cvForm.sertifikat = data.sertifikat.length > 0 ? data.sertifikat : [''];
                    this.cvForm.soft_skill = data.soft_skill;
                    this.cvForm.hard_skill = data.hard_skill;
                    this.cvForm.package_id = data.package_id;
                    
                    if (data.foto) {
                        this.fotoPreviewUrl = '/cvkuberkahsite/backend/' + data.foto;
                        this.selectedFileName = 'Foto Terunggah';
                    } else {
                        this.fotoPreviewUrl = null;
                        this.selectedFileName = '';
                    }
                    
                    this.activeWorkspaceTab = 'form';
                    this.formAlertType = 'success';
                    this.formAlert = `CV atas nama ${data.nama} dimuat di Live Preview!`;
                }
            });
        },
        loadRequestToPrint(requestId) {
            api.cv.get(requestId).then(res => {
                if (res.status === 'success') {
                    const data = res.data;
                    this.activePreviewCV = data;
                    
                    // Populate details
                    this.cvForm.nama = data.nama;
                    this.cvForm.email = data.email;
                    this.cvForm.no_hp = data.no_hp;
                    this.cvForm.alamat = data.alamat;
                    this.cvForm.linkedin = data.linkedin;
                    this.cvForm.tentang_saya = data.tentang_saya;
                    this.cvForm.pendidikan = data.pendidikan;
                    this.cvForm.organisasi = data.organisasi;
                    this.cvForm.pengalaman_kerja = data.pengalaman_kerja;
                    this.cvForm.sertifikat = data.sertifikat;
                    this.cvForm.soft_skill = data.soft_skill;
                    this.cvForm.hard_skill = data.hard_skill;
                    
                    if (data.foto) {
                        this.fotoPreviewUrl = '/cvkuberkahsite/backend/' + data.foto;
                    } else {
                        this.fotoPreviewUrl = null;
                    }
                    
                    // Wait for DOM paint and trigger print
                    setTimeout(() => {
                        this.triggerPrint();
                    }, 500);
                }
            });
        },
        showPaymentModal(req) {
            this.paymentDetail = req;
            this.showPayment = true;
        },
        openWhatsAppVerification() {
            const adminWa = this.companyProfile.whatsapp_admin || '6281234567890';
            const idRequest = this.paymentDetail.id;
            const nama = this.paymentDetail.nama;
            const email = this.paymentDetail.email;
            const paket = this.paymentDetail.package_name;
            const priceFormatted = parseFloat(this.paymentDetail.package_price).toLocaleString('id-ID');
            
            const message = `Halo Admin CV Kuberkah,\nsaya ingin memverifikasi pembayaran untuk pembuatan CV ATS.\n\nDetail Request:\nID Request: #${idRequest}\nNama Lengkap: ${nama}\nEmail: ${email}\nPaket Layanan: ${paket}\nTotal Transfer: Rp ${priceFormatted}\n\nSaya telah mentransfer dana ke rekening yang ditentukan. Mohon bantuannya untuk memverifikasi request ini agar tombol PDF download aktif. Terima kasih!`;
            
            const waUrl = `https://wa.me/${adminWa}?text=${encodeURIComponent(message)}`;
            window.open(waUrl, '_blank');
        },
        triggerPrint() {
            window.print();
        },
        updateScale() {
            this.$nextTick(() => {
                const viewport = this.$el.querySelector('.paper-viewport');
                if (viewport) {
                    const width = viewport.clientWidth;
                    const preview = this.$el.querySelector('#ats-cv-preview');
                    if (preview) {
                        const targetWidth = 595;
                        if (width < targetWidth) {
                            const scale = (width - 24) / targetWidth;
                            this.previewScale = scale;
                            preview.style.transform = `scale(${scale})`;
                            preview.style.transformOrigin = 'top center';
                            
                            // Adjust margin bottom to compensate scaled element space
                            const heightDiff = 842 - (842 * scale);
                            preview.style.marginBottom = `-${heightDiff}px`;
                        } else {
                            this.previewScale = 1;
                            preview.style.transform = 'none';
                            preview.style.transformOrigin = 'initial';
                            preview.style.marginBottom = '20px';
                        }
                    }
                }
            });
        },
        exportToWord() {
            const cvElement = document.getElementById('ats-cv-preview');
            if (!cvElement) return;

            let htmlContent = cvElement.innerHTML;

            const htmlDocument = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <meta charset="utf-8">
                <title>CV ATS - ${this.cvForm.nama || 'Kuberkah'}</title>
                <!--[if gte mso 9]>
                <xml>
                    <w:WordDocument>
                        <w:View>Print</w:View>
                        <w:Zoom>100</w:Zoom>
                    </w:WordDocument>
                </xml>
                <![endif]-->
                <style>
                    @page {
                        size: 8.27in 11.69in; /* A4 */
                        margin: 1.0in 1.0in 1.0in 1.0in;
                    }
                    body {
                        font-family: 'Calibri', 'Arial', sans-serif !important;
                        font-size: 11pt !important;
                        line-height: 1.5 !important;
                        color: #333333;
                    }
                    .cv-header {
                        text-align: center;
                        margin-bottom: 18px;
                    }
                    .cv-name {
                        font-size: 20pt;
                        font-weight: bold;
                        color: #111111;
                        margin-bottom: 4px;
                        text-transform: uppercase;
                        text-align: center;
                    }
                    .cv-contact-info {
                        font-size: 10pt;
                        color: #444444;
                        margin-bottom: 2px;
                        text-align: center;
                    }
                    .cv-address {
                        font-size: 10pt;
                        color: #555555;
                        text-align: center;
                    }
                    .cv-section {
                        margin-bottom: 14px;
                    }
                    .cv-section-title {
                        font-size: 12pt;
                        font-weight: bold;
                        color: #111111;
                        border-bottom: 1.5px solid #222222;
                        padding-bottom: 2px;
                        margin-bottom: 8px;
                        text-transform: uppercase;
                    }
                    .cv-summary-text {
                        text-align: justify;
                        margin-bottom: 8px;
                    }
                    .cv-item {
                        margin-bottom: 10px;
                    }
                    .cv-item-header {
                        font-weight: bold;
                        color: #111111;
                        margin-bottom: 2px;
                    }
                    .cv-item-desc {
                        margin-top: 2px;
                    }
                    .cv-modern-grid {
                        width: 100%;
                    }
                    .cv-modern-col-left {
                        width: 30%;
                        vertical-align: top;
                        background-color: #f1f5f9;
                        padding: 10px;
                    }
                    .cv-modern-col-right {
                        width: 70%;
                        vertical-align: top;
                        padding: 10px;
                    }
                    .modern-sub-title {
                        font-size: 11pt;
                        font-weight: bold;
                        border-bottom: 1px solid #cbd5e1;
                        margin-bottom: 6px;
                        padding-bottom: 2px;
                    }
                    .modern-contact-item {
                        font-size: 9.5pt;
                        margin-bottom: 4px;
                    }
                    .skill-tag {
                        display: inline-block;
                        border: 1px solid #cbd5e1;
                        padding: 2px 5px;
                        margin: 2px;
                        font-size: 9pt;
                    }
                </style>
            </head>
            <body>
                ${htmlContent}
            </body>
            </html>
            `;

            const blob = new Blob(['\ufeff' + htmlDocument], {
                type: 'application/msword'
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (this.cvForm.nama ? this.cvForm.nama.replace(/\s+/g, '_') : 'CV_Kuberkah') + '_ATS.doc';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        },
        exportRequestToWord(req) {
            this.loadRequestToPreview(req.id);
            this.$nextTick(() => {
                setTimeout(() => {
                    this.exportToWord();
                }, 400);
            });
        },
        logout() {
            api.auth.logout().then(() => {
                localStorage.removeItem('user');
                this.$root.currentUser = null;
                this.$router.push({ name: 'landing' });
            });
        }
    }
};
