// public/main.js
document.addEventListener('DOMContentLoaded', () => {
    // --- Existing element selections ---
    const imageUpload = document.getElementById('imageUpload');
    const uploadBox = document.getElementById('upload-box');
    const loading = document.getElementById('loading');
    const workspace = document.getElementById('workspace');
    const resultContainer = document.getElementById('result-container');
    const resultImage = document.getElementById('resultImage');
    const colorPicker = document.getElementById('colorPicker');
    const backgroundUpload = document.getElementById('backgroundUpload');
    const downloadBtn = document.getElementById('downloadBtn');
    
    // --- New element selection ---
    const backgroundFileName = document.getElementById('backgroundFileName');

    let processedImageBlob = null;

    // Handle initial image upload
    imageUpload.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        uploadBox.classList.add('hidden');
        loading.classList.remove('hidden');
        workspace.classList.add('hidden'); // Ensure workspace is hidden during re-upload

        const formData = new FormData();
        formData.append('image_file', file);

        try {
            const response = await fetch('/api/remove-bg', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Something went wrong');
            }

            processedImageBlob = await response.blob();
            const objectURL = URL.createObjectURL(processedImageBlob);
            resultImage.src = objectURL;
            
            workspace.classList.remove('hidden');

        } catch (error) {
            alert('Error: ' + error.message);
            uploadBox.classList.remove('hidden');
        } finally {
            loading.classList.add('hidden');
        }
    });

    // Handle background color change
    colorPicker.addEventListener('input', (event) => {
        resultContainer.style.backgroundImage = 'none';
        resultContainer.style.backgroundColor = event.target.value;
    });

    // Handle background image upload
    backgroundUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                resultContainer.style.backgroundColor = 'transparent'; // Reset color
                resultContainer.style.backgroundImage = `url('${e.target.result}')`;
            };
            reader.readAsDataURL(file);
            // *** NEW: Update the file name display ***
            backgroundFileName.textContent = file.name;
        }
    });

    // Handle image download
    downloadBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const finalImage = new Image();
        
        // Ensure cross-origin images (if any) don't taint the canvas
        finalImage.crossOrigin = "Anonymous";

        finalImage.onload = () => {
            canvas.width = finalImage.naturalWidth;
            canvas.height = finalImage.naturalHeight;

            // Draw background first
            const hasBackgroundImage = resultContainer.style.backgroundImage && resultContainer.style.backgroundImage !== 'none';

            if (hasBackgroundImage) {
                const bgImage = new Image();
                bgImage.crossOrigin = "Anonymous";
                // Extract URL from 'url("...")' or 'url(...)'
                bgImage.src = resultContainer.style.backgroundImage.slice(5, -2);
                bgImage.onload = () => {
                    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
                    ctx.drawImage(finalImage, 0, 0); // Draw foreground on top
                    downloadCanvas(canvas);
                }
                bgImage.onerror = () => {
                    alert('Error loading background image. Cannot download.');
                }
            } else {
                ctx.fillStyle = resultContainer.style.backgroundColor || 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(finalImage, 0, 0); // Draw foreground on top
                downloadCanvas(canvas);
            }
        };
        finalImage.src = resultImage.src;
    });

    function downloadCanvas(canvas) {
        const link = document.createElement('a');
        link.download = 'removed-bg-image.png';
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});