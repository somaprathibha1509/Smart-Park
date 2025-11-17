export default {
    name: "ReservedParkingPage",
    template: `
        <div class="container mt-4">
            <h2 class="mb-4">My Active Parkings</h2>
            <div v-if="loading" class="text-center">Loading active reservations...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>
            <div v-if="success" class="alert alert-success">{{ success }}</div>
            <div class="card shadow-sm" v-if="!loading && !error">
                <div class="card-body">
                    <p v-if="!activeReservations.length">You have no active reservations.</p>
                    <table class="table" v-else>
                        <thead>
                            <tr>
                                <th>Reservation ID</th>
                                <th>Spot Number</th>
                                <th>Lot Name</th>
                                <th>Start Time</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="res in activeReservations" :key="res.id">
                                <td>{{ res.id }}</td>
                                <td>{{ res.spot_number }}</td>
                                <td>{{ res.lot_name }}</td>
                                <td>{{ new Date(res.start_time).toLocaleString() }}</td>
                                <td>
                                    <button class="btn btn-warning btn-sm me-2" @click="cancel(res.id)">Cancel</button>
                                    <button class="btn btn-success btn-sm" @click="checkout(res.id)">Checkout</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            activeReservations: [],
            loading: true,
            error: null,
            success: null,
        };
    },
    methods: {
        async fetchActiveReservations() {
            this.loading = true;
            this.error = null;
            this.success = null;
            try {
                const res = await fetch('/api/user/reservations/active', {
                     headers: {
                        'Authentication-Token': this.$store.state.auth_token,
                    },
                });
                 if (!res.ok) {
                    throw new Error('Could not fetch active reservations.');
                }
                this.activeReservations = await res.json();
            } catch(e) {
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        },
        async cancel(reservationId) {
            if (confirm("Are you sure you want to cancel this reservation?")) {
                await this.updateReservation(reservationId, 'cancel', 'Reservation cancelled.');
            }
        },
        async checkout(reservationId) {
            if (confirm("Checkout this reservation and release the spot?")) {
                await this.updateReservation(reservationId, 'checkout', 'Checkout successful.');
            }
        },
        async updateReservation(id, action, successMessage) {
            this.error = null;
            this.success = null;
            try {
                const res = await fetch(`/api/user/reservations/${id}/${action}`, {
                    method: 'POST',
                    headers: {
                       'Authentication-Token': this.$store.state.auth_token,
                    },
                });
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data.message || `Failed to ${action}.`);
                }
                this.success = successMessage;
                await this.fetchActiveReservations(); // Refresh the list
            } catch(e) {
                this.error = e.message;
            }
        }
    },
    async mounted() {
        await this.fetchActiveReservations();
    },
}