/**
 * Netsukeru - Japanese Network Calculator
 * Main JavaScript file for subnetting calculations
 * Author: Alpha's Command
 * Version: 1.0
 */

// ==================== GLOBAL VARIABLES ====================
let currentMode = 'host'; // 'host' or 'subnet'
let darkMode = false;

// ==================== DOM ELEMENTS ====================
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const darkModeToggle = document.getElementById('darkModeToggle');
    const modeHostBtn = document.getElementById('modeHostBtn');
    const modeSubnetBtn = document.getElementById('modeSubnetBtn');
    const hostMode = document.getElementById('hostMode');
    const subnetMode = document.getElementById('subnetMode');
    const detectIPBtn = document.getElementById('detectIPBtn');
    const ipInput = document.getElementById('ipInput');
    const calculateHostBtn = document.getElementById('calculateHostBtn');
    const calculateSubnetBtn = document.getElementById('calculateSubnetBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Tool buttons
    const cidrToMaskBtn = document.getElementById('cidrToMaskBtn');
    const maskToCidrBtn = document.getElementById('maskToCidrBtn');
    const ipToBinaryBtn = document.getElementById('ipToBinaryBtn');
    const binaryToIpBtn = document.getElementById('binaryToIpBtn');
    const wildcardBtn = document.getElementById('wildcardBtn');
    const privateBtn = document.getElementById('privateBtn');

    // ==================== EVENT LISTENERS ====================

    // Dark mode toggle
    darkModeToggle.addEventListener('click', toggleDarkMode);

    // Mode switching
    modeHostBtn.addEventListener('click', function() {
        setActiveMode('host');
    });

    modeSubnetBtn.addEventListener('click', function() {
        setActiveMode('subnet');
    });

    // IP Detection
    detectIPBtn.addEventListener('click', function() {
        const ip = ipInput.value.trim();
        if (validateIP(ip)) {
            detectIPClass(ip);
        } else {
            showError('IP tidak valid! Masukkan IP dengan format yang benar (contoh: 192.168.1.0)');
        }
    });

    // Host mode calculation
    calculateHostBtn.addEventListener('click', function() {
        const ip = document.getElementById('hostIP').value.trim();
        const hostCount = parseInt(document.getElementById('hostCount').value);

        if (!validateIP(ip)) {
            showError('IP tidak valid!');
            return;
        }

        if (isNaN(hostCount) || hostCount < 1) {
            showError('Jumlah host harus lebih dari 0!');
            return;
        }

        calculateHostMode(ip, hostCount);
    });

    // Subnet mode calculation
    calculateSubnetBtn.addEventListener('click', function() {
        const ip = document.getElementById('subnetIP').value.trim();
        const subnetCount = parseInt(document.getElementById('subnetCount').value);

        if (!validateIP(ip)) {
            showError('IP tidak valid!');
            return;
        }

        if (isNaN(subnetCount) || subnetCount < 1) {
            showError('Jumlah subnet harus lebih dari 0!');
            return;
        }

        calculateSubnetMode(ip, subnetCount);
    });

    // Tool buttons
    cidrToMaskBtn.addEventListener('click', cidrToMask);
    maskToCidrBtn.addEventListener('click', maskToCidr);
    ipToBinaryBtn.addEventListener('click', ipToBinary);
    binaryToIpBtn.addEventListener('click', binaryToIp);
    wildcardBtn.addEventListener('click', calculateWildcard);
    privateBtn.addEventListener('click', checkPrivatePublic);

    // Reset button
    resetBtn.addEventListener('click', resetAll);

    // Enter key for IP detection
    ipInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            detectIPBtn.click();
        }
    });
});

