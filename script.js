// Palet warna pastel estetik untuk roda
const colors = [
    '#ffc6ff', '#bdb2ff', '#9bf6ff', '#caffbf', 
    '#fdffb6', '#ffd166', '#ffadad', '#a0c4ff'
];

// Pilihan default awal
let items = ['Makan', 'Mandi', 'Tidur', 'Nonton Film', 'Main Game'];

const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const listContainer = document.getElementById('listContainer');
const resultDiv = document.getElementById('result');

let currentRotation = 0;
let isSpinning = false;

// Fungsi menggambar roda di Canvas HTML5
function drawWheel() {
    const numSegments = items.length;
    const anglePerSegment = (2 * Math.PI) / numSegments;
    const radius = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (numSegments === 0) {
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(radius, radius, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('............................................', radius, radius + 5);
        return;
    }

    items.forEach((item, i) => {
        const startAngle = i * anglePerSegment;
        const endAngle = startAngle + anglePerSegment;

        // Menggambar potongan juring roda
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fill();

        // Menggambar Teks di dalam juring roda
        ctx.save();
        ctx.translate(radius, radius);
        ctx.rotate(startAngle + anglePerSegment / 2);
        
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 13px Segoe UI';
        ctx.textAlign = 'right';
        ctx.fillText(item, radius - 20, 5);
        ctx.restore();
    });
}

// Fungsi memperbarui list teks di sebelah kanan
function updateList() {
    listContainer.innerHTML = '';
    items.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <span>${item}</span>
            <button class="delete-btn" onclick="removeItem(${index})">✕</button>
        `;
        listContainer.appendChild(div);
    });
    drawWheel();
}

// Menambahkan item baru ke dalam list
function addItem() {
    const value = itemInput.value.trim();
    if (value && !isSpinning) {
        items.push(value);
        itemInput.value = '';
        updateList();
    }
}

// Menghapus item dari list (di-bind ke objek window agar bisa diakses dari atribut onclick)
window.removeItem = function(index) {
    if (!isSpinning && items.length > 0) {
        items.splice(index, 1);
        updateList();
    }
}

// Logika memutar roda (Durasi 5 Detik)
spinBtn.addEventListener('click', () => {
    if (isSpinning || items.length === 0) return;

    isSpinning = true;
    spinBtn.disabled = true;
    resultDiv.textContent = 'Memilih...';

    const totalSegments = items.length;
    const randomDegree = Math.floor(Math.random() * 360);
    const rotationDuration = 5000; // 5000ms = 5 Detik

    // Menghitung total rotasi (minimal berputar 6 kali putaran penuh + sudut acak)
    currentRotation += (360 * 6) + randomDegree; 

    // Menerapkan efek rotasi CSS
    canvas.style.transition = `transform ${rotationDuration}ms cubic-bezier(0.1, 0.8, 0.1, 1)`;
    canvas.style.transform = `rotate(${currentRotation}deg)`;

    // Menghitung hasil setelah animasi selesai (setelah 5 detik)
    setTimeout(() => {
        isSpinning = false;
        spinBtn.disabled = false;

        // Mencari derajat riil dari sisa pembagian posisi rotasi roda
        const actualDegrees = currentRotation % 360;
        const anglePerSegment = 360 / totalSegments;
        
        // Jarum penunjuk berada di atas (posisi sudut 270 derajat pada canvas)
        let winningIndex = Math.floor((270 - actualDegrees + 360 * 2) % 360 / anglePerSegment);
        winningIndex = (winningIndex + totalSegments) % totalSegments;

        // Menampilkan Hasil akhir
        resultDiv.textContent = `🎉 ${items[winningIndex]}!`;
    }, rotationDuration);
});

// Menjalankan fungsi tambah item saat menekan tombol 'Enter' pada input
itemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});

addBtn.addEventListener('click', addItem);

// Inisialisasi awal saat halaman dimuat
updateList();

const cursorCore = document.querySelector('.cursor-core');
const cursorGlow = document.querySelector('.cursor-glow');
const cursorWrapper = document.querySelector('.custom-cursor');

let mouseX = 0, mouseY = 0;
let coreX = 0, coreY = 0;
let glowX = 0, glowY = 0;

// Update koordinat mouse asli
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Efek pergerakan smooth (LERP)
function animateCustomCursor() {
    coreX += (mouseX - coreX) * 0.3;
    coreY += (mouseY - coreY) * 0.3;
    
    glowX += (mouseX - glowX) * 0.15;
    glowY += (mouseY - glowY) * 0.15;

    if(cursorCore && cursorGlow) {
        cursorCore.style.left = `${coreX}px`;
        cursorCore.style.top = `${coreY}px`;
        cursorGlow.style.left = `${glowX}px`;
        cursorGlow.style.top = `${glowY}px`;
    }

    requestAnimationFrame(animateCustomCursor);
}
animateCustomCursor();

/* --- Efek Hover Otomatis --- */
function setupCursorHover() {
    // Otomatis mendeteksi tombol, link, input, dan elemen dengan class 'hover-target'
    const targets = document.querySelectorAll('a, button, input, [role="button"], .hover-target');
    
    targets.forEach(target => {
        target.addEventListener('mouseenter', () => cursorWrapper.classList.add('is-hovered'));
        target.addEventListener('mouseleave', () => cursorWrapper.classList.remove('is-hovered'));
    });
}
// Jalankan fungsi hover
setupCursorHover();


/* --- Efek Ledakan Klik --- */
document.addEventListener('click', (e) => {
    const particleCount = 12; 
    const colors = ['#f472b6', '#38bdf8', '#fbbf24', '#34d399', '#c084fc']; // Warna pastel partikel

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'cursor-particle';
        
        particle.style.left = `${e.clientX}px`;
        particle.style.top = `${e.clientY}px`;
        
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.backgroundColor = randomColor;
        particle.style.boxShadow = `0 0 10px ${randomColor}`;

        const angle = Math.random() * Math.PI * 2;
        const velocity = 50 + Math.random() * 80; 
        
        particle.style.setProperty('--x', `${Math.cos(angle) * velocity}px`);
        particle.style.setProperty('--y', `${Math.sin(angle) * velocity}px`);

        document.body.appendChild(particle);

        particle.addEventListener('animationend', () => particle.remove());
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const loadingScreen = document.getElementById('loading-screen');
    const slowText = document.getElementById('slow-internet-text');

    // Timer: Jika dalam 3 detik web belum kelar ke-load (karena internet lemot),
    // munculkan teks pemberitahuan "Koneksi agak lambat..."
    const slowInternetTimer = setTimeout(() => {
        if (slowText) {
            slowText.classList.add('show');
        }
    }, 3000); // 3000ms = 3 detik (bisa kamu sesuaikan)

    // Fungsi untuk menyembunyikan loading screen
    function hideLoadingScreen() {
        clearTimeout(slowInternetTimer); // Batalkan timer jika loading selesai cepat
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
        }
    }

    // Jalankan fungsi saat SEMUA aset (HTML, CSS, Gambar) selesai dimuat sepenuhnya
    window.addEventListener('load', () => {
        // Diberi sedikit delay 500ms agar transisinya terasa smooth dan estetik
        setTimeout(hideLoadingScreen, 500);
    });
});