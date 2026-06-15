// frontend/js/app.js
const routes = [
    { path: '/', component: Landing, name: 'landing' },
    { path: '/auth', component: Auth, name: 'auth' },
    { path: '/cv-creator', component: CvCreator, name: 'cv-creator', meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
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
            next({ name: 'auth', query: { redirect: to.fullPath } });
        } else {
            next();
        }
    } else {
        if (to.name === 'auth' && isAuthenticated) {
            if (user && user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                next({ name: 'cv-creator' });
            }
        } else {
            next();
        }
    }
});

const app = Vue.createApp({
    data() {
        return {
            currentUser: null,
            theme: 'light'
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
            const savedTheme = localStorage.getItem('theme') || 'light';
            this.theme = savedTheme;
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        },
        toggleTheme() {
            const newTheme = this.theme === 'light' ? 'dark' : 'light';
            this.theme = newTheme;
            localStorage.setItem('theme', newTheme);
            if (newTheme === 'dark') {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        },
        logout() {
            api.auth.logout().then(() => {
                localStorage.removeItem('user');
                this.currentUser = null;
                router.push({ name: 'landing' });
            }).catch(err => {
                console.error("Logout failed:", err);
                localStorage.removeItem('user');
                this.currentUser = null;
                router.push({ name: 'landing' });
            });
        }
    }
});

app.use(router);
app.mount('#app');
