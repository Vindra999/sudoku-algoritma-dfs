/**
 * Logika Antarmuka Pengguna (UI) dan Player API
 */

document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('sudoku-board');
    const btnSolve = document.getElementById('btn-solve');
    const btnPause = document.getElementById('btn-pause');
    const btnStop = document.getElementById('btn-stop');
    const btnClear = document.getElementById('btn-clear');
    const btnGenerate = document.getElementById('btn-generate');
    const speedSlider = document.getElementById('speed');
    const difficultySelect = document.getElementById('difficulty');
    
    let cells = [];
    let activeCellIndex = null;
    let originalData = [];
    
    // Player State
    let animationHistory = [];
    let currentStep = 0;
    let isPlaying = false;
    let isPaused = false;
    let delayMs = 20;

    // Inisialisasi Papan Sudoku UI
    function initBoard() {
        boardElement.innerHTML = '';
        cells = [];
        originalData = Array(81).fill(0);
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            
            // Klik untuk mengaktifkan sel
            cell.addEventListener('click', () => {
                if (isPlaying) return; // Kunci saat solving
                setActiveCell(i);
            });
            
            boardElement.appendChild(cell);
            cells.push(cell);
        }

        // Setup Keyboard support
        document.addEventListener('keydown', handleKeyPress);
        
        // Setup Numpad
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (isPlaying) return;
                
                if (btn.id === 'btn-delete') {
                    setCellValue(activeCellIndex, 0);
                } else {
                    setCellValue(activeCellIndex, parseInt(btn.dataset.val));
                }
            });
        });
        
        // Setup Speed Initial
        updateSpeed(speedSlider.value);

        // Generate awal dari API
        generatePuzzle();
    }

    function setActiveCell(index) {
        if (index === null || index < 0 || index >= 81) return;
        
        // Hapus status aktif dari semua sel
        cells.forEach(c => c.classList.remove('active'));
        
        // Cek jika sel tetap (tidak bisa diedit)
        if (cells[index].classList.contains('fixed')) return;
        
        activeCellIndex = index;
        cells[index].classList.add('active');
    }

    function setCellValue(index, value) {
        if (index === null) return;
        const cell = cells[index];
        if (cell.classList.contains('fixed')) return;

        cell.classList.remove('error', 'trying', 'solved');
        
        if (value === 0) {
            cell.textContent = '';
            originalData[index] = 0;
            validateBoard();
            return;
        }

        cell.textContent = value;
        originalData[index] = value;
        
        // Real-time validation
        validateBoard();
    }

    function handleKeyPress(e) {
        if (isPlaying) return;
        
        if (activeCellIndex !== null) {
            if (e.key >= '1' && e.key <= '9') {
                setCellValue(activeCellIndex, parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete') {
                setCellValue(activeCellIndex, 0);
            } else if (e.key === 'ArrowUp') {
                setActiveCell(activeCellIndex - 9);
            } else if (e.key === 'ArrowDown') {
                setActiveCell(activeCellIndex + 9);
            } else if (e.key === 'ArrowLeft') {
                setActiveCell(activeCellIndex - 1);
            } else if (e.key === 'ArrowRight') {
                setActiveCell(activeCellIndex + 1);
            }
        }
    }

    // Validasi Frontend Lokal (Sederhana) agar cepat
    function validateBoard() {
        let isValid = true;
        
        // Reset semua error
        cells.forEach(c => {
            if (!c.classList.contains('fixed')) {
                c.classList.remove('error');
            }
        });

        // Helper func untuk validasi
        const isValidAt = (board, row, col, num) => {
            for(let x=0; x<9; x++) if(x !== col && board[row*9 + x] === num) return false;
            for(let x=0; x<9; x++) if(x !== row && board[x*9 + col] === num) return false;
            let rStart = row - row%3, cStart = col - col%3;
            for(let i=0; i<3; i++) {
                for(let j=0; j<3; j++) {
                    let cR = rStart + i, cC = cStart + j;
                    if((cR !== row || cC !== col) && board[cR*9 + cC] === num) return false;
                }
            }
            return true;
        };
        
        for (let i = 0; i < 81; i++) {
            const val = originalData[i];
            if (val !== 0) {
                if (!isValidAt(originalData, Math.floor(i/9), i%9, val)) {
                    cells[i].classList.add('error');
                    isValid = false;
                }
            }
        }
        return isValid;
    }

    function renderBoard(flatBoard, isInitial = false) {
        originalData = [...flatBoard];
        for (let i = 0; i < 81; i++) {
            const val = flatBoard[i];
            cells[i].className = 'cell'; // reset classes
            
            if (val !== 0) {
                cells[i].textContent = val;
                if (isInitial) {
                    cells[i].classList.add('fixed');
                }
            } else {
                cells[i].textContent = '';
            }
        }
        activeCellIndex = null;
    }

    async function generatePuzzle() {
        const difficulty = difficultySelect.value;
        try {
            const response = await fetch(`/api/generate?difficulty=${difficulty}`);
            const data = await response.json();
            if (data.board) {
                renderBoard(data.board, true);
            }
        } catch (e) {
            console.error("Gagal men-generate papan:", e);
            alert("Gagal memuat papan dari Server Python. Pastikan app.py sedang berjalan!");
        }
    }

    // Mengambil nilai dari UI
    function getBoardData() {
        return originalData;
    }

    function updateSpeed(speedValue) {
        if (speedValue == 100) {
            delayMs = 0;
        } else {
            delayMs = Math.floor(500 - (speedValue * 4.8)); 
        }
    }

    function toggleControls(solving) {
        if (solving) {
            btnSolve.classList.add('hidden');
            btnPause.classList.remove('hidden');
            btnStop.classList.remove('hidden');
            btnClear.disabled = true;
            btnGenerate.disabled = true;
            difficultySelect.disabled = true;
            
            if (activeCellIndex !== null) {
                cells[activeCellIndex].classList.remove('active');
                activeCellIndex = null;
            }
        } else {
            btnSolve.classList.remove('hidden');
            btnPause.classList.add('hidden');
            btnStop.classList.add('hidden');
            btnClear.disabled = false;
            btnGenerate.disabled = false;
            difficultySelect.disabled = false;
            
            btnPause.innerHTML = '<i class="fas fa-pause"></i> Jeda';
        }
    }

    // Fungsi pemutar video (animator)
    async function playAnimation(finalBoard, success) {
        isPlaying = true;
        toggleControls(true);

        while (currentStep < animationHistory.length && isPlaying) {
            if (isPaused) {
                await new Promise(r => setTimeout(r, 100));
                continue;
            }

            const step = animationHistory[currentStep];
            const index = step.row * 9 + step.col;
            const cell = cells[index];
            
            cell.className = 'cell'; // reset
            
            if (step.val === 0) {
                cell.textContent = '';
            } else {
                cell.textContent = step.val;
                if (step.isTrying) {
                    cell.classList.add('trying');
                }
            }

            currentStep++;
            
            if (delayMs > 0) {
                // Beri sedikit kelonggaran waktu agar UI responsif
                if (!step.isTrying) {
                     await new Promise(r => setTimeout(r, Math.max(1, delayMs/2))); 
                } else {
                     await new Promise(r => setTimeout(r, delayMs));
                }
            }
        }

        // Selesai memutar
        if (isPlaying && success) {
            for (let i = 0; i < 81; i++) {
                if (!cells[i].classList.contains('fixed')) {
                    cells[i].textContent = finalBoard[i];
                    cells[i].className = 'cell solved';
                    originalData[i] = finalBoard[i];
                }
            }
        } else if (isPlaying && !success) {
            alert("Tidak ada solusi untuk teka-teki ini!");
        }

        isPlaying = false;
        isPaused = false;
        toggleControls(false);
    }

    // Event Listener untuk tombol Selesaikan
    btnSolve.addEventListener('click', async () => {
        if (!validateBoard()) {
            alert("Harap perbaiki angka yang berkonflik (merah) terlebih dahulu.");
            return;
        }

        const currentData = getBoardData();
        
        // Bersihkan status UI
        for(let i=0; i<81; i++) {
            if (!cells[i].classList.contains('fixed') && originalData[i] === 0) {
                cells[i].textContent = '';
                cells[i].className = 'cell';
            }
        }

        try {
            const response = await fetch('/api/solve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ board: currentData })
            });
            const data = await response.json();
            
            if (data.history) {
                animationHistory = data.history;
                currentStep = 0;
                playAnimation(data.final_board, data.success);
            }
        } catch (e) {
            console.error(e);
            alert("Gagal menghubungi server Python. Pastikan app.py berjalan!");
        }
    });

    // Event Listener Jeda/Lanjut
    btnPause.addEventListener('click', () => {
        if (isPaused) {
            isPaused = false;
            btnPause.innerHTML = '<i class="fas fa-pause"></i> Jeda';
        } else {
            isPaused = true;
            btnPause.innerHTML = '<i class="fas fa-play"></i> Lanjut';
        }
    });

    // Event Listener Berhenti
    btnStop.addEventListener('click', () => {
        isPlaying = false;
        isPaused = false;
        toggleControls(false);
        cells.forEach(c => {
            if (c.classList.contains('trying')) {
                c.classList.remove('trying');
                c.textContent = '';
            }
        });
    });

    // Event Listener untuk tombol Bersihkan
    btnClear.addEventListener('click', () => {
        for (let i = 0; i < 81; i++) {
            if (!cells[i].classList.contains('fixed')) {
                cells[i].textContent = '';
                cells[i].className = 'cell';
                originalData[i] = 0;
            }
        }
        activeCellIndex = null;
    });

    // Event Listener untuk Slider Kecepatan
    speedSlider.addEventListener('input', (e) => {
        updateSpeed(e.target.value);
    });

    // Event Listener untuk Generate
    btnGenerate.addEventListener('click', generatePuzzle);

    // Jalankan inisialisasi awal
    initBoard();
});
