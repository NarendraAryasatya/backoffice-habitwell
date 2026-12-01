const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I=(n,s)=>`<i data-lucide="${n}"${s?` style="${s}"`:''}></i>`,N=n=>Number(n).toLocaleString('id-ID');
const fmt=d=>!d?'-':new Date(d).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
/* ---------- Local browser storage ---------- */
const DB={
 async all(c){return JSON.parse(localStorage.getItem('hw_'+c)||'[]').sort((a,b)=>(a.n||0)-(b.n||0))},
 async save(c,o){if(!o.n)o.n=Date.now();const a=await this.all(c);if(!o.id){o.id='i'+Date.now();a.push(o)}else a[a.findIndex(x=>x.id==o.id)]=o;localStorage.setItem('hw_'+c,JSON.stringify(a));return o},
 async del(c,id){localStorage.setItem('hw_'+c,JSON.stringify((await this.all(c)).filter(x=>x.id!=id)))}};
async function seed(){
 const meta=await DB.all('meta'),version=Math.max(0,...meta.map(m=>m.v||0));
 if(version>=3)return;
 const categories=[['Hidrasi & Nutrisi','hydration-nutrition','Aktif','droplet',1420,'Membantu melacak asupan cairan, konsumsi buah, sayur, serta pola makan seimbang setiap hari.'],['Olahraga & Kebugaran','sports-fitness','Aktif','dumbbell',940,'Aktivitas kardio, latihan kekuatan, peregangan otot, dan mobilitas tubuh harian.'],['Mindfulness & Meditasi','mindfulness-meditation','Aktif','flower-2',650,'Kesehatan mental, pernapasan sadar, refleksi diri teratur, dan jurnal syukur harian.'],['Literasi & Produktivitas','literacy-productivity','Aktif','book-open',280,'Membaca buku non-fiksi, fokus kerja terstruktur, pembelajaran keterampilan baru.'],['Kualitas Tidur','sleep-quality','Aktif','moon',130,'Menjaga ritme sirkadian tubuh, ritual malam bebas layar gadget, dan waktu tidur teratur.'],['Kesehatan Finansial','financial-health','Nonaktif','wallet',0,'Pencatatan pengeluaran harian dan menyisihkan tabungan darurat secara disiplin bulanan.'],['Sosial & Komunitas','social-empathy','Nonaktif','users',0,'Menghubungkan keluarga tercinta, keterlibatan sukarelawan, dan memberikan apresiasi sosial.']].map(([name,slug,status,icon,habits,desc],i)=>({name,slug,status,icon,habits,desc,n:i+1}));
 const existingSlugs=new Set((await DB.all('categories')).map(c=>c.slug));
 for(const category of categories)if(!existingSlugs.has(category.slug))await DB.save('categories',category);
 if(version<2){
  let n=1;const add=async(c,a)=>{for(const o of a)await DB.save(c,{...o,n:n++})};
  await add('achievements',[['Langkah Pertama','Selesaikan 1 kebiasaan pertama untuk membuka langkah awal petualangan...',50,'Selesaikan 1 Habit',94,'flag'],['Konsisten 7 Hari','Pertahankan streak kebiasaan berturut-turut selama 7 hari tanpa jeda.',150,'7-Day Streak',51,'flame'],['Master Hidrasi','Minum air 8 gelas setiap hari selama 14 hari penuh.',250,'Hidrasi Streak 14 Hari',33,'droplet'],['Penenang Pikiran','Selesaikan 10 sesi relaksasi audio atau meditasi terpandu.',180,'10 Sesi Wellness',23,'flower-2'],['Pembaca Setia','Membaca minimal 15 halaman buku selama 30 hari berturut-turut.',300,'Membaca 30 Hari',15,'book-open'],['Juara Konsistensi','Capai rekor kebiasaan 30 hari tanpa terputus untuk kedisiplinan tertinggi.',500,'30-Day Streak',7,'trophy']].map(([name,desc,xp,req,pct,icon])=>({name,desc,xp,req,pct,icon,status:'Aktif'})));
 }
 await DB.save('meta',{...(meta[0]||{}),v:3})}
/* ---------- UI helpers ---------- */
let S={},F={q:'',f:'Semua',pg:1,cat:'',st:''},admin=null,route='dashboard';



const load = async () => {

    // Memuat data modul lainnya dari Local Storage
    for (const c of [
        'achievements',
        'contents',
        'user_achievements'
    ]) {
        S[c] = await DB.all(c);
    }

    // Mengambil data kebiasaan dari MySQL
    const habitResponse = await fetch('auth/habits.php', {
        method: 'GET',
        credentials: 'same-origin'
    });

    const habitResult = await habitResponse.json();

    if (!habitResponse.ok || !habitResult.success) {
        throw new Error(
            habitResult.message || 'Gagal mengambil data kebiasaan dari MySQL.'
        );
    }


S.habits = habitResult.habits.map(habit => ({
    id: String(habit.id_kebiasaan),
    userId: String(habit.id_pengguna),
    categoryId: String(habit.id_kategori),
    name: habit.nama_kebiasaan,
    desc: habit.deskripsi,
    icon: habit.ikon_kebiasaan,
    target: Number(habit.target_harian),
    unit: habit.satuan_target,
    frequency: habit.frekuensi,
    days: habit.hari_aktif,
    active: Number(habit.status_aktif),

    status: Number(habit.total_selesai) > 0
        ? 'Selesai'
        : Number(habit.status_aktif) === 1
            ? 'Berjalan'
            : 'Belum Mulai',

    created: habit.tanggal_dibuat,
    user: habit.nama_lengkap,
    userName: habit.nama_lengkap,
    cat: habit.nama_kategori,
    categoryName: habit.nama_kategori,

    total: Number(habit.target_harian),
    done: Number(habit.total_tercapai),

    n: Number(habit.id_kebiasaan)
}));


    // Mengambil kategori dari MySQL
    const categoryResponse = await fetch('auth/categories.php', {
        method: 'GET',
        credentials: 'same-origin'
    });

    const categoryResult = await categoryResponse.json();

    if (!categoryResponse.ok || !categoryResult.success) {
        throw new Error(
            categoryResult.message || 'Gagal mengambil data kategori dari MySQL.'
        );
    }

    S.categories = categoryResult.categories.map(category => ({
        id: String(category.id_kategori),
        name: category.nama_kategori,
        slug: category.slug,
        icon: category.ikon_kategori,
        color: category.warna_kategori,
        status: category.status,
        desc: category.deskripsi,
        habits: Number(category.habits),
        n: Number(category.id_kategori)
    }));

    // Mengambil pengguna dari MySQL
    const response = await fetch('auth/users.php', {
        method: 'GET',
        credentials: 'same-origin'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || 'Gagal mengambil data pengguna dari MySQL.'
        );
    }

    S.users = result.users.map(user => ({
        id: String(user.id_pengguna),
        name: user.nama_lengkap,
        email: user.email,
        status: user.status,
        joined: user.tanggal_bergabung,
        photo: user.foto_profil
    }));
};



const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.remove('hide');setTimeout(()=>t.classList.add('hide'),2600)};
const modal=h=>{const m=$('#modal');m.innerHTML=`<div class="card">${h}</div>`;m.classList.remove('hide');lucide.createIcons()};

