export default {
    name: "AdminSearchPage",
    template: `
        <div class="container-fluid mt-4">
            <h2 class="mb-4 px-3">Admin Search</h2>

            <!-- SEARCH BAR -->
            <div class="row justify-content-center mb-4 px-3">
                <div class="col-md-8">
                    <div class="input-group">
                        <select class="form-select" style="max-width: 180px;" v-model="searchBy">
                            <option value="user_id">Search by User ID</option>
                            <option value="location">Search by Location</option>
                            <option value="spot_id">Search by Spot ID</option>
                        </select>
                        <input type="text" class="form-control" placeholder="Enter search term..." v-model="searchString" @keyup.enter="performSearch">
                        <button class="btn btn-primary" type="button" @click="performSearch" :disabled="loading">
                            <span v-if="loading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            {{ loading ? 'Searching...' : 'Search' }}
                        </button>
                    </div>
                </div>
            </div>
            
            <div v-if="error" class="alert alert-danger">{{ error }}</div>

            <!-- SEARCH RESULTS -->
            <div v-if="results && !loading">
                <!-- User Results -->
                <div v-if="results.users && results.users.length > 0">
                    <h4 class="px-3">User Results</h4>
                    <table class="table table-hover">
                        <thead>
                            <tr><th>ID</th><th>Name</th><th>Email</th><th>Vehicle Number</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="user in results.users" :key="'user-'+user.id">
                                <td>{{ user.id }}</td>
                                <td>{{ user.first_name }} {{ user.last_name }}</td>
                                <td>{{ user.email }}</td>
                                <td>{{ user.vehicle_number }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Parking Lot Results -->
                <div v-if="results.lots && results.lots.length > 0" class="mt-4">
                    <h4 class="px-3">Parking Lot Results</h4>
                    <div class="d-flex flex-wrap justify-content-center">
                        <div v-for="lot in results.lots" :key="'lot-'+lot.id" class="card me-4 mb-4" style="width: 320px; border-radius: 12px;">
                            <div class="card-body">
                                <h5 class="card-title">{{ lot.name }}</h5>
                                <small class="text-muted">{{ lot.address }}</small>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Parking Spot Results -->
                 <div v-if="results.spots && results.spots.length > 0" class="mt-4">
                    <h4 class="px-3">Parking Spot Results</h4>
                    <table class="table table-hover">
                        <thead>
                            <tr><th>Spot ID</th><th>Spot Number</th><th>Lot Name</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="spot in results.spots" :key="'spot-'+spot.id">
                                <td>{{ spot.id }}</td>
                                <td>{{ spot.spot_number }}</td>
                                <td>{{ spot.lot_name }}</td>
                                <td>
                                    <span class="badge" :class="spot.is_occupied ? 'bg-danger' : 'bg-success'">
                                        {{ spot.is_occupied ? 'Occupied' : 'Available' }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div v-if="!results.users.length && !results.lots.length && !results.spots.length" class="text-center text-muted mt-5">
                    <h4>No results found for your query.</h4>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            loading: false,
            error: null,
            searchBy: 'user_id',
            searchString: '',
            results: null,
        };
    },
    methods: {
        async performSearch() {
            if (!this.searchString.trim()) {
                this.results = null;
                return;
            }
            this.loading = true;
            this.error = null;
            this.results = null;

            try {
                const res = await fetch(`/api/admin/search?search_by=${this.searchBy}&search_string=${this.searchString.trim()}`, {
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!res.ok) throw new Error('Search failed.');
                this.results = await res.json();
            } catch (e) {
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        },
    },
};
