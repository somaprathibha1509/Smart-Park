export default {
    name: "AdminDashboardPage",
    template: `
        <div class="container mt-4">
            <h2 class="mb-4">Admin Dashboard</h2>
            
            <div v-if="statsLoading" class="text-center">Loading dashboard data...</div>
            <div v-if="statsError" class="alert alert-danger">{{ statsError }}</div>

            <div v-if="!statsLoading && !statsError">
                <div class="row">
                    <div class="col-md-3 mb-3" v-for="stat in summaryStats" :key="stat.label">
                        <div class="card text-white bg-info shadow">
                            <div class="card-body">
                                <h5 class="card-title">{{ stat.label }}</h5>
                                <p class="card-text fs-4">{{ stat.value }}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row mt-4">
                <div class="col">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Export All Parking Data</h5>
                            <p>
                                Trigger a background job to generate a CSV file of all parking history. 
                                The file will open in a new tab when ready.
                            </p>
                            <button class="btn btn-success" @click="create_csv" :disabled="exporting">
                                {{ exporting ? 'Processing Report...' : 'Get Parking Data' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <hr class="my-4">
            <h2 class="mb-4">Live Lot Status</h2>
            <div v-if="lotsLoading" class="text-center">Loading parking lots...</div>
            <div v-if="lotsError" class="alert alert-danger">{{ lotsError }}</div>

            <div class="card shadow-sm" v-if="!lotsLoading && !lotsError">
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead>
                                <tr>
                                    <th>Lot Name</th>
                                    <th>Address</th>
                                    <th>Price (₹/hr)</th>
                                    <th>Capacity</th>
                                    <th>Occupied</th>
                                    <th>Available</th>
                                    <th style="min-width: 150px;">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="parkingLots.length === 0">
                                    <td colspan="7" class="text-center text-muted">No parking lots have been created yet.</td>
                                </tr>
                                <tr v-for="lot in parkingLots" :key="lot.id">
                                    <td><strong>{{ lot.name }}</strong></td>
                                    <td>{{ lot.address }}</td>
                                    <td>{{ lot.price.toFixed(2) }}</td>
                                    <td>{{ lot.capacity }}</td>
                                    <td>{{ lot.occupied }}</td>
                                    <td>{{ lot.capacity - lot.occupied }}</td>
                                    <td>
                                        <div class="progress" style="height: 25px; font-size: .85rem; font-weight: bold;">
                                            <div class="progress-bar bg-danger" role="progressbar" 
                                                 :style="{ width: (lot.occupied / lot.capacity * 100) + '%' }">
                                                 {{ lot.occupied > 0 ? lot.occupied : '' }}
                                            </div>
                                            <div class="progress-bar bg-success" role="progressbar" 
                                                 :style="{ width: ((lot.capacity - lot.occupied) / lot.capacity * 100) + '%' }">
                                                 {{ (lot.capacity - lot.occupied) > 0 ? (lot.capacity - lot.occupied) : '' }}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="card-footer bg-transparent border-0 text-end">
                        <small class="text-muted">For detailed spot-by-spot status, please visit the <router-link to="/admin/parking-lots">Parking Lots</router-link> page.</small>
                    </div>
                </div>
            </div>
            </div>
    `,
    data() {
        return {
            // Data for summary cards
            summaryStats: [],
            statsLoading: true,
            statsError: null,
            // Data for export card
            exporting: false,
            // Data for parking lot table
            parkingLots: [],
            lotsLoading: true,
            lotsError: null,
        };
    },
    methods: {
        // --- Method for Summary Cards ---
        async fetchStats() {
            this.statsLoading = true;
            this.statsError = null;
            try {
                const res = await fetch('/api/admin/summary', {
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!res.ok) throw new Error('Could not fetch dashboard summary.');
                const data = await res.json();
                this.summaryStats = data.summaryStats;
            } catch (e) {
                this.statsError = e.message;
            } finally {
                this.statsLoading = false;
            }
        },
        
        // --- Method for Export Card ---
        async create_csv() {
            this.exporting = true;
            try {
                const startRes = await fetch('/api/admin/trigger-export', {
                    method: 'POST',
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!startRes.ok) throw new Error("Failed to start the export task.");
                
                const { task_id } = await startRes.json();
                
                const interval = setInterval(async () => {
                    const statusRes = await fetch(`/api/admin/download-export/${task_id}`);
                    if (statusRes.ok) {
                        console.log('Data is ready!');
                        clearInterval(interval); 
                        window.open(`/api/admin/download-export/${task_id}`); 
                        this.exporting = false;
                    } else if (statusRes.status !== 202) {
                        console.error('Export failed or task not found.');
                        alert('Could not generate the report. Please try again later.');
                        clearInterval(interval);
                        this.exporting = false;
                    }
                }, 2000);

            } catch (e) {
                alert(e.message);
                this.exporting = false;
            }
        },

        // --- Methods for Lot Table ---
        async fetchParkingLots() {
            this.lotsLoading = true;
            this.lotsError = null;
            try {
                const res = await fetch('/api/admin/lots', {
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!res.ok) throw new Error('Failed to fetch parking lots.');
                const data = await res.json();
                this.parkingLots = data.map(lot => ({
                    ...lot,
                    // Calculate occupied count from the spots list
                    occupied: lot.spots.filter(spot => spot.is_occupied).length
                }));
            } catch (e) {
                this.lotsError = e.message;
            } finally {
                this.lotsLoading = false;
            }
        },
    },
    async mounted() {
        // Fetch both sets of data when the page loads
        this.fetchStats();
        this.fetchParkingLots();

        // The CSS for .spot-box has been removed as it's no longer used here.
    },
}