async function addUser() {
    modal(`
        <h2 style="margin-top:0">Add New User</h2>

        <form id="addUserForm">
            <div class="fld">
                <label>Full Name</label>
                <input name="nama_lengkap" type="text"
                    placeholder="Enter full name" required>
            </div>

            <div class="fld">
                <label>Email Address</label>
                <input name="email" type="email"
                    placeholder="Enter email address" required>
            </div>

            <div class="fld">
                <label>Password</label>
                <input name="password" type="password"
                    placeholder="Minimum 8 characters"
                    minlength="8" required>
            </div>

            <div class="fld">
                <label>Account Status</label>
                <select name="status">
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                </select>
            </div>

            <div class="row" style="margin-top:20px">
                <button type="button" class="btn l"
                    onclick="closeM()">Cancel</button>

                <button type="submit" class="btn p">
                    Save User
                </button>
            </div>
        </form>
    `);

    $('#addUserForm').onsubmit = async e => {
        e.preventDefault();

        const button = e.target.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;
        button.textContent = 'Saving...';

        try {
            const response = await fetch('auth/add_user.php', {
                method: 'POST',
                body: new FormData(e.target),
                credentials: 'same-origin'
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Failed to add user.'
                );
            }

            await load();
            closeM();
            toast('Pengguna berhasil ditambahkan');
            go('users');

        } catch (error) {
            alert(error.message);
            button.disabled = false;
            button.textContent = 'Save User';
        }
    };
}

async function addHabit() {
    // Mengambil pilihan pengguna dan kategori dari MySQL
    let options;

    try {
        const response = await fetch('auth/habit_options.php', {
            method: 'GET',
            credentials: 'same-origin'
        });

        options = await response.json();

        if (!response.ok || !options.success) {
            throw new Error(
                options.message || 'Gagal mengambil data pengguna dan kategori.'
            );
        }
    } catch (error) {
        alert(error.message);
        return;
    }

    // Membuat pilihan pengguna
    const userOptions = options.users.map(user => `
        <option value="${esc(user.id_pengguna)}">
            ${esc(user.nama_lengkap)}
        </option>
    `).join('');

    // Membuat pilihan kategori
    const categoryOptions = options.categories.map(category => `
        <option value="${esc(category.id_kategori)}">
            ${esc(category.nama_kategori)}
        </option>
    `).join('');

    if (!userOptions || !categoryOptions) {
        alert('Belum ada pengguna atau kategori aktif yang tersedia.');
        return;
    }

    modal(`
        <h2 style="margin-top:0">Add New Habit</h2>

        <form id="addHabitForm">
            <div class="fld">
                <label>Select User</label>
                <select name="id_pengguna" required>
                    <option value="">Choose User</option>
                    ${userOptions}
                </select>
            </div>

            <div class="fld">
                <label>Category</label>
                <select name="id_kategori" required>
                    <option value="">Choose Category</option>
                    ${categoryOptions}
                </select>
            </div>

            <div class="fld">
                <label>Habit Name</label>
                <input name="nama_kebiasaan" type="text"
                    placeholder="Enter habit name" required>
            </div>

            <div class="fld">
                <label>Description</label>
                <textarea name="deskripsi"
                    placeholder="Enter habit description"></textarea>
            </div>

            <div class="fld">
                <label>Daily Target</label>
                <input name="target_harian" type="number"
                    min="1" placeholder="Example: 8" required>
            </div>

            <div class="fld">
                <label>Target Unit</label>
                <input name="satuan_target" type="text"
                    placeholder="Example: Glasses, Minutes, Pages"
                    required>
            </div>

            <div class="fld">
                <label>Frequency</label>
                <select name="frekuensi" required>
                    <option value="Harian">Daily</option>
                    <option value="Mingguan">Weekly</option>
                </select>
            </div>

            <div class="fld">
                <label>Active Days</label>
                <input name="hari_aktif" type="text"
                    placeholder="Example: Senin, Selasa, Rabu"
                    required>
            </div>

            <div class="fld">
                <label>Status</label>
                <select name="status_aktif">
                    <option value="1">Aktif</option>
                    <option value="0">Nonaktif</option>
                </select>
            </div>

            <div class="row" style="margin-top:20px">
                <button type="button" class="btn l"
                    onclick="closeM()">Cancel</button>

                <button type="submit" class="btn p">
                    Save Habit
                </button>
            </div>
        </form>
    `);

    $('#addHabitForm').onsubmit = async e => {
        e.preventDefault();

        const button = e.target.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;
        button.textContent = 'Saving...';

        try {
            const response = await fetch('auth/add_habit.php', {
                method: 'POST',
                body: new FormData(e.target),
                credentials: 'same-origin'
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Failed to add habit.'
                );
            }

            await load();
            closeM();
            toast('Habit berhasil ditambahkan');
            go('habits');

        } catch (error) {
            alert(error.message);
            button.disabled = false;
            button.textContent = 'Save Habit';
        }
    };
}

async function editHabit(id) {
    // Mencari data Habit yang akan diedit
    const habit = S.habits.find(h => h.id == id);

    if (!habit) {
        alert('Data Habit tidak ditemukan.');
        return;
    }

    // Mengambil pilihan pengguna dan kategori
    let options;

    try {
        const response = await fetch('auth/habit_options.php', {
            credentials: 'same-origin'
        });

        options = await response.json();

        if (!response.ok || !options.success) {
            throw new Error(options.message || 'Gagal mengambil data.');
        }
    } catch (error) {
        alert(error.message);
        return;
    }

    // Pilihan pengguna
    const userOptions = options.users.map(user => `
        <option value="${esc(user.id_pengguna)}"
            ${String(user.id_pengguna) === habit.userId ? 'selected' : ''}>
            ${esc(user.nama_lengkap)}
        </option>
    `).join('');

    // Pilihan kategori
    const categoryOptions = options.categories.map(category => `
        <option value="${esc(category.id_kategori)}"
            ${String(category.id_kategori) === habit.categoryId ? 'selected' : ''}>
            ${esc(category.nama_kategori)}
        </option>
    `).join('');

    modal(`
        <h2 style="margin-top:0">Edit Habit</h2>

        <form id="editHabitForm">
            <input type="hidden" name="id_kebiasaan"
                value="${esc(habit.id)}">

            <div class="fld">
                <label>Select User</label>
                <select name="id_pengguna" required>
                    ${userOptions}
                </select>
            </div>

            <div class="fld">
                <label>Category</label>
                <select name="id_kategori" required>
                    ${categoryOptions}
                </select>
            </div>

            <div class="fld">
                <label>Habit Name</label>
                <input name="nama_kebiasaan" value="${esc(habit.name)}"
                    required>
            </div>

            <div class="fld">
                <label>Description</label>
                <textarea name="deskripsi">${esc(habit.desc || '')}</textarea>
            </div>

            <div class="fld">
                <label>Daily Target</label>
                <input name="target_harian" type="number" min="1"
                    value="${esc(habit.target)}" required>
            </div>

            <div class="fld">
                <label>Target Unit</label>
                <input name="satuan_target"
                    value="${esc(habit.unit || '')}" required>
            </div>

            <div class="fld">
                <label>Frequency</label>
                <select name="frekuensi">
                    <option value="Harian"
                        ${habit.frequency === 'Harian' ? 'selected' : ''}>
                        Daily
                    </option>
                    <option value="Mingguan"
                        ${habit.frequency === 'Mingguan' ? 'selected' : ''}>
                        Weekly
                    </option>
                </select>
            </div>

            <div class="fld">
                <label>Active Days</label>
                <input name="hari_aktif"
                    value="${esc(habit.days || '')}" required>
            </div>

            <div class="fld">
                <label>Status</label>
                <select name="status_aktif">
                    <option value="1"
                        ${habit.active == 1 ? 'selected' : ''}>
                        Aktif
                    </option>
                    <option value="0"
                        ${habit.active == 0 ? 'selected' : ''}>
                        Nonaktif
                    </option>
                </select>
            </div>

            <div class="row" style="margin-top:20px">
                <button type="button" class="btn l"
                    onclick="closeM()">Cancel</button>

                <button type="submit" class="btn p">
                    Update Habit
                </button>
            </div>
        </form>
    `);

    // Mengirim perubahan ke MySQL
    $('#editHabitForm').onsubmit = async e => {
        e.preventDefault();

        const button = e.target.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;
        button.textContent = 'Updating...';

        try {
            const response = await fetch('auth/update_habit.php', {
                method: 'POST',
                body: new FormData(e.target),
                credentials: 'same-origin'
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Gagal memperbarui Habit.'
                );
            }

            await load();
            closeM();
            toast('Habit berhasil diperbarui!');
            go('habits');

        } catch (error) {
            alert(error.message);
            button.disabled = false;
            button.textContent = 'Update Habit';
        }
    };
}

