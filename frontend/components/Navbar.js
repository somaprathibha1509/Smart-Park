export default {
    name: "Navbar",
    template: `
        <nav :class="navbarClass">
            <div class="container-fluid">
                <!-- Brand Logo/Name -->
                <router-link class="navbar-brand" :to="homeLink">Smart Park™</router-link>

                <!-- Navbar Toggler for mobile -->
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span class="navbar-toggler-icon"></span>
                </button>

                <!-- Navbar Links -->
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                        <!-- Admin Links -->
                        <template v-if="isAdmin">
                            <li class="nav-item">
                                <router-link class="nav-link" to="/admin/dashboard">Dashboard</router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link" to="/admin/parking-lots">Parking Lots</router-link>
                            </li>
                             <li class="nav-item">
                                <router-link class="nav-link" to="/admin/users">Users</router-link>
                            </li>
                             <!-- --- ADDED SEARCH LINK --- -->
                             <li class="nav-item">
                                <router-link class="nav-link" to="/admin/search">Search</router-link>
                            </li>
                             <li class="nav-item">
                                <router-link class="nav-link" to="/admin/parking-history">History</router-link>
                            </li>
                             <li class="nav-item">
                                <router-link class="nav-link" to="/admin/summary">Summary</router-link>
                            </li>
                        </template>

                        <!-- User Links -->
                        <template v-if="isUser">
                            <li class="nav-item">
                                <router-link class="nav-link" to="/dashboard">Home</router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link" to="/available-parking">Find Parking</router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link" to="/reserved-parking">My Reservations</router-link>
                            </li>
                            <li class="nav-item">
                                <router-link class="nav-link" to="/parking-history">My History</router-link>
                            </li>
                        </template>
                    </ul>

                    <!-- Right-aligned items -->
                    <div class="d-flex align-items-center">
                        <!-- Logged In User Info -->
                        <template v-if="isLoggedIn">
                            <span class="navbar-text me-3">
                                Welcome, {{ userEmail }}
                            </span>
                            <button class="btn btn-danger" @click="logout">Logout</button>
                        </template>
                        
                        <!-- Logged Out Buttons (conditionally shown) -->
                        <template v-if="shouldShowAuthButtons">
                            <router-link to="/login" class="btn btn-outline-light me-2">Login</router-link>
                            <router-link to="/register" class="btn btn-light">Register</router-link>
                        </template>
                    </div>
                </div>
            </div>
        </nav>
    `,
    computed: {
        isLoggedIn() {
            return this.$store.state.loggedIn;
        },
        userEmail() {
            return this.$store.state.user_email;
        },
        isUser() {
            return this.isLoggedIn && this.$store.state.role === 'user';
        },
        isAdmin() {
            return this.isLoggedIn && this.$store.state.role === 'admin';
        },
        homeLink() {
            if (this.isAdmin) return '/admin/dashboard';
            if (this.isUser) return '/dashboard';
            return '/';
        },
        navbarClass() {
            let baseClass = 'navbar navbar-expand-lg';
            if (this.isAdmin) return baseClass + ' navbar-dark bg-success';
            if (this.isUser) return baseClass + ' navbar-dark bg-primary';
            return baseClass + ' navbar-dark bg-dark';
        },
        shouldShowAuthButtons() {
            const authPages = ['/', '/login', '/register'];
            return !this.isLoggedIn && !authPages.includes(this.$route.path);
        }
    },
    methods: {
        logout() {
            this.$store.commit('logout');
            this.$router.push('/login').catch(() => {});
        }
    }
}

