export default {
    name: "ParkingHistoryPage",
    template: `
        <div class="container mt-4">
            <h2 class="mb-4">Parking History</h2>
            <div v-if="loading" class="text-center">Loading history...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>
            <div class="card shadow-sm" v-if="!loading && !error">
                <div class="card-body">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>History ID</th>
                                <th>Spot Number</th>
                                <th>Lot Name</th>
                                <th>Start Time</th>
                                <th>End Time</th>
                                <th>Cost (₹)</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in history" :key="item.id">
                                <td>{{ item.id }}</td>
                                <td>{{ item.spot_number }}</td>
                                <td>{{ item.lot_name }}</td>
                                <td>{{ new Date(item.start_time).toLocaleString() }}</td>
                                <td>{{ item.end_time ? new Date(item.end_time).toLocaleString() : '-' }}</td>
                                <td>{{ item.total_cost || 0 }}</td>
                                <td>{{ item.status }}</td>
                            </tr>
                        </tbody>
                    </table>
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
        async fetchHistory() {
            this.loading = true;
            this.error = null;
            try {
                const res = await fetch('/api/user/history', {
                    headers: {
                        'Authentication-Token': this.$store.state.auth_token,
                    },
                });
                if (!res.ok) {
                    throw new Error('Could not fetch your parking history.');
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
        await this.fetchHistory();
    },
}