// ==================== UTILITY FUNCTIONS ====================

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
    darkMode = !darkMode;
    const icon = document.querySelector('#darkModeToggle i');
    
    if (darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        document.documentElement.removeAttribute('data-theme');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

/**
 * Set active calculation mode
 */
function setActiveMode(mode) {
    currentMode = mode;
    
    const modeHostBtn = document.getElementById('modeHostBtn');
    const modeSubnetBtn = document.getElementById('modeSubnetBtn');
    const hostMode = document.getElementById('hostMode');
    const subnetMode = document.getElementById('subnetMode');
    
    if (mode === 'host') {
        modeHostBtn.classList.add('active');
        modeSubnetBtn.classList.remove('active');
        hostMode.classList.add('active-mode');
        subnetMode.classList.remove('active-mode');
    } else {
        modeHostBtn.classList.remove('active');
        modeSubnetBtn.classList.add('active');
        hostMode.classList.remove('active-mode');
        subnetMode.classList.add('active-mode');
    }
}

/**
 * Validate IP address format
 */
function validateIP(ip) {
    const pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!pattern.test(ip)) return false;
    
    const parts = ip.split('.');
    for (let part of parts) {
        const num = parseInt(part);
        if (isNaN(num) || num < 0 || num > 255) return false;
    }
    
    return true;
}

/**
 * Convert IP string to array of numbers
 */
function ipToArray(ip) {
    return ip.split('.').map(Number);
}

/**
 * Convert array to IP string
 */
function arrayToIP(arr) {
    return arr.join('.');
}

/**
 * Show error message in result section
 */
function showError(message) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = `<div class="error-message">❌ ${message}</div>`;
}

/**
 * Show success result
 */
function showResult(html) {
    const resultContent = document.getElementById('resultContent');
    resultContent.innerHTML = html;
}

// ==================== IP DETECTION ====================

/**
 * Detect IP class and information
 */
function detectIPClass(ip) {
    const parts = ipToArray(ip);
    const firstOctet = parts[0];
    
    let ipClass = '';
    let defaultMask = '';
    let range = '';
    let type = '';
    let description = '';

    // Determine class
    if (firstOctet >= 1 && firstOctet <= 126) {
        ipClass = 'Class A';
        defaultMask = '255.0.0.0 (/8)';
        range = '1.0.0.0 - 126.255.255.255';
        description = 'Digunakan untuk jaringan besar dengan banyak host.';
    } else if (firstOctet >= 128 && firstOctet <= 191) {
        ipClass = 'Class B';
        defaultMask = '255.255.0.0 (/16)';
        range = '128.0.0.0 - 191.255.255.255';
        description = 'Digunakan untuk jaringan menengah.';
    } else if (firstOctet >= 192 && firstOctet <= 223) {
        ipClass = 'Class C';
        defaultMask = '255.255.255.0 (/24)';
        range = '192.0.0.0 - 223.255.255.255';
        description = 'Digunakan untuk jaringan kecil.';
    } else if (firstOctet >= 224 && firstOctet <= 239) {
        ipClass = 'Class D';
        defaultMask = 'Multicast';
        range = '224.0.0.0 - 239.255.255.255';
        description = 'Digunakan untuk multicast.';
    } else if (firstOctet >= 240 && firstOctet <= 255) {
        ipClass = 'Class E';
        defaultMask = 'Experimental';
        range = '240.0.0.0 - 255.255.255.255';
        description = 'Digunakan untuk eksperimental.';
    }

    // Check private/public
    type = isPrivateIP(ip) ? 'Private IP' : 'Public IP';

    // Display result
    const ipInfo = document.getElementById('ipInfo');
    ipInfo.innerHTML = `
        <h4>📊 Hasil Deteksi IP:</h4>
        <p><strong>IP Address:</strong> ${ip}</p>
        <p><strong>Kelas:</strong> ${ipClass}</p>
        <p><strong>Default Subnet Mask:</strong> ${defaultMask}</p>
        <p><strong>Range Kelas:</strong> ${range}</p>
        <p><strong>Tipe:</strong> ${type}</p>
        <p><strong>Penjelasan:</strong> ${description}</p>
    `;
}

/**
 * Check if IP is private
 */
function isPrivateIP(ip) {
    const parts = ipToArray(ip);
    
    // Private IP ranges
    if (parts[0] === 10) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 127) return true; // localhost
    
    return false;
}

