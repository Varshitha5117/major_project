document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadPrompt = document.getElementById('uploadPrompt');
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    const removeBtn = document.getElementById('removeBtn');
    const verifyBtn = document.getElementById('verifyBtn');
    const resultArea = document.getElementById('resultArea');
    const loaderContainer = document.getElementById('loaderContainer');
    const resultBadge = document.getElementById('resultBadge');
    const resultIcon = document.getElementById('resultIcon');
    const resultText = document.getElementById('resultText');

    let currentFile = null;

    // Trigger file input when clicking upload area
    uploadArea.addEventListener('click', (e) => {
        if (e.target !== removeBtn) {
            fileInput.click();
        }
    });

    // Handle drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // Handle file selection
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // Remove selected file
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetUpload();
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        currentFile = file;
        const reader = new FileReader();
        
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            uploadPrompt.style.display = 'none';
            imagePreview.style.display = 'block';
            verifyBtn.disabled = false;
            
            // Hide previous results
            resultArea.style.display = 'none';
        };
        
        reader.readAsDataURL(file);
    }

    function resetUpload() {
        currentFile = null;
        fileInput.value = '';
        previewImg.src = '';
        uploadPrompt.style.display = 'flex';
        imagePreview.style.display = 'none';
        verifyBtn.disabled = true;
        resultArea.style.display = 'none';
        imagePreview.classList.remove('scanning');
    }

    // Handle verification
    verifyBtn.addEventListener('click', async () => {
        if (!currentFile) return;

        // UI updates for loading state
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Analyzing...';
        resultArea.style.display = 'flex';
        loaderContainer.style.display = 'flex';
        resultBadge.style.display = 'none';
        resultBadge.className = 'result-badge'; // Reset classes
        
        // Add scanning effect to image
        imagePreview.classList.add('scanning');

        const formData = new FormData();
        formData.append('image', currentFile);

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Server error');
            }

            const data = await response.json();
            
            // Artificial delay to show off the cool animation 
            setTimeout(() => {
                // Show result
                loaderContainer.style.display = 'none';
                resultBadge.style.display = 'block';
                imagePreview.classList.remove('scanning');
                
                if (data.prediction === 1) {
                    // Tampered
                    resultBadge.classList.add('result-tampered');
                    resultIcon.innerHTML = '&#10008;'; // X mark
                    resultText.textContent = 'Tampered';
                } else {
                    // Authentic
                    resultBadge.classList.add('result-authentic');
                    resultIcon.innerHTML = '&#10004;'; // Check mark
                    resultText.textContent = 'Authentic';
                }
                
                verifyBtn.textContent = 'Verify Image';
                verifyBtn.disabled = false;
            }, 1000);

        } catch (error) {
            alert(`Error: ${error.message}`);
            resultArea.style.display = 'none';
            imagePreview.classList.remove('scanning');
            verifyBtn.textContent = 'Verify Image';
            verifyBtn.disabled = false;
        }
    });
});
