// ============================================================
// Simulador de Baldosas — IA con Gemini API (server-side proxy)
// ============================================================

(function () {
  'use strict';

  // --- State ---
  const state = {
    originalImage: null,      // base64 data URL
    originalMime: 'image/jpeg',
    selectedTileId: null,
    model: 'gemini-2.5-flash-image',
    resultImage: null,        // data URL from server
    sliderPos: 0.5,
  };

  // --- DOM ---
  const $ = (s) => document.querySelector(s);
  const stepUpload    = $('#stepUpload');
  const stepCustomize = $('#stepCustomize');
  const stepLead      = $('#stepLead');
  const stepResult    = $('#stepResult');
  const uploadBox     = $('#uploadBox');
  const fileInput     = $('#fileInput');
  const uploadedPreview = $('#uploadedPreview');
  const tileGrid      = $('#tileGrid');
  const btnGenerate   = $('#btnGenerate');
  const btnChangePhoto= $('#btnChangePhoto');
  const btnDownload   = $('#btnDownload');
  const btnTryAnother = $('#btnTryAnother');
  const btnStartOver  = $('#btnStartOver');
  const loadingOverlay= $('#loadingOverlay');
  const loadingMessage= $('#loadingMessage');
  const errorToast    = $('#errorToast');
  const errorMessage  = $('#errorMessage');
  const compSlider    = $('#compSlider');
  const compOriginal  = $('#compOriginal');
  const compWrapper   = $('.comparison-wrapper');
  const customPrompt  = $('#customPrompt');
  const apiStatusBanner = $('#apiStatusBanner');
  const leadForm      = $('#leadForm');

  const allSteps = [stepUpload, stepCustomize, stepLead, stepResult];

  // ============================================================
  // Check API status on load
  // ============================================================
  async function checkAPIStatus() {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      if (!data.apiConfigured && apiStatusBanner) {
        apiStatusBanner.classList.remove('hidden');
      }
    } catch (e) {
      console.warn('Could not check API status');
    }
  }
  checkAPIStatus();

  // ============================================================
  // Step navigation
  // ============================================================
  function showStep(step) {
    allSteps.forEach(s => s.classList.remove('active'));
    step.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ============================================================
  // 1. File Upload
  // ============================================================
  uploadBox.addEventListener('click', () => fileInput.click());

  uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
  });
  uploadBox.addEventListener('dragleave', () => uploadBox.classList.remove('dragover'));
  uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) handleFile(fileInput.files[0]);
  });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) return;
    if (file.size > 10 * 1024 * 1024) {
      showError('La imagen es demasiado grande. Máximo 10MB.');
      return;
    }

    state.originalMime = file.type;

    const reader = new FileReader();
    reader.onload = (e) => {
      state.originalImage = e.target.result;
      uploadedPreview.src = state.originalImage;
      showStep(stepCustomize);
    };
    reader.readAsDataURL(file);
  }

  btnChangePhoto.addEventListener('click', () => {
    fileInput.value = '';
    fileInput.click();
  });

  // ============================================================
  // 2. Tile Catalog
  // ============================================================
  function buildCatalog() {
    tileGrid.innerHTML = '';
    TILE_CATALOG.forEach((tile) => {
      const card = document.createElement('div');
      card.className = 'tile-card';
      card.dataset.id = tile.id;

      const swatch = tile.generate(100);
      swatch.className = 'tile-swatch';
      card.appendChild(swatch);

      const label = document.createElement('div');
      label.className = 'tile-label';
      label.textContent = tile.name;
      card.appendChild(label);

      card.addEventListener('click', () => selectTile(tile.id));
      tileGrid.appendChild(card);
    });
  }

  function selectTile(id) {
    state.selectedTileId = id;
    document.querySelectorAll('.tile-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.id === id);
    });
    btnGenerate.disabled = false;
  }

  buildCatalog();

  // ============================================================
  // 3. Model selector
  // ============================================================
  document.querySelectorAll('.model-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.model-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.model = btn.dataset.model;
    });
  });

  // ============================================================
  // 4. Generate via server proxy → Gemini API
  // ============================================================
  btnGenerate.addEventListener('click', generatePreview);

  async function generatePreview() {
    if (!state.originalImage || !state.selectedTileId) return;

    const tile = TILE_CATALOG.find(t => t.id === state.selectedTileId);
    if (!tile) return;

    // Build prompt
    let prompt = `Replace ONLY the floor/ground tiles in this room photo with ${tile.prompt}. ` +
      `Keep the grout lines visible between tiles. ` +
      `Maintain the exact same perspective, lighting, shadows, walls, furniture, and all other elements. ` +
      `The new floor tiles should look photorealistic and naturally integrated with the room's lighting. ` +
      `Do NOT change anything else in the image except the floor.`;

    const extra = customPrompt.value.trim();
    if (extra) {
      prompt += ` Additional instructions: ${extra}`;
    }

    // Extract raw base64 (without data URL prefix)
    const base64Data = state.originalImage.split(',')[1];

    showLoading(true);
    btnGenerate.disabled = true;

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          imageBase64: base64Data,
          mimeType: state.originalMime,
          model: state.model,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Error al generar la imagen');
      }

      if (!data.image) {
        throw new Error('No se recibió una imagen del servidor');
      }

      state.resultImage = data.image;

      // Prepare result images (hidden until lead form)
      $('#resultOriginal').src = state.originalImage;
      $('#resultImage').src = state.resultImage;

      showLoading(false);
      // Go to lead capture instead of result
      showStep(stepLead);

    } catch (err) {
      console.error('Generation error:', err);
      showLoading(false);
      showError(err.message || 'Error al generar la imagen. Intenta de nuevo.');
    } finally {
      btnGenerate.disabled = !state.selectedTileId;
    }
  }

  // ============================================================
  // 5. Lead Capture Form
  // ============================================================
  leadForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name  = $('#leadName').value.trim();
    const email = $('#leadEmail').value.trim();
    const phone = $('#leadPhone').value.trim();

    if (!name || !email || !phone) {
      showError('Por favor completa todos los campos');
      return;
    }

    const tile = TILE_CATALOG.find(t => t.id === state.selectedTileId);

    // Save lead to server
    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          tile: tile ? tile.name : state.selectedTileId,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (err) {
      console.warn('Could not save lead:', err);
    }

    // Show result
    showStep(stepResult);
    initComparison();
  });

  // ============================================================
  // 6. Comparison Slider
  // ============================================================
  let dragging = false;

  function initComparison() {
    state.sliderPos = 0.5;
    updateSliderVisual();

    const resultImg = $('#resultImage');
    resultImg.onload = () => updateSliderVisual();
  }

  function updateSliderVisual() {
    const pct = state.sliderPos * 100;
    compOriginal.style.width = pct + '%';
    compSlider.style.left = pct + '%';
  }

  compWrapper?.addEventListener('mousedown', (e) => {
    dragging = true;
    moveSlider(e);
  });
  compWrapper?.addEventListener('touchstart', (e) => {
    dragging = true;
    moveSlider(e.touches[0]);
  }, { passive: true });

  window.addEventListener('mousemove', (e) => { if (dragging) moveSlider(e); });
  window.addEventListener('touchmove', (e) => { if (dragging) moveSlider(e.touches[0]); }, { passive: true });
  window.addEventListener('mouseup', () => dragging = false);
  window.addEventListener('touchend', () => dragging = false);

  function moveSlider(e) {
    const rect = compWrapper.getBoundingClientRect();
    let pos = (e.clientX - rect.left) / rect.width;
    pos = Math.max(0.02, Math.min(0.98, pos));
    state.sliderPos = pos;
    updateSliderVisual();
  }

  // ============================================================
  // 7. Actions
  // ============================================================
  btnDownload.addEventListener('click', () => {
    if (!state.resultImage) return;
    const a = document.createElement('a');
    a.download = `simulacion-${state.selectedTileId}.png`;
    a.href = state.resultImage;
    a.click();
  });

  btnTryAnother.addEventListener('click', () => {
    showStep(stepCustomize);
  });

  btnStartOver.addEventListener('click', () => {
    state.originalImage = null;
    state.resultImage = null;
    state.selectedTileId = null;
    fileInput.value = '';
    document.querySelectorAll('.tile-card').forEach(c => c.classList.remove('selected'));
    btnGenerate.disabled = true;
    leadForm.reset();
    showStep(stepUpload);
  });

  // ============================================================
  // 8. Loading & Errors
  // ============================================================
  const loadingMessages = [
    'La IA está analizando tu espacio...',
    'Identificando el área del piso...',
    'Aplicando la baldosa seleccionada...',
    'Ajustando perspectiva e iluminación...',
    'Casi listo, dando los toques finales...',
  ];

  let loadingInterval;

  function showLoading(show) {
    if (show) {
      loadingOverlay.classList.remove('hidden');
      let msgIdx = 0;
      loadingMessage.textContent = loadingMessages[0];
      loadingInterval = setInterval(() => {
        msgIdx = (msgIdx + 1) % loadingMessages.length;
        loadingMessage.textContent = loadingMessages[msgIdx];
      }, 3500);
    } else {
      loadingOverlay.classList.add('hidden');
      clearInterval(loadingInterval);
    }
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorToast.classList.remove('hidden');
    setTimeout(() => errorToast.classList.add('hidden'), 6000);
  }

})();
