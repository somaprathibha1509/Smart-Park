export default {
    template: `
        <div class="container mt-5">
            <div class="row justify-content-center">
                <div class="col-md-6 col-lg-5">
                    <div class="card p-4 shadow-sm">
                        <h3 class="card-title text-center mb-4">Create Account</h3>
                        
                        <!-- Error Message Display -->
                        <div v-if="error" class="alert alert-danger">{{ error }}</div>
                        <!-- Success Message Display -->
                        <div v-if="success" class="alert alert-success">{{ success }}</div>
                        
                        <div class="mb-3">
                            <label for="fname" class="form-label">First Name</label>
                            <input type="text" class="form-control" id="fname" placeholder="John" v-model="first_name" />
                        </div>
                        <div class="mb-3">
                            <label for="lname" class="form-label">Last Name</label>
                            <input type="text" class="form-control" id="lname" placeholder="Doe" v-model="last_name" />
                        </div>
                        <div class="mb-3">
                            <label for="vehicle" class="form-label">Vehicle Number</label>
                            <input type="text" class="form-control" id="vehicle" placeholder="XX00XX0000" v-model="vehicle_number" />
                        </div>
                        <div class="mb-3">
                            <label for="email" class="form-label">Email address</label>
                            <input type="email" class="form-control" id="email" placeholder="you@example.com" v-model="email" />
                        </div>
                        <div class="mb-3">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" class="form-control" id="password" placeholder="Choose a strong password" v-model="password" />
                        </div>
                        <button class="btn btn-success w-100" @click="submitRegister">Register</button>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            // Fields required by the User model
            first_name: null,
            last_name: null,
            vehicle_number: null,
            email: null,
            password: null,
            // For user feedback
            error: null,
            success: null,
        }
    },
    methods: {
        async submitRegister() {
            try {
                const res = await fetch(location.origin + '/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        first_name: this.first_name,
                        last_name: this.last_name,
                        vehicle_number: this.vehicle_number,
                        email: this.email,
                        password: this.password,
                    })
                });

                if (res.ok) {
                    console.log('we are register');
                    this.success = "User registered successfully!";
                } else {
                    const errData = await res.json();
                    this.error = errData.message || errData.error || "Registration failed";
                }
            } catch (err) {
                console.error(err);
                this.error = "Something went wrong!";
            }
        }
    }
}
