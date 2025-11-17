export default {
    name: "AdminParkingLotsPage",
    template: `
        <div class="container-fluid mt-4">
            <div class="d-flex justify-content-between align-items-center mb-4 px-3">
                <h2>Parking Lots</h2>
                <button class="btn btn-primary" @click="showAddLotModal = true">+ Add Lot</button>
            </div>
            
            <div v-if="loading" class="text-center">Loading parking lots...</div>
            <div v-if="error" class="alert alert-danger">{{ error }}</div>

            <!-- Main Lots Display Area -->
            <div class="d-flex flex-wrap justify-content-center" v-if="!loading && !error">
                <!-- Parking Lot Card -->
                <div v-for="lot in parkingLots" :key="lot.id" class="card me-4 mb-4" style="width: 320px; border-radius: 12px;">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h5 class="card-title mb-0">{{ lot.name }}</h5>
                                <small class="text-muted">(Occupied: {{ lot.occupied }} / {{ lot.capacity }})</small>
                            </div>
                            <div>
                                <a href="#" @click.prevent="handleEditLot(lot)" class="card-link">edit</a>
                                <a href="#" @click.prevent="handleDeleteLot(lot.id)" class="card-link text-danger">delete</a>
                            </div>
                        </div>
                        <hr class="my-2">
                        <!-- Spots Grid -->
                        <div class="d-flex flex-wrap">
                            <div v-for="spot in lot.spots" :key="spot.id" 
                                 class="spot-box d-flex align-items-center justify-content-center"
                                 :class="spot.is_occupied ? 'bg-danger' : 'bg-success'"
                                 @click="openSpotViewModal(spot)">
                                {{ spot.is_occupied ? 'O' : 'A' }}
                            </div>
                        </div>
                    </div>
                </div>
                 <div v-if="!loading && parkingLots.length === 0" class="col text-center text-muted">
                    <p>No parking lots have been created yet. Click "+ Add Lot" to get started.</p>
                </div>
            </div>

            <!-- MODAL 1: View/Delete Parking Spot -->
            <div class="modal" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);" v-if="showSpotViewModal && selectedSpot">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">View/Delete Parking Spot</h5>
                            <button type="button" class="close" @click="closeSpotViewModal"><span>&times;</span></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3 row">
                                <label class="col-sm-3 col-form-label">ID:</label>
                                <div class="col-sm-9">
                                    <input type="text" readonly class="form-control-plaintext" :value="selectedSpot.id">
                                </div>
                            </div>
                            <div class="mb-3 row align-items-center">
                                <label class="col-sm-3 col-form-label">Status:</label>
                                <div class="col-sm-9">
                                    <button class="btn btn-sm" :class="selectedSpot.is_occupied ? 'btn-danger' : 'btn-success'" @click="selectedSpot.is_occupied ? viewSpotDetails(selectedSpot) : null" :disabled="!selectedSpot.is_occupied">
                                        {{ selectedSpot.is_occupied ? 'Occupied (Click to view)' : 'Available' }}
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer justify-content-between">
                             <!-- This button correctly calls "deleteSpot" -->
                             <button type="button" class="btn btn-danger" @click="deleteSpot(selectedSpot)" :disabled="selectedSpot.is_occupied">Delete Spot</button>
                            <button type="button" class="btn btn-secondary" @click="closeSpotViewModal">Close</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MODAL 2: Occupied Spot Details -->
            <div class="modal" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);" v-if="showSpotDetailsModal && selectedSpotDetails">
                 <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Occupied Parking Spot Details</h5>
                            <button type="button" class="close" @click="closeSpotDetailsModal"><span>&times;</span></button>
                        </div>
                        <div class="modal-body">
                            <div v-if="detailsLoading" class="text-center">Loading details...</div>
                            <div v-else>
                                <div class="mb-2 row"><label class="col-sm-5 col-form-label">Spot ID:</label><div class="col-sm-7"><input type="text" readonly class="form-control-plaintext" :value="selectedSpotDetails.spot_id"></div></div>
                                <div class="mb-2 row"><label class="col-sm-5 col-form-label">Customer ID:</label><div class="col-sm-7"><input type="text" readonly class="form-control-plaintext" :value="selectedSpotDetails.user_id"></div></div>
                                <div class="mb-2 row"><label class="col-sm-5 col-form-label">Vehicle Number:</label><div class="col-sm-7"><input type="text" readonly class="form-control-plaintext" :value="selectedSpotDetails.vehicle_number"></div></div>
                                <div class="mb-2 row"><label class="col-sm-5 col-form-label">Date/Time of Parking:</label><div class="col-sm-7"><input type="text" readonly class="form-control-plaintext" :value="new Date(selectedSpotDetails.start_time).toLocaleString()"></div></div>
                                <div class="mb-2 row"><label class="col-sm-5 col-form-label">Est. Parking Cost:</label><div class="col-sm-7"><input type="text" readonly class="form-control-plaintext" :value="'₹' + selectedSpotDetails.parking_cost + ' / hour'"></div></div>
                            </div>
                        </div>
                        <!-- --- NEW FUNCTIONALITY --- -->
                        <div class="modal-footer justify-content-between">
                            <button type="button" class="btn btn-warning" @click="forceReleaseSpot" :disabled="detailsLoading">
                                {{ detailsLoading ? 'Releasing...' : 'Force Release Spot' }}
                            </button>
                            <button type="button" class="btn btn-secondary" @click="closeSpotDetailsModal" :disabled="detailsLoading">Close</button>
                        </div>
                        <!-- --- END OF NEW FUNCTIONALITY --- -->
                    </div>
                </div>
            </div>

            <!-- Add/Edit Lot Modals -->
            <div class="modal" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);" v-if="showAddLotModal">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Add New Parking Lot</h5>
                            <button type="button" class="close" @click="closeAddModal"><span>&times;</span></button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group mb-2"><label>Lot Name</label><input type="text" class="form-control" v-model="newLot.name"></div>
                            <div class="form-group mb-2"><label>Address</label><input type="text" class="form-control" v-model="newLot.address"></div>
                            <div class="form-group mb-2"><label>Capacity</label><input type="number" min="1" class="form-control" v-model.number="newLot.capacity"></div>
                            <div class="form-group mb-2"><label>Price</label><input type="number" min="0" step="0.5" class="form-control" v-model.number="newLot.price"></div>
                        </div>
                        <div class="modal-footer"><button type="button" class="btn btn-secondary" @click="closeAddModal">Close</button><button type="button" class="btn btn-primary" @click="handleAddLot">Save Lot</button></div>
                    </div>
                </div>
            </div>
            <div class="modal" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);" v-if="showEditLotModal && editingLot">
                 <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Edit Parking Lot #{{ editingLot.id }}</h5>
                            <button type="button" class="close" @click="closeEditModal"><span>&times;</span></button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group mb-2"><label>Lot Name</label><input type="text" class="form-control" v-model="editingLot.name"></div>
                            <div class="form-group mb-2"><label>Address</label><input type="text" class="form-control" v-model="editingLot.address"></div>
                            <div class="form-group mb-2"><label>Capacity</label><input type="number" min="1" class="form-control" v-model.number="editingLot.capacity"></div>
                            <div class="form-group mb-2"><label>Price</label><input type="number" min="0" step="0.5" class="form-control" v-model.number="editingLot.price"></div>
                        </div>
                        <div class="modal-footer"><button type="button" class="btn btn-secondary" @click="closeEditModal">Close</button><button type="button" class="btn btn-primary" @click="handleUpdateLot">Save Changes</button></div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            parkingLots: [],
            loading: true,
            error: null,
            showAddLotModal: false, 
            newLot: { name: '', address: '', capacity: 10, price: 50.0 },
            showEditLotModal: false,
            editingLot: null,
            showSpotViewModal: false,
            selectedSpot: null,
            showSpotDetailsModal: false,
            selectedSpotDetails: null,
            detailsLoading: false,
        };
    },
    methods: {
        async fetchParkingLots() {
            this.loading = true;
            this.error = null;
            try {
                const res = await fetch('/api/admin/lots', {
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!res.ok) throw new Error('Failed to fetch parking lots.');
                const data = await res.json();
                this.parkingLots = data.map(lot => ({
                    ...lot,
                    occupied: lot.spots.filter(spot => spot.is_occupied).length
                }));
            } catch (e) {
                this.error = e.message;
            } finally {
                this.loading = false;
            }
        },
        async handleAddLot() {
            if (!this.newLot.name || !this.newLot.address || !this.newLot.capacity || !this.newLot.price) return alert('Please fill out all fields.');
            try {
                const res = await fetch('/api/admin/lots', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authentication-Token': this.$store.state.auth_token },
                    body: JSON.stringify(this.newLot)
                });
                if (!res.ok) throw new Error((await res.json()).message || 'Failed to create lot.');
                alert('Parking lot created successfully!');
                this.closeAddModal();
                await this.fetchParkingLots();
            } catch(e) { alert(e.message); }
        },
        handleEditLot(lot) {
            this.editingLot = { ...lot }; 
            this.showEditLotModal = true;
        },
        async handleUpdateLot() {
            if (!this.editingLot) return;
            try {
                const res = await fetch('/api/admin/lots/' + this.editingLot.id, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', 'Authentication-Token': this.$store.state.auth_token },
                    body: JSON.stringify(this.editingLot)
                });
                if (!res.ok) throw new Error((await res.json()).message || 'Failed to update lot.');
                alert('Parking lot updated successfully!');
                this.closeEditModal();
                await this.fetchParkingLots();
            } catch(e) { alert(e.message); }
        },
        async handleDeleteLot(lotId) {
            if (!confirm(`Are you sure you want to delete lot #${lotId}? This will also delete all its spots.`)) return;
            try {
                const res = await fetch('/api/admin/lots/' + lotId, {
                    method: 'DELETE',
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message);
                alert(data.message);
                await this.fetchParkingLots();
            } catch (e) { alert(e.message); }
        },
        closeAddModal() {
            this.showAddLotModal = false;
            this.newLot = { name: '', address: '', capacity: 10, price: 50.0 };
        },
        closeEditModal() {
            this.showEditLotModal = false;
            this.editingLot = null;
        },
        openSpotViewModal(spot) {
            this.selectedSpot = spot;
            this.showSpotViewModal = true;
        },
        closeSpotViewModal() {
            this.showSpotViewModal = false;
            this.selectedSpot = null;
        },
        async viewSpotDetails(spot) {
            this.detailsLoading = true;
            this.closeSpotViewModal();
            this.showSpotDetailsModal = true;
            try {
                const res = await fetch(`/api/admin/spots/${spot.id}/details`, {
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                if (!res.ok) {
                     const errorData = await res.json();
                     throw new Error(errorData.message || 'Could not fetch spot details.');
                }
                this.selectedSpotDetails = await res.json();
            } catch (e) {
                alert(e.message);
                this.closeSpotDetailsModal();
            } finally {
                this.detailsLoading = false;
            }
        },
        closeSpotDetailsModal() {
            this.showSpotDetailsModal = false;
            this.selectedSpotDetails = null;
        },
        async deleteSpot(spot) {
            if (!confirm(`Are you sure you want to delete spot ${spot.spot_number}?`)) return;
            try {
                const res = await fetch(`/api/admin/spots/${spot.id}`, {
                    method: 'DELETE',
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message);
                alert(data.message);
                this.closeSpotViewModal();
                await this.fetchParkingLots();
            } catch (e) {
                alert(e.message);
            }
        },
        // --- NEW FUNCTIONALITY ---
        async forceReleaseSpot() {
            if (!this.selectedSpotDetails) return;

            const spotId = this.selectedSpotDetails.spot_id;
            const spotNumber = this.selectedSpotDetails.spot_number;
            
            if (!confirm(`Are you sure you want to force-release spot #${spotNumber}? This will end the user's active session.`)) return;

            this.detailsLoading = true;
            try {
                const res = await fetch(`/api/admin/release-spot/${spotId}`, {
                    method: 'POST',
                    headers: { 'Authentication-Token': this.$store.state.auth_token },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message);
                
                alert(data.message);
                this.closeSpotDetailsModal();
                await this.fetchParkingLots(); // Refresh the main page grid

            } catch (e) {
                alert(e.message);
            } finally {
                this.detailsLoading = false;
            }
        } // <--- THIS COMMA WAS MISSING. IT IS NOW FIXED.
        // --- END OF NEW FUNCTIONALITY ---
    },
    async mounted() {
        await this.fetchParkingLots();
        const style = document.createElement('style');
        style.innerHTML = `
            .spot-box {
                width: 30px;
                height: 30px;
                border: 1px solid rgba(255, 255, 255, 0.5);
                color: white;
                font-weight: bold;
                margin: 2px;
                border-radius: 4px;
                cursor: pointer;
                transition: transform 0.1s ease-in-out;
            }
            .spot-box:hover {
                transform: scale(1.1);
                border-color: white;
            }
        `;
        document.head.appendChild(style);
    },
};