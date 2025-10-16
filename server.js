// server.js

// 1. Import Dependencies
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const path = require('path');

// 2. Setup Express App
const app = express();
const PORT = 3000;

// 3. Configure Multer for in-memory file storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// 4. Serve the frontend static files
app.use(express.static('public'));

// 5. Define the API endpoint for background removal
app.post('/api/remove-bg', upload.single('image_file'), async (req, res) => {
    // Check if a file was uploaded
    if (!req.file) {
        return res.status(400).json({ error: 'No image file uploaded.' });
    }

    const apiKey = process.env.REMOVE_BG_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'API key is not configured.' });
    }

    // Create form data to send to the remove.bg API
    const formData = new FormData();
    formData.append('image_file', req.file.buffer, req.file.originalname);
    formData.append('size', 'auto'); // 'auto' is the default and recommended setting

    try {
        // 6. Make the API call to remove.bg
        const response = await axios.post('https://api.remove.bg/v1.0/removebg', formData, {
            headers: {
                ...formData.getHeaders(),
                'X-Api-Key': apiKey,
            },
            responseType: 'arraybuffer', // Important to handle binary image data
        });

        // 7. Send the processed image back to the frontend
        res.setHeader('Content-Type', 'image/png');
        res.send(response.data);

    } catch (error) {
        console.error('Error calling remove.bg API:', error.response ? error.response.data.toString() : error.message);
        res.status(500).json({ error: 'Failed to process the image.' });
    }
});

// 8. Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});