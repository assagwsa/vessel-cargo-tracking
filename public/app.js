// Global variables
let cargoData = [];
let editingIndex = -1;
let currentVessel = null;
let isSearchActive = false;
let currentSearchResults = [];
let currentUser = null;
let isLoginMode = true;

// Authentication functions
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupAuthListeners();
});

function setupAuthListeners() {
    const authForm = document.getElementById('authForm');
    const authToggleLink = document.getElementById('authToggleLink');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (authForm) authForm.addEventListener('submit', handleAuth);
    if (authToggleLink) authToggleLink.addEventListener('click', toggleAuthMode);
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    const authTitle = document.getElementById('authTitle');
    const authSubmit = document.getElementById('authSubmit');
    const authToggleText = document.getElementById('authToggleText');
    const authToggleLink = document.getElementById('authToggleLink');
    
    if (isLoginMode) {
        if (authTitle) authTitle.textContent = '🚢 Login to Vessel Cargo Tracker';
        if (authSubmit) authSubmit.textContent = 'Login';
        if (authToggleText) authToggleText.textContent = "Don't have an account? ";
        if (authToggleLink) authToggleLink.textContent = 'Register here';
    } else {
        if (authTitle) authTitle.textContent = '🚢 Register for Vessel Cargo Tracker';
        if (authSubmit) authSubmit.textContent = 'Register';
        if (authToggleText) authToggleText.textContent = 'Already have an account? ';
        if (authToggleLink) authToggleLink.textContent = 'Login here';
    }
}

async function handleAuth(e) {
    e.preventDefault();
    const usernameEl = document.getElementById('authUsername');
    const passwordEl = document.getElementById('authPassword');
    
    if (!usernameEl || !passwordEl) return;
    
    const username = usernameEl.value;
    const password = passwordEl.value;
    
    const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
    
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            const currentUserEl = document.getElementById('currentUser');
            if (currentUserEl) currentUserEl.textContent = currentUser.username;
            showMainApp();
            loadData();
        } else {
            alert(data.message || 'Authentication failed');
        }
    } catch (error) {
        console.error('Auth error:', error);
        alert('Authentication failed. Please try again.');
    }
}

async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth/check');
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            const currentUserEl = document.getElementById('currentUser');
            if (currentUserEl) currentUserEl.textContent = currentUser.username;
            showMainApp();
            loadData();
        } else {
            showAuthSection();
        }
    } catch (error) {
        showAuthSection();
    }
}

async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        currentUser = null;
        cargoData = [];
        showAuthSection();
    } catch (error) {
        console.error('Logout error:', error);
    }
}

function showAuthSection() {
    const authSection = document.getElementById('authSection');
    const mainApp = document.getElementById('mainApp');
    if (authSection) authSection.style.display = 'block';
    if (mainApp) mainApp.style.display = 'none';
}

function showMainApp() {
    const authSection = document.getElementById('authSection');
    const mainApp = document.getElementById('mainApp');
    if (authSection) authSection.style.display = 'none';
    if (mainApp) mainApp.style.display = 'block';
    initializeApp();
}

// Initialize the main application
function initializeApp() {
    displayCargo();
    updateVesselStatusDashboard();
    updateVesselSelection();
    populateVesselSearchDropdown();
    
    // Button event listeners with null checks
    const elements = {
        addNewVesselBtn: document.getElementById('addNewVesselBtn'),
        addNewVesselBtn2: document.getElementById('addNewVesselBtn2'),
        exportBtn: document.getElementById('exportBtn'),
        searchVesselBtn: document.getElementById('searchVesselBtn'),
        showSelectedVesselBtn: document.getElementById('showSelectedVesselBtn'),
        clearSearchBtn: document.getElementById('clearSearchBtn'),
        exportSearchBtn: document.getElementById('exportSearchBtn'),
        clearVesselBtn: document.getElementById('clearVesselBtn'),
        cancelEditBtn: document.getElementById('cancelEditBtn'),
        finishVesselBtn: document.getElementById('finishVesselBtn'),
        clearAllDataBtn: document.getElementById('clearAllDataBtn'),
        cargoForm: document.getElementById('cargoForm'),
        vesselForm: document.getElementById('vesselForm')
    };
    
    if (elements.addNewVesselBtn) elements.addNewVesselBtn.addEventListener('click', showNewVesselForm);
    if (elements.addNewVesselBtn2) elements.addNewVesselBtn2.addEventListener('click', showNewVesselForm);
    if (elements.exportBtn) elements.exportBtn.addEventListener('click', exportToExcel);
    if (elements.searchVesselBtn) elements.searchVesselBtn.addEventListener('click', toggleSearchSection);
    if (elements.showSelectedVesselBtn) elements.showSelectedVesselBtn.addEventListener('click', showSelectedVessel);
    if (elements.clearSearchBtn) elements.clearSearchBtn.addEventListener('click', clearSearch);
    if (elements.exportSearchBtn) elements.exportSearchBtn.addEventListener('click', exportSearchResults);
    if (elements.clearVesselBtn) elements.clearVesselBtn.addEventListener('click', cancelVesselForm);
    if (elements.cancelEditBtn) elements.cancelEditBtn.addEventListener('click', cancelEdit);
    if (elements.finishVesselBtn) elements.finishVesselBtn.addEventListener('click', finishVessel);
    if (elements.clearAllDataBtn) elements.clearAllDataBtn.addEventListener('click', clearAllData);
    if (elements.cargoForm) elements.cargoForm.addEventListener('submit', handleCargoSubmit);
    if (elements.vesselForm) elements.vesselForm.addEventListener('submit', handleVesselSubmit);
}