// ==================== HOST MODE CALCULATION ====================

/**
 * Calculate subnetting based on host requirements
 */
function calculateHostMode(ip, requiredHosts) {
    const ipParts = ipToArray(ip);
    const firstOctet = ipParts[0];
    
    // Determine default class and prefix
    let defaultPrefix;
    if (firstOctet >= 1 && firstOctet <= 126) defaultPrefix = 8;
    else if (firstOctet >= 128 && firstOctet <= 191) defaultPrefix = 16;
    else if (firstOctet >= 192 && firstOctet <= 223) defaultPrefix = 24;
    else {
        showError('IP harus Class A, B, atau C untuk subnetting!');
        return;
    }

    // Find required host bits (n) where 2^n - 2 >= requiredHosts
    let hostBits = 0;
    let maxHosts = 0;
    
    for (let n = 1; n <= 14; n++) { // Max 14 bits for host
        const hosts = Math.pow(2, n) - 2;
        if (hosts >= requiredHosts) {
            hostBits = n;
            maxHosts = hosts;
            break;
        }
    }

    if (hostBits === 0) {
        showError('Jumlah host terlalu besar! Maksimal 16382 host per subnet.');
        return;
    }

    // Calculate new prefix
    const totalBits = 32;
    const subnetBits = totalBits - defaultPrefix - hostBits;
    const newPrefix = defaultPrefix + subnetBits;

    // Calculate subnet mask
    const subnetMask = calculateSubnetMask(newPrefix);
    
    // Calculate network address (assuming classful network)
    const networkAddress = calculateNetworkAddress(ipParts, defaultPrefix);
    
    // Calculate broadcast address
    const broadcastAddress = calculateBroadcastAddress(networkAddress, hostBits);
    
    // Calculate valid host range
    const firstHost = [...networkAddress];
    firstHost[3] += 1;
    const lastHost = [...broadcastAddress];
    lastHost[3] -= 1;

    // Binary representation
    const ipBinary = ipParts.map(octet => octet.toString(2).padStart(8, '0')).join('.');
    const maskBinary = subnetMask.split('.').map(octet => parseInt(octet).toString(2).padStart(8, '0')).join('.');

    // Prepare result HTML
    const resultHTML = `
        <div class="result-item">
            <span class="result-label">📌 IP Address:</span>
            <span class="result-value">${ip}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📌 Jumlah Host Dibutuhkan:</span>
            <span class="result-value">${requiredHosts}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🔢 Prefix Baru:</span>
            <span class="result-value">/${newPrefix}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🎭 Subnet Mask:</span>
            <span class="result-value">${subnetMask}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📊 Total Host Tersedia:</span>
            <span class="result-value">${maxHosts} host (2^${hostBits} - 2)</span>
        </div>
        <div class="result-item">
            <span class="result-label">🏠 Network Address:</span>
            <span class="result-value">${arrayToIP(networkAddress)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📢 Broadcast Address:</span>
            <span class="result-value">${arrayToIP(broadcastAddress)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">↔️ Range IP Valid:</span>
            <span class="result-value">${arrayToIP(firstHost)} - ${arrayToIP(lastHost)}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🔢 Binary IP:</span>
            <span class="result-value">${ipBinary}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🔢 Binary Mask:</span>
            <span class="result-value">${maskBinary}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📝 Step-by-step:</span>
            <div class="step-explanation">
                <p>1. Rumus host: 2^n - 2 >= ${requiredHosts}</p>
                <p>2. 2^${hostBits} - 2 = ${maxHosts} >= ${requiredHosts}</p>
                <p>3. Bit host yang diperlukan: ${hostBits}</p>
                <p>4. Bit subnet: ${subnetBits} bit (dipinjam dari host)</p>
                <p>5. Prefix baru: /${defaultPrefix} + ${subnetBits} = /${newPrefix}</p>
                <p>6. Subnet mask: /${newPrefix} = ${subnetMask}</p>
            </div>
        </div>
    `;

    showResult(resultHTML);
}

