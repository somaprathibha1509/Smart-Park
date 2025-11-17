export default {
    name: "AdminSummaryPage",
    template: `
        <div class="container mt-4">
            <h2 class="mb-4">Summary & Reports</h2>
            <div v-if="loading" class="text-center">Loading chart data...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>
            
            <div v-if="!loading && !error">
                <div class="row">
                    <div class="col-md-6 mb-4">
                        <div class="card shadow-sm">
                            <div class="card-body">
                                <h5 class="card-title">Overall Spot Status</h5>
                                <canvas id="spotStatusChart"></canvas>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 mb-4">
                        <div class="card shadow-sm">
                            <div class="card-body">
                                <h5 class="card-title">Revenue per Lot (₹)</h5>
                                 <canvas id="revenueChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row mt-4">
                    </div>
            </div>
        </div>
    `,
    data() {
        return {
            loading: true,
            error: null,
            // Chart instances to manage them
            spotStatusChartInstance: null,
            revenueChartInstance: null,
        };
    },
    methods: {
        async fetchChartData() {
    this.loading = true;
    this.error = null;
    try {
        const res = await fetch('/api/admin/chart-summary', {
            headers: { 'Authentication-Token': this.$store.state.auth_token },
        });
        if (!res.ok) throw new Error('Could not fetch chart data.');
        const chartData = await res.json();

        // 1. Set loading to false FIRST. This will make the v-if show the canvas.
        this.loading = false;

        // 2. Wait for Vue to update the DOM.
        this.$nextTick(() => {
            // 3. NOW, render the charts, because the canvas elements are guaranteed to exist.
            this.renderSpotStatusChart(chartData.spotStatus);
            this.renderRevenueChart(chartData.revenuePerLot);
        });

    } catch (e) {
        this.error = e.message;
        this.loading = false; // Also set loading to false on error
    }
    // The 'finally' block is no longer needed here
},
        renderSpotStatusChart(data) {
            // Destroy old chart instance if it exists
            if (this.spotStatusChartInstance) {
                this.spotStatusChartInstance.destroy();
            }
            const ctx = document.getElementById('spotStatusChart').getContext('2d');
            this.spotStatusChartInstance = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Spot Status',
                        data: data.data,
                        backgroundColor: ['rgba(255, 99, 132, 0.7)', 'rgba(75, 192, 192, 0.7)'],
                        borderColor: ['#fff', '#fff'],
                        borderWidth: 2
                    }]
                },
            });
        },
        renderRevenueChart(data) {
             // Destroy old chart instance if it exists
            if (this.revenueChartInstance) {
                this.revenueChartInstance.destroy();
            }
            const ctx = document.getElementById('revenueChart').getContext('2d');
            this.revenueChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.labels,
                    datasets: [{
                        label: 'Total Revenue (₹)',
                        data: data.data,
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: { scales: { y: { beginAtZero: true } } }
            });
        }
    },
    async mounted() {
        // Call the data fetching method when the component loads
        await this.fetchChartData();
    },
}