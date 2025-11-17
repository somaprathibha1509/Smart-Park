export default {
    template: `
        <div class="container mt-5">
            <div class="row justify-content-center">
                <div class="col-md-6 col-lg-4">
                    <div class="card p-4 shadow-sm">
                        <h3 class="card-title text-center mb-4">Login</h3>
                        <!-- Error Message Display -->
                        <div v-if="error" class="alert alert-danger">{{ error }}</div>
                        
                        <div class="mb-3">
                            <label for="email" class="form-label">Email address</label>
                            <input type="email" class="form-control" id="email" placeholder="Enter your email" v-model="email" />
                        </div>
                        <div class="mb-3">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" class="form-control" id="password" placeholder="Enter your password" v-model="password" />
                        </div>
                        <button class="btn btn-primary w-100" @click="submitLogin">Login</button>

                        <!-- ADDED THIS SECTION -->
                        <div class="text-center mt-3">
                            <p class="mb-0">Don't have an account? <router-link to="/register">Create one</router-link></p>
                        </div>
                        <!-- END OF ADDED SECTION -->

                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            email: null,
            password: null,
            error: null,
        }
    },
    methods: {
        async submitLogin() {
            this.error = null;
            try {
                const res = await fetch('/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: this.email,
                        password: this.password
                    })
                });

                const data = await res.json();

                if (res.ok) {
                    // Save the user data from the API response directly to localStorage.
                    localStorage.setItem('user', JSON.stringify(data));

                    // Commit the 'setUser' mutation to update the Vuex state.
                    this.$store.commit('setUser');

                    // Redirect to the correct dashboard based on the user's role.
                    const destination = data.role === 'admin' ? '/admin/dashboard' : '/dashboard';
                    
                    this.$router.push(destination).catch(() => {});

                } else {
                    this.error = data.message || 'Login failed. Please check your credentials.';
                }
            } catch (err) {
                console.error(err);
                this.error = 'An error occurred. Please try again later.';
            }
        }
    }
}
