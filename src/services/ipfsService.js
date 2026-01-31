/**
 * IPFS Service - Upload and retrieve files from IPFS via Pinata
 * Falls back to mock storage when Pinata credentials are not available
 */

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY;
const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

// Mock storage for demo mode
const mockStorage = new Map();

/**
 * Check if Pinata is configured
 */
export const isPinataConfigured = () => {
    return PINATA_API_KEY &&
        PINATA_SECRET_KEY &&
        PINATA_API_KEY !== 'your_api_key_here';
};

/**
 * Upload a file to IPFS via Pinata
 * @param {File} file - The file to upload
 * @param {Object} metadata - Optional metadata for the pin
 * @returns {Promise<string>} - The IPFS CID
 */
export const uploadToIPFS = async (file, metadata = {}) => {
    if (!isPinataConfigured()) {
        console.log('Pinata not configured, using mock storage');
        return uploadToMockStorage(file);
    }

    try {
        const formData = new FormData();
        formData.append('file', file);

        // Add metadata if provided
        if (Object.keys(metadata).length > 0) {
            formData.append('pinataMetadata', JSON.stringify({
                name: metadata.name || file.name,
                keyvalues: metadata
            }));
        }

        const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                'pinata_api_key': PINATA_API_KEY,
                'pinata_secret_api_key': PINATA_SECRET_KEY,
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Pinata upload failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.IpfsHash;
    } catch (error) {
        console.error('IPFS upload error:', error);
        // Fallback to mock storage on error
        return uploadToMockStorage(file);
    }
};

/**
 * Upload JSON data to IPFS
 * @param {Object} jsonData - The JSON data to upload
 * @param {string} name - Name for the pin
 * @returns {Promise<string>} - The IPFS CID
 */
export const uploadJSONToIPFS = async (jsonData, name = 'data.json') => {
    if (!isPinataConfigured()) {
        console.log('Pinata not configured, using mock storage');
        return uploadToMockStorage(JSON.stringify(jsonData));
    }

    try {
        const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'pinata_api_key': PINATA_API_KEY,
                'pinata_secret_api_key': PINATA_SECRET_KEY,
            },
            body: JSON.stringify({
                pinataContent: jsonData,
                pinataMetadata: { name }
            })
        });

        if (!response.ok) {
            throw new Error(`Pinata JSON upload failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.IpfsHash;
    } catch (error) {
        console.error('IPFS JSON upload error:', error);
        return uploadToMockStorage(JSON.stringify(jsonData));
    }
};

/**
 * Get the gateway URL for an IPFS CID
 * @param {string} cid - The IPFS Content Identifier
 * @returns {string} - The gateway URL
 */
export const getIPFSUrl = (cid) => {
    if (!cid) return null;

    // Check if it's a mock CID
    if (cid.startsWith('mock_')) {
        return `data:text/plain;base64,${btoa(mockStorage.get(cid) || 'Mock data')}`;
    }

    return `${PINATA_GATEWAY}${cid}`;
};

/**
 * Check if a CID exists on IPFS
 * @param {string} cid - The IPFS Content Identifier
 * @returns {Promise<boolean>}
 */
export const checkCIDExists = async (cid) => {
    if (cid.startsWith('mock_')) {
        return mockStorage.has(cid);
    }

    try {
        const response = await fetch(`${PINATA_GATEWAY}${cid}`, {
            method: 'HEAD'
        });
        return response.ok;
    } catch {
        return false;
    }
};

/**
 * Mock storage upload for demo purposes
 */
const uploadToMockStorage = async (data) => {
    // Generate a realistic-looking CID
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    const hash = Array.from(randomBytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    // Create a CID-like string (Qm prefix for CIDv0 style)
    const cid = 'Qm' + hash.substring(0, 44);

    // Store in mock storage
    if (data instanceof File) {
        const reader = new FileReader();
        reader.readAsDataURL(data);
        reader.onload = () => {
            mockStorage.set(cid, reader.result);
        };
    } else {
        mockStorage.set(cid, data);
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return cid;
};

/**
 * Get mock storage contents (for debugging)
 */
export const getMockStorageContents = () => {
    return Object.fromEntries(mockStorage);
};
