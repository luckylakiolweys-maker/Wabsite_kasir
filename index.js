/**
 * LUXCODE ULTRA Scanner Engine
 * ZXing MultiFormat Camera Reader Wrapper
 */
class BarcodeScannerEngine {
    constructor() {
        this.codeReader = null;
        this.selectedDeviceId = null;
        this.isScanning = false;
    }

    async initScanner() {
        if (!this.codeReader) {
            this.codeReader = new ZXing.BrowserMultiFormatReader();
        }

        try {
            const videoInputDevices = await this.codeReader.listVideoInputDevices();
            if (videoInputDevices.length > 0) {
                // Default to environment (back) camera if available
                const backCamera = videoInputDevices.find(dev => dev.label.toLowerCase().includes('back') || dev.label.toLowerCase().includes('rear'));
                this.selectedDeviceId = backCamera ? backCamera.deviceId : videoInputDevices[0].deviceId;
                
                this.startDecoding();
            } else {
                app.showToast('Tidak ada kamera terdeteksi di perangkat ini', 'error');
            }
        } catch (err) {
            console.error('Scanner error:', err);
            app.showToast('Izin akses kamera ditolak', 'error');
        }
    }

    startDecoding() {
        const videoElement = document.getElementById('scanner-video-preview');
        this.isScanning = true;

        this.codeReader.decodeFromVideoDevice(
            this.selectedDeviceId,
            videoElement,
            (result, err) => {
                if (result) {
                    this.playBeepSound();
                    const barcode = result.getText();
                    app.handleScannedBarcode(barcode);
                    this.toggleModal(); // Close scanner modal after success scan
                }
            }
        );
    }

    stopScanner() {
        if (this.codeReader && this.isScanning) {
            this.codeReader.reset();
            this.isScanning = false;
        }
    }

    toggleModal() {
        const modal = document.getElementById('modal-scanner');
        if (modal.classList.contains('hidden')) {
            modal.classList.remove('hidden');
            this.initScanner();
        } else {
            modal.classList.add('hidden');
            this.stopScanner();
        }
    }

    playBeepSound() {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime); // 880Hz tone
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.15);

            if (navigator.vibrate) {
                navigator.vibrate(120);
            }
        } catch (e) {
            console.warn('Audio feedback failed', e);
        }
    }
}

const scanner = new BarcodeScannerEngine();