async function deleteHabit(id) {
    const habit = S.habits.find(h => h.id == id);

    if (!habit) {
        alert('Data Habit tidak ditemukan.');
        return;
    }

    // Konfirmasi sebelum menghapus
    if (!confirm(
        `Yakin ingin menghapus Habit "${habit.name}" milik ${habit.user}?`
    )) {
        return;
    }

    try {
        const formData = new FormData();
        formData.append('id_kebiasaan', id);

        const response = await fetch('auth/delete_habit.php', {
            method: 'POST',
            body: formData,
            credentials: 'same-origin'
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Gagal menghapus Habit.'
            );
        }

        await load();
        closeM();
        toast('Habit berhasil dihapus!');
        go('habits');

    } catch (error) {
        alert(error.message);
    }
}

function form(col,fields,o,title) {
    // Fungsi form lama
}
const closeM=()=>$('#modal').classList.add('hide');$('#modal').onclick=e=>{if(e.target.id=='modal')closeM()};
const dl=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click()};
function form(col,fields,o,title) {
    o = o || {};

    modal(`
        <h2 style="margin-top:0">${title}</h2>
        <form id="f">
            ${fields.map(f => `
                <div class="fld">
                    <label>${f.l}</label>
                    ${
                        f.o
                        ? `<select name="${f.k}">
                            ${f.o.map(x => `
                                <option${x == o[f.k] ? ' selected' : ''}>${x}</option>
                            `).join('')}
                           </select>`
                        : f.t == 'area'
                        ? `<textarea name="${f.k}" rows="4" required>${esc(o[f.k])}</textarea>`
                        : `<input name="${f.k}" type="${f.t || 'text'}" value="${esc(o[f.k] ?? f.d ?? '')}" required>`
                    }
                </div>
            `).join('')}

            <div class="row" style="margin-top:20px">
                <span>
                    ${o.id && col == 'contents'
                        ? '<button type="button" class="btn d" id="dx">Hapus</button>'
                        : ''
                    }
                </span>

                <span>
                    <button type="button" class="btn l" onclick="closeM()">Batal</button>
                    <button class="btn p">Simpan</button>
                </span>
            </div>
        </form>
    `);

    if ($('#dx')) {
        $('#dx').onclick = () => del(col,o.id);
    }

    $('#f').onsubmit = async e => {
        e.preventDefault();

        const d = Object.fromEntries(new FormData(e.target));

        fields.filter(f => f.t == 'number')
            .forEach(f => d[f.k] = +d[f.k]);

        
// Khusus Tambah dan Edit Kategori melalui MySQL
if (col == 'categories') {
    try {
        const data = new FormData();

        Object.entries(d).forEach(([key, value]) => {
            data.append(key, value);
        });

        // Jika sedang Edit, kirim ID kategori
        const isEdit = !!o.id;

        if (isEdit) {
            data.append('id', o.id);
        }

        const endpoint = isEdit
            ? 'auth/update_category.php'
            : 'auth/add_category.php';

        const response = await fetch(endpoint, {
            method: 'POST',
            body: data,
            credentials: 'same-origin'
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Gagal menyimpan kategori.'
            );
        }

        await load();
        closeM();

        toast(
            isEdit
                ? 'Kategori berhasil diperbarui.'
                : 'Kategori berhasil ditambahkan.'
        );

        go(route);

    } catch (error) {
        alert(error.message);
    }

    return;
}


        // Penyimpanan modul lainnya tetap seperti sebelumnya
        await DB.save(col,{...o,...d});
        await load();
        closeM();
        toast(o.id ? 'Perubahan tersimpan' : 'Data berhasil ditambahkan');
        go(route);
    };
}
const del = async (c, id) => {
    const item = S[c].find(x => x.id == id);

    if (!item) {
        alert('Data tidak ditemukan.');
        return;
    }

    if (!confirm('Yakin ingin menghapus "' + (item.name || item.title) + '"?')) {
        return;
    }

    // Khusus hapus kategori melalui MySQL
    if (c == 'categories') {
        try {
            const data = new FormData();
            data.append('id', id);

            const response = await fetch('auth/delete_category.php', {
                method: 'POST',
                body: data,
                credentials: 'same-origin'
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Gagal menghapus kategori.'
                );
            }

            await load();
            closeM();
            toast(result.message);
            go(route);

        } catch (error) {
            alert(error.message);
        }

        return;
    }

    // Penghapusan modul lainnya tetap menggunakan cara lama
    if (c == 'achievements') {
        for (const x of S.user_achievements.filter(x => x.achievementId == id)) {
            await DB.del('user_achievements', x.id);
        }
    }

    await DB.del(c, id);
    await load();
    closeM();
    toast('Data dihapus');
    go(route);
};
const detail=(t,rows)=>modal(`<h2 style="margin-top:0">${t}</h2>${rows.map(([k,v])=>`<div class="row" style="padding:10px 0;border-bottom:1px solid var(--g1)"><b>${k}</b><span style="text-align:right;max-width:330px">${esc(v)}</span></div>`).join('')}<div style="text-align:right;margin-top:20px"><button class="btn p" onclick="closeM()">Tutup</button></div>`);
async function editUser(id) {
    const user = S.users.find(u => u.id == id);

    if (!user) {
        alert('Data pengguna tidak ditemukan.');
        return;
    }

    modal(`
        <h2 style="margin-top:0">Edit User</h2>

        <form id="editUserForm">
            <div class="fld">
                <label>Full Name</label>
                <input
                    name="nama_lengkap"
                    type="text"
                    value="${esc(user.name)}"
                    required
                >
            </div>

            <div class="fld">
                <label>Email Address</label>
                <input
                    name="email"
                    type="email"
                    value="${esc(user.email)}"
                    required
                >
            </div>

            <div class="fld">
                <label>Account Status</label>
                <select name="status">
                    <option value="Aktif" ${user.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                    <option value="Nonaktif" ${user.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
                </select>
            </div>

            <div class="row" style="margin-top:20px">
                <button
                    type="button"
                    class="btn l"
                    onclick="closeM()"
                >Cancel</button>

                <button type="submit" class="btn p">
                    Save Changes
                </button>
            </div>
        </form>
    `);

    $('#editUserForm').onsubmit = async e => {
        e.preventDefault();

        const button = e.target.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = 'Saving...';

        const data = new FormData(e.target);
        data.append('id_pengguna', user.id);

        try {
            const response = await fetch('auth/update_user.php', {
                method: 'POST',
                body: data,
                credentials: 'same-origin'
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal memperbarui pengguna.');
            }

            await load();
            closeM();
            toast('Data pengguna berhasil diperbarui');
            go('users');

        } catch (error) {
            alert(error.message);
            button.disabled = false;
            button.textContent = 'Save Changes';
        }
    };
}
const shortDesc=s=>{const text=String(s||'Belum ada deskripsi.').trim().replace(/\s+/g,' ');if(text.length<=90)return text;const end=text.lastIndexOf(' ',87);return text.slice(0,end>50?end:87).replace(/[.,;:!?…]+$/,'')+'.'};
const categoryGuide=()=>modal(`<h2 style="margin-top:0">Pedoman Kategori</h2><p class="sub">Ringkasan ini mengikuti deskripsi kategori dan otomatis diperbarui saat kategori ditambahkan atau diubah.</p>${S.categories.length?S.categories.map(c=>`<div style="padding:12px 0;border-bottom:1px solid var(--g1)"><b>${esc(c.name)}</b><p class="sub" style="margin:4px 0 0">${esc(shortDesc(c.desc))}</p></div>`).join(''):'<p class="sub">Belum ada kategori yang ditambahkan.</p>'}<div style="text-align:right;margin-top:20px"><button class="btn p" onclick="closeM()">Tutup</button></div>`);
const tabs=(opts,on)=>`<div class="tabs">${opts.map(([k,l])=>`<button class="${on==k?'on':''}" onclick="F.f='${k}';F.pg=1;go(route)">${l}</button>`).join('')}</div>`;
const search=(ph)=>`<div class="s">${I('search')}<input id="q" placeholder="${ph}" value="${esc(F.q)}" oninput="F.q=this.value;F.pg=1;go(route,1)"></div>`;
const cnt=(a,s)=>a.filter(x=>x.status==s).length;
const head=(eb,t,sub,btns)=>`<div class="hd"><div><div class="eyebrow">${eb}</div><h1>${t}</h1><p class="sub">${sub}</p></div><div style="display:flex;gap:10px">${btns||''}</div></div>`;
const stat=(l,v,s,ic,x)=>`<div class="card stat ${x||''}"><div class="row"><small>${l}</small>${I(ic)}</div><b>${v}</b><span style="color:var(--mu)">${s}</span></div>`;
/* ---------- Fields ---------- */
const FU=[{k:'name',l:'Nama Lengkap'},{k:'email',l:'Email',t:'email'},{k:'status',l:'Status Akun',o:['Aktif','Nonaktif']},{k:'joined',l:'Tanggal Bergabung',t:'date',d:new Date().toISOString().slice(0,10)},{k:'habits',l:'Jumlah Kebiasaan',t:'number',d:0}];
const FC=[{k:'name',l:'Nama Kategori'},{k:'slug',l:'Slug'},{k:'icon',l:'Ikon',o:['droplet','dumbbell','flower-2','book-open','moon','wallet','users','heart','apple','brain']},{k:'status',l:'Status',o:['Aktif','Nonaktif']},{k:'desc',l:'Deskripsi',t:'area'}];
const FA=[{k:'name',l:'Nama Pencapaian'},{k:'desc',l:'Deskripsi Pencapaian',t:'area'},{k:'xp',l:'Reward XP',t:'number',d:50},{k:'icon',l:'Ikon',o:['flag','flame','droplet','flower-2','book-open','trophy','star','medal']},{k:'status',l:'Status',o:['Aktif','Nonaktif']}];
const FT=[{k:'type',l:'Jenis',o:['Kutipan Inspirasi','Artikel Wellness','Tips Kesehatan','Artikel Edukasi']},{k:'title',l:'Judul'},{k:'author',l:'Penulis'},{k:'date',l:'Tanggal',t:'date',d:new Date().toISOString().slice(0,10)},{k:'status',l:'Status',o:['Diterbitkan','Draf']},{k:'body',l:'Isi Konten',t:'area'}];
const ini=n=>n.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
/* ---------- Pages ---------- */
const hc=u=>S.habits.filter(h=>h.email==u.email).length,linkedHabits=()=>{const emails=new Set(S.users.map(u=>(u.email||'').trim().toLowerCase()).filter(Boolean));return S.habits.filter(h=>emails.has((h.email||'').trim().toLowerCase()))},nav=async r=>{F={q:'',f:'Semua',pg:1,cat:'',st:''};await load();go(r)};
const delU = async id => {
    const user = S.users.find(x => x.id == id);

    if (!user) {
        alert('Data pengguna tidak ditemukan.');
        return;
    }

    if (!confirm('Hapus akun ' + user.name + ' beserta seluruh data terkaitnya?')) {
        return;
    }

    try {
        const data = new FormData();
        data.append('id_pengguna', user.id);

        const response = await fetch('auth/delete_user.php', {
            method: 'POST',
            body: data,
            credentials: 'same-origin'
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menghapus pengguna.');
        }

        await load();

        toast('Akun pengguna berhasil dihapus');
        go('users');

    } catch (error) {
        alert(error.message);
    }
};
const earned=a=>S.user_achievements.filter(x=>x.achievementId==a.id).length,apct=a=>S.users.length?Math.round(earned(a)/S.users.length*100):0;
const acts=()=>{const l=[...S.users].sort((a,b)=>(b.joined||'')>(a.joined||'')?1:-1).slice(0,3).map(u=>['user-plus','Pengguna baru terdaftar • '+u.name,'Akun terdaftar • '+fmt(u.joined),'Sukses']).concat(S.habits.filter(h=>h.status=='Selesai').slice(0,2).map(h=>['circle-check','Target habit tercapai • '+h.user,'Menyelesaikan '+h.name,'Selesai'])).slice(0,4);return l.length?l.map(a=>`<div class="act"><div class="ic">${I(a[0])}</div><div><b>${esc(a[1])}</b><br><small>${esc(a[2])}</small></div><span class="pill">${a[3]}</span></div>`).join(''):'<div class="act"><small>Belum ada aktivitas.</small></div>'};
const P={
dashboard:()=>{const u=S.users;const L=[['users','User Management','Kelola akun, status, dan data pengguna'],['categories','Categories Management','Taksonomi kebiasaan & tag relasional'],['habits','Habits Monitoring','Pantau kepatuhan & progres harian'],['achievements','Achievement Management','Kelola lencana gamifikasi & reward'],['contents','Content Management','Kurasi kutipan harian & artikel'],['profile','Admin Profile','Lihat informasi akun administrator']],ic={users:'users',categories:'shapes',habits:'circle-check',achievements:'award',contents:'file-text',profile:'user-cog'};
 return `<div class="hero"><div style="display:flex;gap:18px;align-items:center"><div class="ic" style="width:64px;height:64px;background:#ffffff1a;color:#fff">${I('shield-user','width:30px;height:30px')}</div><div><span class="pill">${esc(String(admin.role).toUpperCase())}</span> <span class="pill">● Sesi Aktif</span><h1>${esc(admin.name)}</h1>HabitWell Executive Management Panel</div></div><div class="pill" style="padding:12px 16px;background:#ffffff1a;color:#fff">Integritas Sistem Operasional <b style="color:var(--ac)">99.98%</b></div></div>
 <div class="row"><h2 style="margin:0">Ringkasan Sistem <span class="pill">● Mode Lokal</span></h2><small>Data tersimpan di browser ini</small></div><div class="grid3" style="margin-top:14px">${stat('Total Pengguna',N(u.length),'Semua akun terdaftar','users','in')}${stat('Pengguna Aktif',N(cnt(u,'Aktif')),(u.length?Math.round(cnt(u,'Aktif')/u.length*100):0)+'% aktif','user','in')}${stat('Kebiasaan Terpantau',N(S.habits.length),'Rutinitas harian tercatat','circle-check','in')}</div>
 <h2>Pengelolaan Data</h2><p class="sub" style="margin:-8px 0 14px">Akses modul konfigurasi dan pemeliharaan master data.</p><div class="grid3">${L.map(([k,t,s])=>`<div class="card lnk" onclick="nav('${k}')"><div class="ic">${I(ic[k])}</div><div style="flex:1"><b>${t}</b><small>${s}</small></div>${I('chevron-right')}</div>`).join('')}</div>
 <h2>Aktivitas Terbaru</h2><div class="card">${acts()}</div>`},
users:()=>{const a=S.users,q=F.q.toLowerCase(),l=a.filter(u=>(F.f=='Semua'||u.status==F.f)&&((u.name||'')+(u.email||'')).toLowerCase().includes(q)),pn=Math.max(1,Math.ceil(l.length/5)),pg=Math.min(F.pg,pn),v=l.slice((pg-1)*5,pg*5),ac=cnt(a,'Aktif'),na=cnt(a,'Nonaktif'),r=x=>a.length?Math.round(x/a.length*100):0; 
return head('Direktori Anggota ● Database MySQL','Manajemen Pengguna','Kelola data pengguna yang terdaftar di HabitWell.',`<button class="btn p" onclick="addUser()">+ Add User</button> <button class="btn w" onclick="exp('users')">${I('share')} Ekspor Data</button>`)+
 `<div class="grid3">${stat('Total Pengguna Terdaftar',N(a.length),'Akun terdaftar di aplikasi','users')}${stat('Pengguna Aktif',N(ac),r(ac)+'% Rasio','circle-check')}${stat('Pengguna Nonaktif',N(na),r(na)+'% Rasio','user-x')}</div>
 <div class="card" style="margin-top:24px;padding:0"><div class="tool" style="margin:0">${search('Cari nama atau email pengguna...')}${tabs([['Semua',`Semua (${a.length})`],['Aktif',`Aktif (${ac})`],['Nonaktif',`Nonaktif (${na})`]],F.f)}</div>
 <table><tr><th>Pengguna</th><th>Status Akun</th><th>Bergabung</th><th>Kebiasaan</th><th style="text-align:right">Aksi</th></tr>${v.map(u=>`<tr><td><div class="u"><span class="av">${ini(u.name||'?')}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div></td><td><span class="pill ${u.status=='Nonaktif'?'off':''}">● ${esc(u.status||'Aktif')}</span></td><td>${fmt(u.joined)}</td><td><span class="tag">${hc(u)} Kebiasaan</span></td><td><div class="acts"><button onclick="dt('users','${u.id}')">${I('eye')} Detail</button><button class="d" onclick="delU('${u.id}')">${I('trash-2')} Hapus</button></div></td></tr>`).join('')||'<tr><td colspan=5>Belum ada pengguna terdaftar.</td></tr>'}</table>
 <div class="pg"><span>Menampilkan ${l.length?(pg-1)*5+1:0} - ${(pg-1)*5+v.length} dari <b>${N(l.length)}</b> akun pengguna terdaftar</span><span><button onclick="F.pg=Math.max(1,${pg}-1);go(route)">‹</button>${Array.from({length:pn},(_,i)=>`<button class="${i+1==pg?'on':''}" onclick="F.pg=${i+1};go(route)">${i+1}</button>`).join('')}<button onclick="F.pg=Math.min(${pn},${pg}+1);go(route)">›</button></span></div></div>`},
categories:()=>{const a=S.categories,q=F.q.toLowerCase(),l=a.filter(c=>(F.f=='Semua'||c.status==F.f)&&(c.name+c.slug+c.desc).toLowerCase().includes(q)),ac=cnt(a,'Aktif'),connected=linkedHabits();
 return head('Kategori HabitWell','Manajemen Kategori','Kelola kategori kebiasaan yang digunakan pada website HabitWell.',`<button class="btn w" onclick="exp('categories')">${I('download')} Ekspor Data</button><button class="btn p" onclick="add('categories')">+ Tambah Kategori</button>`)+
 `<div class="grid3">${stat('Total Kategori',a.length+' kategori','tersimpan di browser','shapes')}${stat('Kategori Aktif',ac+' tampil','di panel ini','badge-check')}${stat('Kebiasaan Terhubung',N(connected.length),'dari akun pengguna','network')}</div>
 <div class="ban" style="margin-top:20px"><div class="ic" style="background:#fff">${I('leaf')}</div><div style="flex:1"><b>Pedoman Pengelolaan Kategori HabitWell</b><br>Jumlah kebiasaan terhubung dihitung dari data kebiasaan milik akun pengguna yang tercatat.</div><button class="btn w" onclick="categoryGuide()">${I('book-open')} Pedoman Kategori</button></div>
 <div class="tool" style="margin-top:0">${search('Cari nama kategori, slug, atau kata kunci...')}${tabs([['Semua',`Semua (${a.length})`],['Aktif',`Aktif (${ac})`],['Nonaktif',`Nonaktif (${a.length-ac})`]],F.f)}</div>
 <div class="cards">${l.map(c=>{const count=connected.filter(h=>h.cat==c.name).length;return `<div class="card ci" style="${c.status=='Aktif'?'':'opacity:.8'}"><div class="row"><div style="display:flex;gap:12px;align-items:center"><div class="ic">${I(c.icon)}</div><div><b style="font-size:18px">${esc(c.name)}</b><br><small>slug: ${esc(c.slug)}</small></div></div><span class="pill ${c.status=='Aktif'?'':'off'}">${c.status.toUpperCase()}</span></div><div class="tag">${I('circle-check')} <b>${N(count)} kebiasaan</b> terhubung ke kluster ini</div><p>${esc(c.desc)}</p><div class="row"><button class="btn l" style="flex:1;justify-content:center" onclick="dt('categories','${c.id}')">${I('eye')} Detail</button><button class="btn l" style="flex:1;justify-content:center" onclick="ed('categories','${c.id}')">${I('pencil')} Edit</button><button class="d" style="background:0;color:var(--rd)" onclick="del('categories','${c.id}')">${I('trash-2')}</button></div></div>`}).join('')}</div>`},
habits:()=>{const q=F.q.toLowerCase(),a=S.habits,cats=S.categories.map(c=>c.name),l=a.filter(h=>(!F.cat||h.cat==F.cat)&&(!F.st||h.status==F.st)&&(h.user+h.name).toLowerCase().includes(q)),pc=h=>h.total?Math.round(h.done/h.total*100):0; 
return head('Habit Monitoring','Habits Monitoring','Pantau dan kelola data kebiasaan seluruh pengguna HabitWell.','<button class="btn p" onclick="addHabit()">+ Add Habit</button>')+
 `<div class="ban">
    <div class="ic" style="background:#fff">
        ${I('database')}
    </div>
        <div style="flex:1">
            <b>Manajemen Kebiasaan Terintegrasi</b>
            <br>
            Data kebiasaan seluruh pengguna terhubung langsung dengan database HabitWell.
            Admin dapat melihat, menambahkan, mengubah, dan menghapus data kebiasaan.
        </div>
    </div>

 <div class="grid3">${stat('Total Kebiasaan Terpantau',N(a.length),'kebiasaan aktif','list-checks')}${stat('Rata-rata Progress',(a.length?Math.round(a.reduce((s,h)=>s+pc(h),0)/a.length):0)+'%','tingkat kepatuhan','loader')}${stat('Selesai Hari Ini',N(a.filter(h=>h.status=='Selesai').length),'check-in tercatat','circle-check')}</div>
 <div class="tool">${search('Cari nama pengguna atau kebiasaan...')}<select class="l" style="padding:11px;border:0;border-radius:10px;background:var(--g1)" onchange="F.cat=this.value;go(route)"><option value="">Semua Kategori</option>${cats.map(c=>`<option${F.cat==c?' selected':''}>${c}</option>`).join('')}</select><select style="padding:11px;border:0;border-radius:10px;background:var(--g1)" onchange="F.st=this.value;go(route)"><option value="">Semua Status</option>${['Berjalan','Selesai','Belum Mulai'].map(c=>`<option${F.st==c?' selected':''}>${c}</option>`).join('')}</select><button class="btn l" onclick="F.q='';F.cat='';F.st='';go(route)">${I('filter-x')}</button></div>
 <div class="card" style="padding:0;overflow:auto"><div class="row" style="padding:18px 20px"><b>${I('activity')} Daftar Kebiasaan <span class="pill">${l.length} Kebiasaan Terpilih</span></b><small>Data tersimpan di database MySQL</small></div>
 <table><tr><th>Pengguna</th><th>Nama Kebiasaan</th><th>Kategori</th><th>Target Harian</th><th>Progress Visual</th><th>Status</th><th>Actions</th></tr>${l.map(h=>`<tr><td><div class="u"><span class="av" style="background:var(--g1);color:var(--g9)">${(h.user||'?')[0]}</span><div><b>${esc(h.user)}</b><small>${esc(h.email)}</small></div></div></td><td>${I(h.icon||'circle-check')} ${esc(h.name)}</td><td><span class="tag">${esc(h.cat)}</span></td><td>${esc(h.target)}</td><td style="min-width:170px"><div class="row"><small>${h.done?`${h.done} dari ${h.total}`:'Belum tercatat'}</small><b>${pc(h)}%</b></div><div class="bar"><i style="width:${pc(h)}%"></i></div></td>
<td><span class="pill ${h.status=='Belum Mulai'?'off':''}">● ${h.status}</span></td>
<td>
    <button class="btn l"
        onclick="dt('habits','${h.id}')">
        Detail
    </button>
</td>
</tr>`).join('')||'<tr><td colspan=7>Belum ada kebiasaan yang ditambahkan pengguna.</td></tr>'}</table></div>`},
achievements:()=>{const a=S.achievements,q=F.q.toLowerCase(),l=a.filter(x=>(F.f=='Semua'||x.status==F.f)&&(x.name||'').toLowerCase().includes(q)),ac=cnt(a,'Aktif'),na=a.length-ac;
 return head('Gamifikasi & Retensi Pengguna','Achievement Management','Kelola lencana gamifikasi dan reward XP menggunakan data lokal pada browser ini.',`<button class="btn p" onclick="add('achievements')">+ Tambah Pencapaian</button>`)+
 `<div class="grid3">${stat('Total Pencapaian',a.length+' Lencana','Tersimpan di browser ini','award')}${stat('Aktif Digunakan',ac+' Lencana','Status pencapaian aktif','circle-check')}${stat('Nonaktif / Draf',na+' Lencana','Perlu tinjauan gamifikasi','archive')}</div>
 <div class="tool">${tabs([['Semua',`Semua (${a.length})`],['Aktif',`Aktif (${ac})`],['Nonaktif',`Nonaktif (${na})`]],F.f)}${search('Cari nama pencapaian...')}</div>
 <div class="cards">${l.map(x=>`<div class="card ci"><div class="row"><div class="ic" style="width:56px;height:56px">${I(x.icon||'award','width:26px;height:26px')}</div><span><span class="pill ${x.status=='Nonaktif'?'off':''}">${esc(x.status)}</span> <span class="pill" style="background:var(--g9);color:#fff">⚡+${N(x.xp||0)} XP</span></span></div><h3>${esc(x.name)}</h3><p>${esc(x.desc)}</p><div><div class="row"><small>Diraih oleh Pengguna</small><b>${N(earned(x))} (${apct(x)}%)</b></div><div class="bar"><i style="width:${apct(x)}%"></i></div></div><div class="row"><button class="btn l" style="flex:1;justify-content:center" onclick="dt('achievements','${x.id}')">Detail</button><button style="background:0" onclick="ed('achievements','${x.id}')">${I('pencil')}</button><button style="background:0;color:var(--rd)" onclick="del('achievements','${x.id}')">${I('trash-2')}</button></div></div>`).join('')||'<div class="card">Belum ada pencapaian.</div>'}</div>
 <div class="grid2" style="grid-template-columns:2fr 1fr;margin-top:24px"><div class="card"><div class="row"><b>${I('trending-up')} Dinamika Penyelesaian Tantangan</b><span class="pill">Ringkasan Lokal</span></div><div class="chart" style="margin-top:36px">${a.map(x=>`<div data-v="${apct(x)}%" style="height:${Math.max(apct(x),4)}%"></div>`).join('')}</div></div><div class="card"><b>${I('settings')} Ekonomi XP Reward</b><p class="sub" style="margin:8px 0">Total XP pada data lokal.</p><div class="card stat in row"><div><small>Total XP Terbuka</small><b>${N(a.reduce((s,x)=>s+(x.xp||0)*earned(x),0))} XP</b></div>${I('gem')}</div></div></div>`},
contents:()=>{const a=S.contents,q=F.q.toLowerCase(),l=a.filter(x=>(F.f=='Semua'||x.status==F.f)&&x.title.toLowerCase().includes(q)),pb=cnt(a,'Diterbitkan');
 return head('Direktori Editorial > Kurasi Konten','Manajemen Konten','Kelola kurasi kutipan harian, panduan kesehatan perilaku, serta artikel wellness untuk didistribusikan ke aplikasi mobile HabitWell. Seluruh perubahan diawasi di bawah standar tinjauan medis.','<span class="pill" style="background:#fff;padding:10px 14px">ARSIP TERLINDUNGI • Retensi Dokumen Permanen Aktif</span>')+
 `<div class="grid3">${stat('Total',a.length+' Item Terdaftar','Seluruh Item','book-open')}${stat('Terbit',pb+' Di Aplikasi Mobile','Aktif Dilihat','circle-check')}${stat('Draf',a.length-pb+' Tinjauan Tim','Penyuntingan','file-pen')}</div>
 <div class="tool">${search('Cari judul artikel atau kutipan...')}${tabs([['Semua',`Semua ${a.length}`],['Diterbitkan',`Diterbitkan ${pb}`],['Draf',`Draf ${a.length-pb}`]],F.f)}<button class="btn p" onclick="add('contents')">+ Tambah Konten</button></div>
 <div class="cards c2">${l.map(x=>`<div class="card ci"><div class="row"><span><span class="pill">${x.type}</span> <span class="pill ${x.status=='Draf'?'off':''}">● ${x.status}</span></span><small>${x.status=='Draf'?'Menunggu Tinjauan Internal':I('eye')+' '+N(x.views)+' Tayangan'}</small></div><h3>${esc(x.title)}</h3><small><b>${fmt(x.date)} • ${esc(x.author)}</b></small><p>${esc(x.body)}</p><div class="row tag"><span>${I('hand')} Aksi Kuratorial</span><span><button class="btn l" onclick="dt('contents','${x.id}')">${I('eye')} Detail</button> <button class="btn w" onclick="ed('contents','${x.id}')">${I('pencil')} Edit</button></span></div></div>`).join('')||'<div class="card">Belum ada konten.</div>'}</div>
 <div class="hero" style="margin:24px 0 0;border-radius:18px"><div><b style="font-size:17px">Panduan Kurasi & Integritas Medis</b> <span class="pill" style="background:var(--ac);color:var(--g9)">PROTOKOL ISO-9001 HABITWELL</span><p style="margin-top:8px;max-width:620px;line-height:1.5">Setiap artikel wellness dan tips kebiasaan harus melewati verifikasi ahli psikologi atau klinisi kesehatan sebelum beralih status ke Diterbitkan.</p></div><button class="btn w" onclick="modal('<h2 style=margin-top:0>Dokumen Pedoman</h2><p class=sub>Artikel wajib diverifikasi ahli sebelum diterbitkan. Penghapusan konten dinonaktifkan guna menjaga rekam jejak audit.</p><button class=\\'btn p\\' onclick=closeM()>Tutup</button>')">Lihat Dokumen Pedoman</button></div>`},
profile:()=>{const a=admin;return head('Informasi Administrator','Profil Admin','Informasi akun yang sedang digunakan.')+
 `<div class="grid2" style="align-items:start"><div><div class="card"><div class="row"><span class="av" style="width:84px;height:84px;border-radius:20px;font-size:24px">${ini(a.name)}</span><span class="pill" style="background:var(--g9);color:#fff">${esc(a.role)}</span></div><h2 style="margin:16px 0 4px">${esc(a.name)} ${I('badge-check')}</h2><div class="tag" style="margin-top:14px;line-height:2.1">${[['Email Utama',a.email],['Terdaftar Sejak',fmt(a.since)]].map(r=>`<div class="row"><small>${r[0].toUpperCase()}</small><b>${esc(r[1])}</b></div>`).join('')}</div></div><div class="card" style="margin-top:20px"><div class="row"><b>${I('monitor')} Sesi Aktif Konsol</b><span class="pill">● Aktif Sekarang</span></div><div class="tag row" style="margin-top:14px"><span>${esc(navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d.]+/)?.[0]||'Browser')}</span><span>Jakarta, IDN</span></div></div></div>
 <div><div class="card"><h2 style="margin:0 0 10px">Pengaturan Akun</h2><p class="sub">Untuk menambah atau mengubah nama, email, dan kata sandi administrator, edit daftar <code>window.ADMIN_ACCOUNTS</code> di file <code>index.html</code>, lalu keluar dan masuk kembali.</p></div>
 <div class="card" style="margin-top:20px;background:#f1efe3"><div class="row"><div><b style="color:var(--rd);font-size:18px">Akhiri Sesi Administrator</b><p class="sub">Keluar dari akun ini dan kembali ke halaman login.</p></div><button class="btn d" onclick="confirmLogout()">${I('log-out')} Keluar</button></div></div></div></div>`}};
/* ---------- Actions ---------- */
const FM={users:[FU,'Pengguna'],categories:[FC,'Kategori'],achievements:[FA,'Pencapaian'],contents:[FT,'Konten']},NM={users:'name',categories:'name',achievements:'name',contents:'title'};
const add=c=>form(c,FM[c][0],null,'Tambah '+FM[c][1]);
const ed=(c,id)=>form(c,FM[c][0],S[c].find(x=>x.id==id),'Edit '+FM[c][1]);
const dt = (c, id) => {
    const o = { ...S[c].find(x => x.id == id) };

    if (!o.id) return;

    if (c === 'users') {
        modal(`
            <h2 style="margin-top:0">Detail Pengguna</h2>

            ${[
                ['Nama Lengkap', o.name],
                ['Email Address', o.email],
                ['Status Akun', o.status],
                ['Tanggal Bergabung', fmt(o.joined)]
            ].map(([k, v]) => `
                <div class="row" style="padding:10px 0;border-bottom:1px solid var(--g1)">
                    <b>${k}</b>
                    <span style="text-align:right;max-width:65%;white-space:normal;overflow-wrap:anywhere">
                    ${esc(v ?? '-')}
                    </span>
                </div>
            `).join('')}

            <div class="row" style="margin-top:20px">
                <button class="btn l" onclick="closeM()">Tutup</button>
                <button class="btn p" onclick="editUser('${o.id}')">Edit Pengguna</button>
            </div>
        `);
        return;
    }


    if (c === 'habits') {
        modal(`
            <h2 style="margin-top:0">Detail Habit</h2>

            ${[
                ['Nama Kebiasaan', o.name],
                ['Nama Pengguna', o.user],
                ['Kategori', o.cat],
                ['Deskripsi', o.desc],
                ['Target Harian', o.target + ' ' + (o.unit || '')],
                ['Frekuensi', o.frequency],
                ['Hari Aktif', o.days],
                ['Status', o.active == 1 ? 'Aktif' : 'Nonaktif'],
                ['Tanggal Dibuat', fmt(o.created)]
            ].map(([k, v]) => `
                <div style="
                    display:block;
                    width:100%;
                    max-width:100%;
                    box-sizing:border-box;
                    padding:12px 0;
                    border-bottom:1px solid var(--g1);
                ">
                    <b style="display:block;margin-bottom:6px">
                        ${k}
                    </b>
                    <div style="
                        display:block;
                        width:100%;
                        max-width:100%;
                        box-sizing:border-box;
                        white-space:normal;
                        overflow-wrap:anywhere;
                        word-break:break-word;
                        line-height:1.6;
                    ">${esc(v ?? '-')}</div>
                </div>
            `).join('')}
        <div class="row" style="margin-top:20px">
            <button class="btn l" onclick="closeM()">
                Tutup
            </button>
            
            <button class="btn l"
                style="color:#dc2626;border:1px solid #dc2626"
                onclick="deleteHabit('${o.id}')">
                Hapus Habit
            </button>

            <button class="btn p"
                onclick="editHabit('${o.id}')">
                Edit Habit
            </button>
        </div>

        `);
        return;
    }


    detail(o[NM[c]], [
        ...FM[c][0].map(f => [
            f.l,
            f.t == 'date' ? fmt(o[f.k]) : o[f.k]
        ]),
        ...(c == 'categories' ? [
            ['Kebiasaan Terhubung', linkedHabits().filter(h => h.cat == o.name).length]
        ] : []),
        ...(c == 'achievements' ? [
            ['Diraih oleh Pengguna', earned(o) + ' (' + apct(o) + '%)']
        ] : [])
    ]);
};
const exp=c=>{if(!S[c].length)return toast('Belum ada data untuk diekspor');dl(c+'.csv',[Object.keys(S[c][0]).join(','),...S[c].map(o=>Object.values(o).map(v=>`"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n'));toast('Data berhasil diekspor')};
/* ---------- Shell, router, login ---------- */
const NAV=[['dashboard','Dashboard Overview','layout-dashboard'],['users','User Management','users'],['categories','Categories Management','shapes'],['habits','Habits Monitoring','list-checks'],['achievements','Achievement Management','award'],['contents','Content Management','file-text'],['profile','Admin Profile','user-cog']];
const logo=`<img src="assets/logo.png" alt="HabitWell">`;
function go(r,keep){const prev=route;if(!keep&&r!=prev){F={q:'',f:'Semua',pg:1,cat:'',st:''}}route=r;if(!keep&&r==prev&&0)return;
 const pos=$('#q')?.selectionStart;
 $('#root').innerHTML=`<div id="app"><aside><div class="brand">${logo}<div><b>HabitWell</b><small>PANEL ADMINISTRATOR</small></div></div><nav>${NAV.map(n=>`<a href="#" class="${n[0]==r?'on':''}" onclick="nav('${n[0]}');return false">${I(n[2])} ${n[1]}</a>`).join('')}</nav><div class="me"><div><b>${esc(admin.name.split(' ').slice(0,2).join(' '))} P.</b><br>${esc(admin.role)}</div><button style="background:0" onclick="confirmLogout()">${I('log-out')}</button></div></aside>
 <div class="main"><div class="top"><span>SISTEM ADMINISTRATOR > <span style="font-weight:600">Workspace</span></span><div class="r"><span class="dot">${I('bell')}</span><div class="nm">${esc(admin.name)}<small>${esc(admin.role)}</small></div><button class="out" onclick="confirmLogout()">${I('log-out')} Keluar</button></div></div><div class="page">${P[r]()}</div></div></div>`;
 lucide.createIcons();location.hash=r;const q=$('#q');if(keep&&q){q.focus();q.setSelectionRange(pos,pos)};(keep||scrollTo(0,0))}

async function logout() {
    try {
        await fetch('auth/logout.php', {
            method: 'POST',
            credentials: 'same-origin'
        });
    } catch (error) {
        console.error('Logout error:', error);
    }

    sessionStorage.removeItem('hw');
    localStorage.removeItem('hw');

    admin = null;
    closeM();
    login();
}

function confirmLogout(){modal(`<div style="text-align:center"><div class="ic" style="margin:0 auto 14px">${I('log-out')}</div><h2 style="margin:0 0 8px">Konfirmasi Logout</h2><p class="sub" style="margin:0 auto 22px">Apakah Anda yakin ingin mengakhiri sesi administrator ini?</p><div style="display:flex;justify-content:center;gap:10px"><button type="button" class="btn l" onclick="closeM()">Batal</button><button type="button" class="btn d" onclick="logout()">${I('log-out')} Ya, Logout</button></div></div>`)}
function login(){
 $('#root').innerHTML=`<div id="login"><div class="lw"><div class="lv"><div class="lg">${logo}</div><h2>HabitWell</h2><div style="opacity:.8">Langkah Kecil, Hidup Lebih Baik.</div><span class="pill" style="background:#ffffff1a;color:#fff">${I('flower-2')} Momen Sadar Hari Ini</span><div class="ns"><div class="row"><small>● STATUS WEBSITE</small><span class="pill" style="background:#ffffff1a;color:var(--ac)">Mode Lokal</span></div><small>Aktifitas Komunitas</small><div class="row"><b style="font-size:20px">14,820 Jiwa</b><span style="color:var(--ac)">↗ +18.4%</span></div></div><small style="text-align:left;opacity:.8">${I('shield-check')} Panel administrator HabitWell<br>Data website disimpan secara lokal di browser ini.</small></div>

 <div class="rt"><span class="pill">${I('shield')} Sistem Terotentikasi & Terenkripsi</span><h1>Selamat Datang</h1><p class="sub">Silakan masuk untuk mengelola aplikasi HabitWell.</p>

 <form id="lf" style="margin-top:20px">
 <div class="row"><b>Email Administrator <span style="color:var(--rd)">*</span></b><small>Internal Domain</small></div>
 <div class="ipt">${I('at-sign')}<input id="le" type="email" placeholder="Masukkan email administrator" required></div>
 <small>Gunakan email administrator yang telah terdaftar.</small>

 <div class="row" style="margin-top:16px"><b>Kata Sandi <span style="color:var(--rd)">*</span></b><small>Minimal 8 karakter</small></div>
 <div class="ipt">${I('lock')}<input id="lp" type="password" placeholder="Masukkan kata sandi" required><span style="cursor:pointer" onclick="const i=$('#lp');i.type=i.type=='password'?'text':'password'">${I('eye')}</span></div>

 <div class="row" style="margin:14px 0"><label><input type="checkbox" id="lr"> Ingat perangkat ini</label></div>
 <div class="err" id="le2"></div>
 <button class="btn p" id="loginBtn" style="width:100%;justify-content:center;padding:16px">${I('log-in')} Masuk ke Panel Administrator</button>
 </form>

 <small class="sub" style="display:block;margin-top:18px">Gunakan akun administrator HabitWell.</small>
 </div></div></div>`;

 lucide.createIcons();

 $('#lf').onsubmit = async e => {
   e.preventDefault();

   const email = $('#le').value.trim();
   const password = $('#lp').value;
   const error = $('#le2');
   const button = $('#loginBtn');

   button.disabled = true;
   button.textContent = 'Memeriksa akun...';
   error.textContent = '';

   try {
     const data = new FormData();
     data.append('email', email);
     data.append('password', password);

     const response = await fetch('auth/login.php', {
       method: 'POST',
       body: data,
       credentials: 'same-origin'
     });

     const result = await response.json();

     if (!response.ok || !result.success) {
       error.textContent = result.message || 'Login gagal.';
       return;
     }

     admin = {
       id: String(result.admin.id),
       name: result.admin.name,
       email: result.admin.email,
       role: result.admin.role,
       since: new Date().toISOString().slice(0,10)
     };

     await seed();
     await load();

     sessionStorage.removeItem('hw');
     localStorage.removeItem('hw');

     if ($('#lr').checked) {
       localStorage.setItem('hw', admin.id);
     } else {
       sessionStorage.setItem('hw', admin.id);
     }

     go('dashboard');

   } catch (err) {
     error.textContent = 'Tidak dapat terhubung ke server. Periksa XAMPP.';
   } finally {
     button.disabled = false;
     button.innerHTML = `${I('log-in')} Masuk ke Panel Administrator`;
     lucide.createIcons();
   }
 };
}


(async () => {
    try {
        const response = await fetch('auth/check.php', {
            method: 'GET',
            credentials: 'same-origin'
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            admin = null;
            login();
            return;
        }

        admin = {
            id: String(result.admin.id),
            name: result.admin.name,
            email: result.admin.email,
            role: result.admin.role
        };

        await seed();
        await load();

        go(
            P[location.hash.slice(1)]
                ? location.hash.slice(1)
                : 'dashboard'
        );

    
} catch (error) {
    console.error('HABITWELL ERROR:', error);

    $('#root').innerHTML =
        '<p style="padding:40px">Terjadi kesalahan: ' +
        error.message +
        '</p>';
}
})();
