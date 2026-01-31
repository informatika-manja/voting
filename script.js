let isAdmin = false;
let currentUser = "";
let activeCategory = null;
let tempSelection = null;
let votes= {};

const database = {
    pemilih: ["rifki", "fahri", "yumna", "angelina", "siti", "rie", "shinta", "dyza", "alvino", "bahy", "hildan", "nawval", "farah", "ahmad", "silvi", "rafi", "mirza", "farihatuts",  "zulfano", "favian", "minadhirotul", "emha", "badrutamam", "vernando",  "nazila", "hilman", "hasbi", "zidan", "putra", "naimma dg",  "queen dg", "zafron dg", "syifa dg", "farih dg", "anggita dg", "nadiyah mm",  "kezia mm", "keisya mm", "maria mm", "ahmad mm", "noval mm", "ibrahim mm",  "wildan tkj", "zidan tkj", "ilham tkj", "rosifa tkj", "najwa tkj", "yoni robot",  "hilman robot", "syifa robot", "anisah robot",],
    adminUsers: ["gamin's", "luthfi"],
    ketum: {
        title: "KETUA UMUM",
        labels: ["Farah Nabila Ramadhani", "Ahmad Fajar Syafi'i", "Silvi Firnanda Sari", "Rafi Isrofa Qoyyum", "Mirza Fahrul Muharrom", "Farihatuts Tsalitsah Putri", "Zulfano Karim Syahidu", "Muhammad Favian Reiza Ghani", "Minadhirotul Jannati", "Emha Jauharil Faizin", "Muhammad Badrutamam", "Vernando Dika Pratama", "Nazila Firda Rahmadani", "Hilman Ahwas", "Hasbi Assiddiqi"],
    },
    dg: {
        title: "KETUA D-GRAPH",
        labels: ["Farah Nabila Ramadhani", "Muhammad Favian Reiza Ghani", "Rafi Isrofa Qoyyum", "Hilman Ahwas"],
    },
    mm: {
        title: "KETUA MANJA TV",
        labels: ["Farihatuts Tsalitsah Putri", "Minadhirotul Jannati", "Nazila Firda Rahmadani", "Silvi Firnanda Sari", "Vernando Dika Pratama"],
    },
    robot: {
        title: "KETUA ROBOTIK",
        labels: ["Ahmad Fajar Syafi'i", "Hasbi Assiddiqi", "Muhammad Badrutamam"],
    },
    infor: {
        title: "KETUA INFORMATIKA",
        labels: ["Emha Jauharil Faizin", "Mirza Fahrul Muharrom", "Zulfano Karim Syahidu"],
    }
};

let sudahMilihSemua = JSON.parse(localStorage.getItem('votedUsers')) ||  [];
let voteResults = JSON.parse(localStorage.getItem('voteResults')) || {
    ketum: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    dg: [0, 0, 0, 0],
    mm: [0, 0, 0, 0, 0],
    robot: [0, 0, 0],
    infor: [0, 0, 0]
};

 
let charts = {};


document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("login-btn")
        ?.addEventListener("click", handleLogin);

    document.getElementById("logout-btn")
        ?.addEventListener("click", function() {
            handleLogout();
            if (Object.keys(votes).length >= 5) confetti.start(2000);
        });

    document.getElementById("back-2-dashboard")
        ?.addEventListener("click", () => showPage('dashboard'));

    document.getElementById("kirim")
        ?.addEventListener("click", showConfirmModal);

    document.getElementById("reset-btn")
        ?.addEventListener("click", reset);

        document.getElementById("close")
        ?.addEventListener("click", closeModal);
});

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    
    window.scrollTo(0, 0);

    if (pageId === 'dashboard') updateDashboard();
    if (pageId === 'admin-page') renderChart();

}


function handleLogin() {
    const input = document.getElementById('login-user').value.trim();
    const name = input.toLowerCase();

    if (!name) return alert("isi sama nama depan kamu!");

    const isPemilih = database.pemilih.includes(name);
    const isAdminUser = database.adminUsers.includes(name);


    if (!isPemilih && !isAdminUser) {
        return alert ("ada yang typo ga si?")
    }

    if (isPemilih && sudahMilihSemua.includes(name)) {
        return alert ("Kamu cuma bisa milih sekali, okayy!");
    }

    currentUser = name;
    isAdmin = isAdminUser;
    votes = {};
    
    document.getElementById('adminName').innerText = currentUser;
    


    const lihatHasilBtn = document.getElementById('hasil-btn');
    if (isAdmin) {
        lihatHasilBtn.classList.remove('hidden');
    } else {
        lihatHasilBtn.classList.add('hidden');
    }

    if (isAdmin) {
        document.querySelectorAll('.vote-btn').forEach (btn => {
            btn.classList.add('pointer-events-none', 'opacity-59')
        });
    }

    showPage('dashboard');
}