// ==================== SUBNET MODE CALCULATION ====================

/**
 * Calculate subnetting based on subnet requirements
 */
function calculateSubnetMode(ip, requiredSubnets) {
    const ipParts = ipToArray(ip);
    const firstOctet = ipParts[0];
    
    // Determine default class and prefix
    let defaultPrefix;
    if (firstOctet >= 1 && firstOctet <= 126) defaultPrefix = 8;
    else if (firstOctet >= 128 && firstOctet <= 191) defaultPrefix = 16;
    else if (firstOctet >= 192 && firstOctet <= 223) defaultPrefix = 24;
    else {
        showError('IP harus Class A, B, atau C untuk subnetting!');
        return;
    }

    // Find required subnet bits (m) where 2^m >= requiredSubnets
    let subnetBits = 0;
    let maxSubnets = 0;
    
    for (let m = 1; m <= 14; m++) {
        const subnets = Math.pow(2, m);
        if (subnets >= requiredSubnets) {
            subnetBits = m;
            maxSubnets = subnets;
            break;
        }
    }

    if (subnetBits === 0) {
        showError('Jumlah subnet terlalu besar!');
        return;
    }

    // Calculate new prefix
    const newPrefix = defaultPrefix + subnetBits;
    
    // Calculate remaining host bits
    const hostBits = 32 - newPrefix;
    const hostsPerSubnet = Math.pow(2, hostBits) - 2;

    // Calculate subnet mask
    const subnetMask = calculateSubnetMask(newPrefix);
    
    // Calculate subnet increment
    const increment = Math.pow(2, 8 - (newPrefix % 8));
    
    // Generate all subnets
    const subnets = generateSubnets(ipParts, newPrefix, maxSubnets, increment);

    // Build subnet table
    let tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Subnet ke-</th>
                        <th>Network Address</th>
                        <th>Range IP</th>
                        <th>Broadcast</th>
                    </tr>
                </thead>
                <tbody>
    `;

    subnets.forEach((subnet, index) => {
        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${subnet.network}</td>
                <td>${subnet.firstHost} - ${subnet.lastHost}</td>
                <td>${subnet.broadcast}</td>
            </tr>
        `;
    });

    tableHTML += `
                </tbody>
            </table>
        </div>
    `;

    // Prepare result HTML
    const resultHTML = `
        <div class="result-item">
            <span class="result-label">📌 IP Address:</span>
            <span class="result-value">${ip}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📌 Jumlah Subnet Dibutuhkan:</span>
            <span class="result-value">${requiredSubnets}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🔢 Prefix Baru:</span>
            <span class="result-value">/${newPrefix}</span>
        </div>
        <div class="result-item">
            <span class="result-label">🎭 Subnet Mask:</span>
            <span class="result-value">${subnetMask}</span>
        </div>
        <div class="result-item">
            <span class="result-label">📊 Total Subnet Tersedia:</span>
            <span class="result-value">${maxSubnets} subnet (2^${subnetBits})</span>
        </div>
        <div class="result-item">
            <span class="result-label">👥 Host per Subnet:</span>
            <span class="result-value">${hostsPerSubnet} host (2^${hostBits} - 2)</span>
        </div>
        <div class="result-item">
            <span class="result-label">📝 Step-by-step:</span>
            <div class="step-explanation">
                <p>1. Rumus subnet: 2^m >= ${requiredSubnets}</p>
                <p>2. 2^${subnetBits} = ${maxSubnets} >= ${requiredSubnets}</p>
                <p>3. Bit subnet yang diperlukan: ${subnetBits}</p>
                <p>4. Prefix baru: /${defaultPrefix} + ${subnetBits} = /${newPrefix}</p>
                <p>5. Host per subnet: 2^${hostBits} - 2 = ${hostsPerSubnet}</p>
                <p>6. Increment subnet: ${increment}</p>
            </div>
        </div>
        <div class="result-item">
            <span class="result-label">📋 Tabel Subnet:</span>
            ${tableHTML}
        </div>
    `;

    showResult(resultHTML);
}

