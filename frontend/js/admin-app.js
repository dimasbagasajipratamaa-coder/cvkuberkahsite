// frontend/js/admin-app.js
const routes = [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', component: AdminLogin, name: 'admin-login' },
    { path: '/dashboard', component: AdminDashboard, name: 'admin-dashboard', meta: { requiresAuth: true, requiresAdmin: true } },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
];

const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
});

router.beforeEach((to, from, next) => {
    const userStr = localStorage.getItem('user');
    const isAuthenticated = !!userStr;
    const user = isAuthenticated ? JSON.parse(userStr) : null;
    
    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!isAuthenticated) {
            next({ name: 'admin-login' });
        } else {
            if (user && user.role === 'admin') {
                next();
            } else {
                // If they are a customer, send them back to the customer page!
                window.location.href = 'index.html';
            }
        }
    } else {
        if (to.name === 'admin-login' && isAuthenticated && user && user.role === 'admin') {
            next({ name: 'admin-dashboard' });
        } else {
            next();
        }
    }
});

const app = Vue.createApp({
    data() {
        return {
            currentUser: null,
            theme: 'dark'
        };
    },
    created() {
        this.checkSession();
        this.initTheme();
    },
    methods: {
        checkSession() {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                this.currentUser = JSON.parse(userStr);
            }
        },
        initTheme() {
            const savedTheme = localStorage.getItem('admin-theme') || 'dark';
            this.theme = savedTheme;
            if (savedTheme === 'dark') {
                document.body.classList.add('admin-dark-mode');
            } else {
                document.body.classList.remove('admin-dark-mode');
            }
        },
        toggleTheme() {
            const newTheme = this.theme === 'light' ? 'dark' : 'light';
            this.theme = newTheme;
            localStorage.setItem('admin-theme', newTheme);
            if (newTheme === 'dark') {
                document.body.classList.add('admin-dark-mode');
            } else {
                document.body.classList.remove('admin-dark-mode');
            }
        },
        logout() {
            api.auth.logout().then(() => {
                localStorage.removeItem('user');
                this.currentUser = null;
                this.$router.push({ name: 'admin-login' });
            }).catch(err => {
                console.error("Logout failed:", err);
                localStorage.removeItem('user');
                this.currentUser = null;
                this.$router.push({ name: 'admin-login' });
            });
        }
    }
});

app.use(router);
app.mount('#app');
