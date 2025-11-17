export default {
    name: "AdminParkingHistoryPage",
    template: `
        <div class="container-fluid mt-4">
            <h2 class="mb-4">Parking History (All Users)</h2>
            <div v-if="loading" class="text-center">Loading history...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>
            <div class="card shadow-sm" v-if="!loading && !error">
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>History ID</th><th>User Email</th><th>Vehicle No.</th>
                                    <th>Spot No.</th>
                                    <th>Lot Name</th>
                                    <th>Start Time</th><th>End Time</th><th>Cost (₹)</th><th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in history" :key="item.id">
                                    <td>{{ item.id }}</td><td>{{ item.user_email }}</td><td>{{ item.vehicle_number }}</td>
                                    <td>{{ item.spot_number }}</td>
                                    <td>
                                        {{ item.lot_name }}
                                        <span v-if="!item.lot_is_active" class="badge bg-secondary">Deactivated</span>
                                    <td>{{ new Date(item.start_time).toLocaleString() }}</td>
                                    <td>{{ item.end_time ? new Date(item.end_time).toLocaleString() : '-' }}</td>
                                    <td>{{ item.total_cost || 0 }}</td><td>{{ item.status }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            history: [],
            loading: true,
            error: null,
        };
    },
    methods: {
        async fetchAllHistory() {
            this.loading = true;
            this.error = null;
            try {
                const res = await fetch('/api/admin/history', {
                    headers: {
                        'Authentication-Token': this.$store.state.auth_token,
                    },
                });
                if (!res.ok) {
                    throw new Error('Could not fetch parking history.');
                }
                this.history = await res.json();
            } catch (e) {
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        }
    },
    async mounted() {
        await this.fetchAllHistory();
    },
}