// ==================== CALCULATION HELPERS ====================

/**
 * Calculate subnet mask from prefix
 */
function calculateSubnetMask(prefix) {
    const mask = [];
    let bits = prefix;
    
    for (let i = 0; i < 4; i++) {
        if (bits >= 8) {
            mask.push(255);
            bits -= 8;
        } else if (bits > 0) {
            mask.push(256 - Math.pow(2, 8 - bits));
            bits = 0;
        } else {
            mask.push(0);
        }
    }
    
    return mask.join('.');
}

/**
 * Calculate network address
 */
function calculateNetworkAddress(ipParts, prefix) {
    const network = [...ipParts];
    const fullOctets = Math.floor(prefix / 8);
    const remainingBits = prefix % 8;
    
    // Zero out host bits
    for (let i = fullOctets + 1; i < 4; i++) {
        network[i] = 0;
    }
    
    // Handle partial octet
    if (remainingBits > 0 && fullOctets < 4) {
        const mask = 256 - Math.pow(2, 8 - remainingBits);
        network[fullOctets] = network[fullOctets] & mask;
    }
    
    return network;
}

/**
 * Calculate broadcast address
 */
function calculateBroadcastAddress(network, hostBits) {
    const broadcast = [...network];
    const hostOctets = Math.ceil(hostBits / 8);
    
    for (let i = 4 - hostOctets; i < 4; i++) {
        if (i >= 0) {
            broadcast[i] = 255;
        }
    }
    
    return broadcast;
}

/**
 * Generate all subnets
 */
function generateSubnets(ipParts, prefix, count, increment) {
    const subnets = [];
    const networkBase = calculateNetworkAddress(ipParts, prefix);
    
    for (let i = 0; i < count; i++) {
        const network = [...networkBase];
        const offset = i * increment;
        
        // Add offset to appropriate octet
        if (prefix <= 8) {
            network[0] += offset;
        } else if (prefix <= 16) {
            network[1] += offset;
        } else if (prefix <= 24) {
            network[2] += offset;
        } else {
            network[3] += offset;
        }
        
        // Calculate broadcast
        const broadcast = [...network];
        const hostBits = 32 - prefix;
        const hostOctets = Math.ceil(hostBits / 8);
        
        for (let j = 4 - hostOctets; j < 4; j++) {
            if (j >= 0) {
                broadcast[j] = 255;
            }
        }
        
        // Calculate first and last host
        const firstHost = [...network];
        const lastHost = [...broadcast];
        
        if (hostBits >= 8) {
            firstHost[3] = 1;
            lastHost[3] = broadcast[3] - 1;
        } else {
            firstHost[3] = network[3] + 1;
            lastHost[3] = broadcast[3] - 1;
        }
        
        subnets.push({
            network: arrayToIP(network),
            firstHost: arrayToIP(firstHost),
            lastHost: arrayToIP(lastHost),
            broadcast: arrayToIP(broadcast)
        });
    }
    
    return subnets;
}

// ==================== TOOL FUNCTIONS ====================

/**
 * CIDR to Subnet Mask converter
 */
function cidrToMask() {
    const cidr = document.getElementById('cidrInput').value.trim();
    const resultDiv = document.getElementById('cidrResult');
    
    if (!cidr.startsWith('/')) {
        resultDiv.textContent = 'Format harus /n (contoh: /24)';
        return;
    }
    
    const prefix = parseInt(cidr.substring(1));
    if (isNaN(prefix) || prefix < 1 || prefix > 32) {
        resultDiv.textContent = 'Prefix harus antara 1-32';
        return;
    }
    
    const mask = calculateSubnetMask(prefix);
    resultDiv.textContent = `Subnet Mask: ${mask}`;
}

/**
 * Subnet Mask to CIDR converter
 */
