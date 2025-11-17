export default {
    name: "UserDashboardPage",
    template: `
        <div class="container mt-4">
            <div v-if="loading" class="text-center">Loading dashboard...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>

            <div v-if="!loading && !error">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2>User Dashboard</h2>
                    <button class="btn btn-outline-dark" @click="triggerUserExport" :disabled="exporting">
                        <i class="bi bi-download"></i> {{ exporting ? 'Processing...' : 'Export History CSV' }}
                    </button>
                </div>

                <div class="row mb-4">
                    <div class="col-md-6 mb-3" v-for="stat in summaryStats" :key="stat.label">
                        <div class="card text-white bg-primary shadow-sm h-100">
                            <div class="card-body d-flex flex-column justify-content-center align-items-center">
                                <h5 class="card-title">{{ stat.label }}</h5>
                                <p class="card-text display-6 fw-bold">{{ stat.value }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-6 mb-4">
                        <div class="card shadow-sm h-100">
                            <div class="card-body">
                                <h5 class="card-title text-muted mb-3">Monthly Spend (₹)</h5>
                                <div style="position: relative; height: 250px;">
                                    <canvas id="monthlySpendChart"></canvas>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-md-6 mb-4">
                        <div class="card shadow-sm h-100">
                            <div class="card-body">
                                <h5 class="card-title text-muted mb-3">Visits per Parking Lot</h5>
                                <div style="position: relative; height: 250px;">
                                    <canvas id="lotUsageChart"></canvas>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            summaryStats: [],
            monthlySpend: {},
            lotUsage: {}, // Data for the second chart
            loading: true,
            error: null,
            exporting: false,
            // Instances to manage chart lifecycle
            spendChartInstance: null,
            usageChartInstance: null,
        };
    },
    methods: {
        async fetchDashboardData() {
            this.loading = true;
            this.error = null;
            try {
                const res = await fetch('/api/user/dashboard', {
                    headers: { 'Authentication-Token': this.$store.state.auth_token }
                });
                if (!res.ok) throw new Error('Could not fetch dashboard data.');
                
                const data = await res.json();
                this.summaryStats = data.summaryStats;
                this.monthlySpend = data.monthlySpend;
                this.lotUsage = data.lotUsage;

                this.loading = false;

                // Render charts after DOM update
                this.$nextTick(() => {
                    this.renderSpendChart();
                    this.renderUsageChart();
                });

            } catch (e) {
                this.error = e.message;
                this.loading = false;
            }
        },
        renderSpendChart() {
            if (this.spendChartInstance) this.spendChartInstance.destroy();
            
            const ctx = document.getElementById('monthlySpendChart').getContext('2d');
            this.spendChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: this.monthlySpend.labels || [],
                    datasets: [{
                        label: 'Cost',
                        data: this.monthlySpend.data || [],
                        backgroundColor: 'rgba(54, 162, 235, 0.6)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1,
                        barThickness: 40,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true } }
                }
            });
        },
        renderUsageChart() {
            if (this.usageChartInstance) this.usageChartInstance.destroy();

            const ctx = document.getElementById('lotUsageChart').getContext('2d');
            this.usageChartInstance = new Chart(ctx, {
                type: 'doughnut', // Pie/Doughnut chart for distribution
                data: {
                    labels: this.lotUsage.labels || [],
                    datasets: [{
                        data: this.lotUsage.data || [],
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(75, 192, 192, 0.7)',
                            'rgba(255, 206, 86, 0.7)',
                            'rgba(153, 102, 255, 0.7)',
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                }
            });
        },
        async triggerUserExport() {
            this.exporting = true;
            try {
                const startRes = await fetch('/api/user/trigger-export', {
                    method: 'POST',
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!startRes.ok) throw new Error("Failed to start export.");
                
                const { task_id } = await startRes.json();
                
                const interval = setInterval(async () => {
                    const statusRes = await fetch(`/api/user/download-export/${task_id}`);
                    if (statusRes.ok) {
                        clearInterval(interval); 
                        window.open(`/api/user/download-export/${task_id}`); 
                        this.exporting = false;
                    } else if (statusRes.status !== 202) {
                        clearInterval(interval);
                        this.exporting = false;
                        alert("Export failed.");
                    }
                }, 2000);
            } catch (e) {
                alert(e.message);
                this.exporting = false;
            }
        }
    },
    async mounted() {
        await this.fetchDashboardData();
    },
}