function updateDashboard() {
    const completed = Object.keys(votes);
    const completedCount = completed.length;

    const categories = ['ketum', 'dg', 'mm', 'infor', 'robot'];

    const logoutBtn = document.getElementById('logout-btn');
    if (completedCount === 5) {
        logoutBtn.classList.remove('cursor-not-allowed');
    } else {
        logoutBtn.classList.add('cursor-not-allowed');
    }
    categories.forEach(key => {
        const card = document.getElementById(`btn-${key}`);
        const btn = document.getElementById(`${key}-btn`);
        if (!card) return;
        

        if (votes[key] !== undefined) {
            card.classList.add('grayscale', 'opacity-70', 'cursor-not-allowed');
            card.classList.remove('hover:border-indigo-200');
            btn.classList.add('cursor-not-allowed');
        } else {
            card.classList.remove('grayscale', 'opacity-70', 'cursor-not-allowed');
            card.classList.add('hover:border-indigo-200');
            btn.classList.remove('cursor-not-allowed');
        }
    });
}

function openVoting(key) {
    if (votes[key] !== undefined) return;
    activeCategory = key;
    tempSelection = null;

    document.getElementById('voting-title').innerText = database[key].title;
    const list = document.getElementById('candidates-list')
    list.innerHTML = database[key].labels.map((name, i) => `
        <div onclick="selectCandidate(${i})" id="cand-${i}" class="vote-btn bg-indigo-200 cursor-pointer hover:scale-115 py-7 px-14 mt-8 rounded-full text-center font-semibold text-5xl active:scale-95 transition-all duration-300 ease"> 
           ${name}
        </div>
    `).join('');


    showPage('vote-page');
}

function selectCandidate(index) {
    tempSelection= index;
    document.querySelectorAll('.vote-btn').forEach(el => {
        el.classList.remove('selected'),
        el.classList.add('bg-indigo-200')
    });
    const selectedEl  = document.getElementById(`cand-${index}`);
        selectedEl.classList.add('selected'),
        selectedEl.classList.remove('bg-indigo-200')
}

function showConfirmModal() {
    if (tempSelection === null) return alert("Pilih dulu dongss");
    document.getElementById('confirm').checked = false;
    toggleSubmitBtn();
    const kirimPilihan = document.getElementById('confirm-modal');
        kirimPilihan.classList.remove('hidden'),
        kirimPilihan.classList.add('flex')
}

function closeModal() {
    const modal = document.getElementById('confirm-modal');
        modal.classList.remove('flex'),
        modal.classList.add('hidden')
}

function toggleSubmitBtn() {
    const isChecked = document.getElementById('confirm').checked;
    const yakin = document.getElementById('yakin');
    yakin.disabled = !isChecked;
    yakin.classList.toggle('bg-slate-300', !isChecked);
    yakin.classList.toggle('cursor-not-allowed', !isChecked);
}

function processVote() {
    votes[activeCategory] = tempSelection;

    closeModal();
    showPage('dashboard');
}

function handleLogout() {
    if (Object.keys(votes).length < 5) return alert("pilih semua dulu yaa");
    if (confirm) {
        for (let key in votes) {
            voteResults[key][votes[key]] += 1;
        }
        sudahMilihSemua.push(currentUser);
        localStorage.setItem('votedUsers', JSON.stringify(sudahMilihSemua));
        localStorage.setItem('voteResults', JSON.stringify(voteResults));
        document.getElementById('login-user').value = "";
        showPage('login-page');
    }
}



function renderChart() {
    const categories = ['ketum', 'dg', 'mm', 'infor', 'robot'];

    const container = document.getElementById('chart');
    container.innerHTML = "";
    categories.forEach(key => {
        const results = voteResults[key];
        const totalVotes = results.reduce((a, b) => a + b, 0);

        let ranking = database[key].labels.map((label, i) => {
            return {label: label, count: results[i] };
        });

        ranking.sort((a, b) => b.count - a.count);

        let categoryHTML = `
            <div class="flex flex-col items-center justify-center bg-slate-900 border-5 border-orange-400 h-auto w-[90rem] rounded-[3rem] p-11 mb-25 space-y-10">
                <h2 class="font-semibold text-4xl text-white">HASIL PERHITUNGAN PEMILIHAN ${database[key].title.toUpperCase()}</h2>
                <div class="bg-white h-auto w-full rounded-4xl p-10">
                <div class="space-y-6">
            </div>
        `;

        ranking.forEach((item, index) => {
            const percent = totalVotes === 0 ? 0 : Math.round((item.count / totalVotes) * 100);
            const isWinner = index === 0 && item.count > 0;
            
            categoryHTML += `
                <div class="relative">
                    <div class="flex justify-between font-semibold text-[1.5rem] mb-2">
                        <span class="text-slate-900">${item.label}</span>
                        <span class="text-slate-300">${item.count} Suara (${percent}%)</span>
                    </div>
                    <div class="w-full h-12 bg-slate-100 rounded-2xl overflow-hidden mb-7">
                        <div class="chart-bar rounded-2xl h-full transition-all duration-1000 ease-out ${isWinner ? 'bg-orange-400':'bg-orange-400'}" 
                             style="width: 0%" 
                             data-percent="${percent}">
                        </div>
                    </div>
                </div>
            `;
        });

        categoryHTML += `</div>`;
        container.innerHTML += categoryHTML;
    });
    
    setTimeout(() => {
        document.querySelectorAll('.chart-bar').forEach(bar => {
            bar.style.width = bar.getAttribute('data-percent') + '%';
        });
    }, 100);
}

function reset() {
    if (confirm("benerann??")) {
        localStorage.clear();
        location.reload();
    }
}

function goBack() {
  showPage('dashboard');
}