function maskToCidr() {
    const mask = document.getElementById('maskInput').value.trim();
    const resultDiv = document.getElementById('maskResult');
    
    if (!validateIP(mask)) {
        resultDiv.textContent = 'Format mask tidak valid!';
        return;
    }
    
    const parts = mask.split('.').map(Number);
    let prefix = 0;
    
    for (let part of parts) {
        if (part === 255) prefix += 8;
        else if (part === 254) prefix += 7;
        else if (part === 252) prefix += 6;
        else if (part === 248) prefix += 5;
        else if (part === 240) prefix += 4;
        else if (part === 224) prefix += 3;
        else if (part === 192) prefix += 2;
        else if (part === 128) prefix += 1;
        else if (part === 0) continue;
        else {
            resultDiv.textContent = 'Subnet mask tidak valid!';
            return;
        }
    }
    
    resultDiv.textContent = `CIDR: /${prefix}`;
}

/**
 * IP to Binary converter
 */
function ipToBinary() {
    const ip = document.getElementById('ipBinaryInput').value.trim();
    const resultDiv = document.getElementById('ipBinaryResult');
    
    if (!validateIP(ip)) {
        resultDiv.textContent = 'IP tidak valid!';
        return;
    }
    
    const binary = ip.split('.').map(octet => {
        return parseInt(octet).toString(2).padStart(8, '0');
    }).join('.');
    
    resultDiv.textContent = `Binary: ${binary}`;
}

/**
 * Binary to IP converter
 */
function binaryToIp() {
    const binary = document.getElementById('binaryInput').value.trim();
    const resultDiv = document.getElementById('binaryResult');
    
    const pattern = /^[01]{8}\.[01]{8}\.[01]{8}\.[01]{8}$/;
    if (!pattern.test(binary)) {
        resultDiv.textContent = 'Format binary tidak valid! (harus 8 bit per oktet)';
        return;
    }
    
    const ip = binary.split('.').map(bin => {
        return parseInt(bin, 2);
    }).join('.');
    
    resultDiv.textContent = `IP: ${ip}`;
}

/**
 * Calculate wildcard mask
 */
function calculateWildcard() {
    const mask = document.getElementById('wildcardInput').value.trim();
    const resultDiv = document.getElementById('wildcardResult');
    
    if (!validateIP(mask)) {
        resultDiv.textContent = 'Subnet mask tidak valid!';
        return;
    }
    
    const wildcard = mask.split('.').map(octet => {
        return 255 - parseInt(octet);
    }).join('.');
    
    resultDiv.textContent = `Wildcard Mask: ${wildcard}`;
}

/**
 * Check if IP is private or public
 */
function checkPrivatePublic() {
    const ip = document.getElementById('privateInput').value.trim();
    const resultDiv = document.getElementById('privateResult');
    
    if (!validateIP(ip)) {
        resultDiv.textContent = 'IP tidak valid!';
        return;
    }
    
    const type = isPrivateIP(ip) ? 'Private IP' : 'Public IP';
    resultDiv.textContent = `Tipe: ${type}`;
}

/**
 * Reset all inputs and results
 */
function resetAll() {
    // Clear all inputs
    document.getElementById('ipInput').value = '';
    document.getElementById('hostIP').value = '';
    document.getElementById('hostCount').value = '';
    document.getElementById('subnetIP').value = '';
    document.getElementById('subnetCount').value = '';
    document.getElementById('cidrInput').value = '';
    document.getElementById('maskInput').value = '';
    document.getElementById('ipBinaryInput').value = '';
    document.getElementById('binaryInput').value = '';
    document.getElementById('wildcardInput').value = '';
    document.getElementById('privateInput').value = '';
    
    // Clear all results
    document.getElementById('ipInfo').innerHTML = '';
    document.getElementById('resultContent').innerHTML = '';
    document.getElementById('cidrResult').innerHTML = '';
    document.getElementById('maskResult').innerHTML = '';
    document.getElementById('ipBinaryResult').innerHTML = '';
    document.getElementById('binaryResult').innerHTML = '';
    document.getElementById('wildcardResult').innerHTML = '';
    document.getElementById('privateResult').innerHTML = '';
    
    // Reset to host mode
    setActiveMode('host');
}