// Data loading functions
async function loadData() {
    try {
        const response = await fetch('/api/cargo');
        if (response.ok) {
            cargoData = await response.json();
            displayCargo();
            updateVesselStatusDashboard();
            updateVesselSelection();
            populateVesselSearchDropdown();
        }
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Search Vessel Functions
function toggleSearchSection() {
    const searchSection = document.getElementById('searchSection');
    if (!searchSection) return;
    
    const isVisible = searchSection.style.display !== 'none';
    
    if (isVisible) {
        searchSection.style.display = 'none';
        clearSearch();
    } else {
        searchSection.style.display = 'block';
        populateVesselSearchDropdown();
        // Hide other sections when searching
        const sections = {
            vesselSelectionSection: document.getElementById('vesselSelectionSection'),
            vesselSection: document.getElementById('vesselSection'),
            cargoSection: document.getElementById('cargoSection')
        };
        
        if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'none';
        if (sections.vesselSection) sections.vesselSection.style.display = 'none';
        if (sections.cargoSection) sections.cargoSection.style.display = 'none';
    }
}

function populateVesselSearchDropdown() {
    const searchSelect = document.getElementById('vesselSearchSelect');
    if (!searchSelect) return;
    
    const vessels = getUniqueVessels();
    
    // Clear existing options
    searchSelect.innerHTML = '<option value="">-- Select a Vessel --</option>';
    
    // Add vessel options
    vessels.forEach(vessel => {
        const option = document.createElement('option');
        option.value = JSON.stringify({
            vesselName: vessel.vesselName,
            eta: vessel.eta,
            agent: vessel.agent
        });
        option.textContent = `${vessel.vesselName} (ETA: ${formatDate(vessel.eta)}) - ${vessel.agent || 'TBD'}`;
        searchSelect.appendChild(option);
    });
}

function showSelectedVessel() {
    const searchSelect = document.getElementById('vesselSearchSelect');
    if (!searchSelect) return;
    
    const selectedValue = searchSelect.value;
    
    if (!selectedValue) {
        alert('Please select a vessel to view.');
        return;
    }
    
    let selectedVessel;
    try {
        selectedVessel = JSON.parse(selectedValue);
    } catch (e) {
        alert('Error parsing vessel selection. Please try again.');
        return;
    }
    
    // Filter cargo data for this vessel
    const vesselCargo = cargoData.filter(entry => 
        entry.vesselName === selectedVessel.vesselName && 
        entry.eta === selectedVessel.eta && 
        entry.agent === selectedVessel.agent
    );
    
    if (vesselCargo.length === 0) {
        alert('No cargo entries found for this vessel.');
        return;
    }
    
    currentSearchResults = vesselCargo;
    isSearchActive = true;
    
    displaySearchResults(vesselCargo);
}

function displaySearchResults(vesselCargo) {
    const searchResults = document.getElementById('searchResults');
    const searchResultsContent = document.getElementById('searchResultsContent');
    
    if (searchResults) searchResults.style.display = 'block';
    if (searchResultsContent) searchResultsContent.innerHTML = generateVesselTable(vesselCargo);
}

function clearSearch() {
    const searchResults = document.getElementById('searchResults');
    const vesselSearchSelect = document.getElementById('vesselSearchSelect');
    
    if (searchResults) searchResults.style.display = 'none';
    if (vesselSearchSelect) vesselSearchSelect.value = '';
    isSearchActive = false;
    currentSearchResults = [];
    displayCargo();
}

// Vessel and Cargo Management Functions
function showNewVesselForm() {
    const sections = {
        vesselSelectionSection: document.getElementById('vesselSelectionSection'),
        vesselSection: document.getElementById('vesselSection'),
        cargoSection: document.getElementById('cargoSection'),
        searchSection: document.getElementById('searchSection'),
        vesselForm: document.getElementById('vesselForm')
    };
    
    if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'none';
    if (sections.vesselSection) sections.vesselSection.style.display = 'block';
    if (sections.cargoSection) sections.cargoSection.style.display = 'none';
    if (sections.searchSection) sections.searchSection.style.display = 'none';
    if (sections.vesselForm) sections.vesselForm.reset();
    
    currentVessel = null;
}

async function handleVesselSubmit(e) {
    e.preventDefault();
    
    const elements = {
        vesselName: document.getElementById('vesselName'),
        eta: document.getElementById('eta'),
        agent: document.getElementById('agent'),
        doc: document.getElementById('doc'),
        currentVesselDisplay: document.getElementById('currentVesselDisplay'),
        vesselSection: document.getElementById('vesselSection'),
        cargoSection: document.getElementById('cargoSection'),
        cargoForm: document.getElementById('cargoForm')
    };
    
    if (!elements.vesselName) return;
    
    const vesselName = elements.vesselName.value;
    const eta = elements.eta?.value || '';
    const agent = elements.agent?.value || '';
    const doc = elements.doc?.value || '';
    
    currentVessel = { vesselName, eta, agent, doc };
    
    if (elements.currentVesselDisplay) {
        elements.currentVesselDisplay.textContent = 
            `${vesselName} (ETA: ${formatDate(eta)}) - ${agent || 'TBD'}`;
    }
    
    if (elements.vesselSection) elements.vesselSection.style.display = 'none';
    if (elements.cargoSection) elements.cargoSection.style.display = 'block';
    if (elements.cargoForm) elements.cargoForm.reset();
    
    editingIndex = -1;
}

async function handleCargoSubmit(e) {
    e.preventDefault();
    
    const cargoEntry = {
        vesselName: currentVessel.vesselName,
        eta: currentVessel.eta,
        doc: currentVessel.doc,
        agent: currentVessel.agent,
        importerName: document.getElementById('importerName')?.value || '',
        blNo: document.getElementById('blNo')?.value || '',
        blDate: document.getElementById('blDate')?.value || '',
        pol: document.getElementById('pol')?.value || '',
        noPkgs: parseInt(document.getElementById('noPkgs')?.value || '0'),
        grossWeight: parseFloat(document.getElementById('grossWeight')?.value || '0'),
        cha: document.getElementById('cha')?.value || '',
        remarks: document.getElementById('remarks')?.value || ''
    };
    
    try {
        let response;
        if (editingIndex >= 0) {
            // Update existing entry
            cargoEntry.id = cargoData[editingIndex].id;
            response = await fetch(`/api/cargo/${cargoEntry.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(cargoEntry),
            });
        } else {
            // Create new entry
            response = await fetch('/api/cargo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(cargoEntry),
            });
        }
        
        if (response.ok) {
            const cargoForm = document.getElementById('cargoForm');
            if (cargoForm) cargoForm.reset();
            editingIndex = -1;
            loadData();
            alert(editingIndex >= 0 ? 'Cargo entry updated successfully!' : 'Cargo entry added successfully!');
        } else {
            const error = await response.json();
            alert('Error saving cargo entry: ' + error.message);
        }
    } catch (error) {
        console.error('Error saving cargo:', error);
        alert('Error saving cargo entry. Please try again.');
    }
}

async function editEntry(index) {
    const entry = cargoData[index];
    editingIndex = index;
    
    // Set current vessel
    currentVessel = {
        vesselName: entry.vesselName,
        eta: entry.eta,
        agent: entry.agent,
        doc: entry.doc
    };
    
    const currentVesselDisplay = document.getElementById('currentVesselDisplay');
    if (currentVesselDisplay) {
        currentVesselDisplay.textContent = 
            `${entry.vesselName} (ETA: ${formatDate(entry.eta)}) - ${entry.agent || 'TBD'}`;
    }
    
    // Fill form with entry data
    const elements = {
        importerName: document.getElementById('importerName'),
        blNo: document.getElementById('blNo'),
        blDate: document.getElementById('blDate'),
        pol: document.getElementById('pol'),
        noPkgs: document.getElementById('noPkgs'),
        grossWeight: document.getElementById('grossWeight'),
        cha: document.getElementById('cha'),
        remarks: document.getElementById('remarks')
    };
    
    if (elements.importerName) elements.importerName.value = entry.importerName || '';
    if (elements.blNo) elements.blNo.value = entry.blNo || '';
    if (elements.blDate) elements.blDate.value = entry.blDate || '';
    if (elements.pol) elements.pol.value = entry.pol || '';
    if (elements.noPkgs) elements.noPkgs.value = entry.noPkgs || '';
    if (elements.grossWeight) elements.grossWeight.value = entry.grossWeight || '';
    if (elements.cha) elements.cha.value = entry.cha || '';
    if (elements.remarks) elements.remarks.value = entry.remarks || '';
    
    // Show cargo section
    const sections = {
        vesselSection: document.getElementById('vesselSection'),
        cargoSection: document.getElementById('cargoSection'),
        vesselSelectionSection: document.getElementById('vesselSelectionSection'),
        searchSection: document.getElementById('searchSection')
    };
    
    if (sections.vesselSection) sections.vesselSection.style.display = 'none';
    if (sections.cargoSection) sections.cargoSection.style.display = 'block';
    if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'none';
    if (sections.searchSection) sections.searchSection.style.display = 'none';
}

async function deleteEntry(index) {
    if (confirm('Are you sure you want to delete this cargo entry?')) {
        try {
            const entry = cargoData[index];
            const response = await fetch(`/api/cargo/${entry.id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadData();
                alert('Cargo entry deleted successfully!');
            } else {
                alert('Error deleting cargo entry.');
            }
        } catch (error) {
            console.error('Error deleting cargo:', error);
            alert('Error deleting cargo entry. Please try again.');
        }
    }
}

function addCargoToVessel(vesselName, eta, agent, doc) {
    currentVessel = { vesselName, eta, agent, doc };
    
    const elements = {
        currentVesselDisplay: document.getElementById('currentVesselDisplay'),
        vesselSection: document.getElementById('vesselSection'),
        cargoSection: document.getElementById('cargoSection'),
        vesselSelectionSection: document.getElementById('vesselSelectionSection'),
        searchSection: document.getElementById('searchSection'),
        cargoForm: document.getElementById('cargoForm')
    };
    
    if (elements.currentVesselDisplay) {
        elements.currentVesselDisplay.textContent = 
            `${vesselName} (ETA: ${formatDate(eta)}) - ${agent || 'TBD'}`;
    }
    
    if (elements.vesselSection) elements.vesselSection.style.display = 'none';
    if (elements.cargoSection) elements.cargoSection.style.display = 'block';
    if (elements.vesselSelectionSection) elements.vesselSelectionSection.style.display = 'none';
    if (elements.searchSection) elements.searchSection.style.display = 'none';
    if (elements.cargoForm) elements.cargoForm.reset();
    
    editingIndex = -1;
}

// Helper Functions
function formatDate(dateString) {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
}

function getUniqueVessels() {
    const vesselsMap = new Map();
    
    cargoData.forEach(entry => {
        const key = `${entry.vesselName}-${entry.eta}-${entry.agent}`;
        if (!vesselsMap.has(key)) {
            vesselsMap.set(key, {
                vesselName: entry.vesselName,
                eta: entry.eta,
                agent: entry.agent,
                doc: entry.doc
            });
        }
    });
    
    return Array.from(vesselsMap.values());
}

// Display Functions
function displayCargo() {
    const cargoDisplay = document.getElementById('cargoDisplay');
    const noDataMessage = document.getElementById('noDataMessage');
    const vesselStatusDashboard = document.getElementById('vesselStatusDashboard');
    
    if (!cargoDisplay) return;
    
    if (cargoData.length === 0) {
        if (noDataMessage) noDataMessage.style.display = 'block';
        cargoDisplay.innerHTML = '<div id="noDataMessage" class="no-data">🚢 No cargo entries found. Add your first entry using the form above.</div>';
        return;
    }
    
    if (noDataMessage) noDataMessage.style.display = 'none';
    
    if (isSearchActive && currentSearchResults.length > 0) {
        cargoDisplay.innerHTML = generateVesselTable(currentSearchResults);
    } else {
        const vessels = getUniqueVessels();
        let html = '';
        
        vessels.forEach(vessel => {
            const vesselEntries = cargoData.filter(entry => 
                entry.vesselName === vessel.vesselName && 
                entry.eta === vessel.eta && 
                entry.agent === vessel.agent
            );
            
            if (vesselEntries.length > 0) {
                html += generateVesselTable(vesselEntries);
            }
        });
        
        cargoDisplay.innerHTML = html;
    }
    
    if (vesselStatusDashboard) vesselStatusDashboard.style.display = 'block';
}

function generateVesselTable(vesselEntries) {
    if (vesselEntries.length === 0) return '';
    
    const vesselInfo = vesselEntries[0];
    const totalPackages = vesselEntries.reduce((sum, entry) => sum + entry.noPkgs, 0);
    const totalWeight = vesselEntries.reduce((sum, entry) => sum + entry.grossWeight, 0);
    
    let html = `
        <div class="vessel-group">
            <table class="cargo-table">
                <tr class="vessel-header">
                    <td colspan="12" class="vessel-title">
                        🚢 ${vesselInfo.vesselName} | ETA: ${formatDate(vesselInfo.eta)} | 
                        DOC: ${formatDate(vesselInfo.doc)} | Agent: ${vesselInfo.agent || 'TBD'}
                        <div style="float: right;">
                            <button class="btn edit-btn" onclick="addCargoToVessel('${vesselInfo.vesselName}', '${vesselInfo.eta}', '${vesselInfo.agent}', '${vesselInfo.doc}')">Add Cargo</button>
                        </div>
                    </td>
                </tr>
                <tr>
                    <th>S.No</th>
                    <th>Importer Name</th>
                    <th>B/L No.</th>
                    <th>B/L Date</th>
                    <th>POL</th>
                    <th>No of Pkgs</th>
                    <th>Gross Weight</th>
                    <th>CHA</th>
                    <th>Remarks</th>
                    <th>Added By</th>
                    <th>Date Added</th>
                    <th>Actions</th>
                </tr>
    `;
    
    vesselEntries.forEach((entry, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${entry.importerName}</td>
                <td>${entry.blNo}</td>
                <td>${formatDate(entry.blDate)}</td>
                <td>${entry.pol}</td>
                <td>${entry.noPkgs}</td>
                <td>${entry.grossWeight}</td>
                <td>${entry.cha}</td>
                <td>${entry.remarks}</td>
                <td>${entry.addedBy || currentUser?.username || 'User'}</td>
                <td>${formatDate(entry.createdAt)}</td>
                <td>
                    <button class="btn edit-btn" onclick="editEntry(${cargoData.indexOf(entry)})">Edit</button>
                    <button class="btn delete-btn btn-danger" onclick="deleteEntry(${cargoData.indexOf(entry)})">Delete</button>
                </td>
            </tr>
        `;
    });
    
    html += `
                <tr class="total-row">
                    <td colspan="5"><strong>TOTAL</strong></td>
                    <td><strong>${totalPackages}</strong></td>
                    <td><strong>${totalWeight.toFixed(3)}</strong></td>
                    <td colspan="5"></td>
                </tr>
            </table>
        </div>
    `;
    
    return html;
}

function updateVesselStatusDashboard() {
    const vessels = getUniqueVessels();
    const today = new Date();
    
    let upcoming = 0, running = 0, completed = 0;
    
    vessels.forEach(vessel => {
        const etaDate = new Date(vessel.eta);
        const docDate = vessel.doc ? new Date(vessel.doc) : null;
        
        if (docDate && docDate <= today) {
            completed++;
        } else if (etaDate <= today) {
            running++;
        } else {
            upcoming++;
        }
    });
    
    const elements = {
        upcomingCount: document.getElementById('upcomingCount'),
        runningCount: document.getElementById('runningCount'),
        completedCount: document.getElementById('completedCount')
    };
    
    if (elements.upcomingCount) elements.upcomingCount.textContent = upcoming;
    if (elements.runningCount) elements.runningCount.textContent = running;
    if (elements.completedCount) elements.completedCount.textContent = completed;
}

function updateVesselSelection() {
    const existingVessels = document.getElementById('existingVessels');
    if (!existingVessels) return;
    
    const vessels = getUniqueVessels();
    
    if (vessels.length === 0) {
        existingVessels.innerHTML = '<p>No vessels found. Create your first vessel below.</p>';
        return;
    }
    
    let html = '<div style="margin-bottom: 10px;"><strong>Existing Vessels:</strong></div>';
    
    vessels.forEach(vessel => {
        html += `
            <button type="button" class="btn" style="margin: 5px; background: linear-gradient(135deg, #6c757d 0%, #495057 100%);" 
                    onclick="addCargoToVessel('${vessel.vesselName}', '${vessel.eta}', '${vessel.agent}', '${vessel.doc}')">
                🚢 ${vessel.vesselName} (ETA: ${formatDate(vessel.eta)})
            </button>
        `;
    });
    
    existingVessels.innerHTML = html;
}

// Additional Functions
function cancelVesselForm() {
    const sections = {
        vesselSection: document.getElementById('vesselSection'),
        vesselSelectionSection: document.getElementById('vesselSelectionSection'),
        vesselForm: document.getElementById('vesselForm')
    };
    
    if (sections.vesselSection) sections.vesselSection.style.display = 'none';
    if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'block';
    if (sections.vesselForm) sections.vesselForm.reset();
    currentVessel = null;
}

function cancelEdit() {
    const sections = {
        cargoSection: document.getElementById('cargoSection'),
        vesselSelectionSection: document.getElementById('vesselSelectionSection'),
        cargoForm: document.getElementById('cargoForm')
    };
    
    if (sections.cargoSection) sections.cargoSection.style.display = 'none';
    if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'block';
    if (sections.cargoForm) sections.cargoForm.reset();
    editingIndex = -1;
    currentVessel = null;
}

function finishVessel() {
    const sections = {
        cargoSection: document.getElementById('cargoSection'),
        vesselSelectionSection: document.getElementById('vesselSelectionSection')
    };
    
    if (sections.cargoSection) sections.cargoSection.style.display = 'none';
    if (sections.vesselSelectionSection) sections.vesselSelectionSection.style.display = 'block';
    currentVessel = null;
    displayCargo();
}

async function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        try {
            const response = await fetch('/api/cargo/clear', {
                method: 'DELETE'
            });
            
            if (response.ok) {
                cargoData = [];
                displayCargo();
                updateVesselStatusDashboard();
                updateVesselSelection();
                populateVesselSearchDropdown();
                alert('All data cleared successfully!');
            } else {
                alert('Error clearing data.');
            }
        } catch (error) {
            console.error('Error clearing data:', error);
            alert('Error clearing data. Please try again.');
        }
    }
}

// Export Functions
function exportToExcel() {
    if (cargoData.length === 0) {
        alert('No data to export.');
        return;
    }
    
    const wb = XLSX.utils.book_new();
    const wsData = [['Vessel Name', 'ETA', 'DOC', 'Agent', 'Importer Name', 'B/L No.', 'B/L Date', 'POL', 'No of Pkgs', 'Gross Weight', 'CHA', 'Remarks', 'Added By', 'Date Added']];
    
    cargoData.forEach(entry => {
        wsData.push([
            entry.vesselName,
            formatDate(entry.eta),
            formatDate(entry.doc),
            entry.agent,
            entry.importerName,
            entry.blNo,
            formatDate(entry.blDate),
            entry.pol,
            entry.noPkgs,
            entry.grossWeight,
            entry.cha,
            entry.remarks,
            entry.addedBy || currentUser?.username || 'User',
            formatDate(entry.createdAt)
        ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Vessel Cargo Data');
    XLSX.writeFile(wb, `vessel_cargo_data_${new Date().toISOString().split('T')[0]}.xlsx`);
}

function exportSearchResults() {
    if (currentSearchResults.length === 0) {
        alert('No search results to export.');
        return;
    }
    
    const wb = XLSX.utils.book_new();
    const wsData = [['Vessel Name', 'ETA', 'DOC', 'Agent', 'Importer Name', 'B/L No.', 'B/L Date', 'POL', 'No of Pkgs', 'Gross Weight', 'CHA', 'Remarks', 'Added By', 'Date Added']];
    
    currentSearchResults.forEach(entry => {
        wsData.push([
            entry.vesselName,
            formatDate(entry.eta),
            formatDate(entry.doc),
            entry.agent,
            entry.importerName,
            entry.blNo,
            formatDate(entry.blDate),
            entry.pol,
            entry.noPkgs,
            entry.grossWeight,
            entry.cha,
            entry.remarks,
            entry.addedBy || currentUser?.username || 'User',
            formatDate(entry.createdAt)
        ]);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, 'Search Results');
    XLSX.writeFile(wb, `search_results_${new Date().toISOString().split('T')[0]}.xlsx`);
}