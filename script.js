console.log("DailyBoard siap digunakan");

const app = document.getElementById("app");

const tombolDarkMode = document.createElement("button");
tombolDarkMode.textContent = "Dark Mode";
tombolDarkMode.style.marginBottom = "14px";
app.appendChild(tombolDarkMode);

let modeGelap = 
localStorage.getItem("modeGelap") === "true";

function terapkanMode() {
    document.documentElement.classList.toggle(
        "dark-mode",
        modeGelap
    );

    document.body.classList.toggle(
        "dark-mode",
        modeGelap
    );

    if (modeGelap) {
        tombolDarkMode.textContent = "Mode Cerah";
    } else {
        tombolDarkMode.textContent = "Mode Gelap";
    }
}

tombolDarkMode.addEventListener("click", function (){
    modeGelap = !modeGelap;
    localStorage.setItem(
        "modeGelap",
        modeGelap
    );
    terapkanMode();
});
terapkanMode();

const loading = document.createElement("p");
loading.id = "loading";
loading.textContent = "sabar lagi dimuat widgetnya...";
app.appendChild(loading);

const judul = document.createElement("h2");
judul.textContent = "selamat datang di DailyBoard!";
app.appendChild(judul);

const sectionTugas = document.createElement("section");
sectionTugas.id = "section-tugas";
const judulTugas = document.createElement("h3");
judulTugas.textContent = "Tugas";
sectionTugas.appendChild(judulTugas);

const inputTugas = document.createElement("input");
inputTugas.type = "text";
inputTugas.placeholder = "Nama Tugas";

const inputPencarian = document.createElement("input");
inputPencarian.type = "search";
inputPencarian.placeholder = "cari tugas...";
inputPencarian.style.marginLeft = "10px";

const tombolTambah = document.createElement("button");
tombolTambah.textContent = "Tambah";

sectionTugas.appendChild(inputTugas);
sectionTugas.appendChild(inputPencarian);
sectionTugas.appendChild(tombolTambah);

let daftarTugas = JSON.parse(
    localStorage.getItem("daftarTugas")   
) || [
    {
    nama: "matematika",
    selesai: false
    },
    {
    nama: "olahraga",
    selesai: false
    },
];

function simpanTugas() {
    localStorage.setItem(
        "daftarTugas",
        JSON.stringify(daftarTugas)
    );
}

let filterAktif ="semua";
const container = document.createElement("div");
const tombolsemua = document.createElement("button");
tombolsemua.textContent = "semua";

const tombolSelesai = document.createElement("button");
tombolSelesai.textContent = "selesai";

const tombolBelumSelesai = document.createElement("button");
tombolBelumSelesai.textContent = "Belum Selesai";

container.appendChild(tombolsemua);
container.appendChild(tombolSelesai);
container.appendChild(tombolBelumSelesai);
 
sectionTugas.appendChild(container);

const listTugas = document.createElement("ul");
sectionTugas.appendChild(listTugas);

let kataPencarian = "";
let indexTugasDiseret = null;

function render(){
    listTugas.innerHTML = "";
    daftarTugas.forEach(function(tugas, index){

        if (
            kataPencarian !== "" &&
            !tugas.nama
            .toLowerCase()
            .includes(kataPencarian.toLowerCase())
        ) {
            return;
        }

        if (
            filterAktif === "selesai" &&
            !tugas.selesai
        ){
            return;
        }
        if (
            filterAktif === "belum selesai" &&
            tugas.selesai
        ){
            return;
        }

        const li = document.createElement("li");
        li.draggable = true;
        li.dataset.index = index;
        li.style.cursor = "grab";
        li.style.marginBottom = "8px"
        li.style.padding = "6px";

        const teksTugas = document.createElement("span");
        teksTugas.textContent = tugas.nama;

        if (tugas.selesai){
            teksTugas.style.textDecoration = "line-through";
            teksTugas.style.color = "grey";
        }

        teksTugas.addEventListener(
            "dblclick",
            function(){
                editTugas(index);
            }
        );
        
        const tombolStatus = document.createElement("button");
        if (tugas.selesai){
            tombolStatus.textContent = "Batalkan";
        } else {
            tombolStatus.textContent = "selesai";
        }
        tombolStatus.style.marginLeft = "14px";
        tombolStatus.addEventListener("click", function(){
            ubahStatus(index);
        }
    );

        const tombolHapus =
            document.createElement("button");
        tombolHapus.textContent = "Hapus";
        tombolHapus.style.marginLeft = "14px";
        tombolHapus.addEventListener("click", function(){
            hapusTugas(index);
        }
    );

        li.appendChild(teksTugas);
        li.appendChild(tombolStatus);
        li.appendChild(tombolHapus);
        
        li.addEventListener(
            "dragstart",
            function (event){
                indexTugasDiseret = index;
                li.style.opacity = "0.5";
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData(
                    "text/plain",
                    index
                );
            }
        );
        li.addEventListener("dragend", 
            function () {
                indexTugasDiseret = null;
                li.style.opacity = "1";
            }
        );
        li.addEventListener("dragover",
            function (event) {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                li.style.backgroundColor = "#f1f3fd";
            }
        );
        li.addEventListener("dragleave",
            function (){
                li.style.backgroundColor = "";
            }
        );
        li.addEventListener("drop",
            function (event) {
                event.preventDefault();
                li.style.backgroundColor = "";
                const indexTujuan = Number(li.dataset.index);

                if (
                    indexTugasDiseret === null ||
                    indexTugasDiseret === indexTujuan
                ){
                    return;
                }
                const tugasDipindahkan = 
                    daftarTugas[indexTugasDiseret];
                    daftarTugas.splice(
                        indexTugasDiseret,
                        1
                    );
                    let posisiBaru = indexTujuan;
                    if (indexTugasDiseret < indexTujuan) {
                        posisiBaru--;
                    }
                    daftarTugas.splice(
                        posisiBaru,
                        0,
                        tugasDipindahkan
                    );
                    simpanTugas();
                    render();
            }
        );
        listTugas.appendChild(li);
    });
}

 inputPencarian.addEventListener(
            "input",
            function () {
                kataPencarian = inputPencarian.value.trim();
                render();
            }
        );


function editTugas(index){
    const namaBaru = prompt(
        "Ubah nama tugas:",
        daftarTugas[index].nama
    );
    if (namaBaru === null){
        return;
    }
    if (namaBaru.trim() === ""){
        alert("Nama tugas tidak boleh kosong!");
        return;
    }
    daftarTugas[index].nama = namaBaru.trim();
    simpanTugas();
    render();
}

function tambahTugas(nama){
    if (nama.trim() === "") {
        return;
    }
    daftarTugas.push({
        nama: nama.trim(),
        selesai: false
    });
    simpanTugas();
    render();
}

tombolTambah.addEventListener("click", function(){
    const namaTugas = inputTugas.value;
    tambahTugas(namaTugas);
    inputTugas.value = "";
});

function ubahStatus(index){
    daftarTugas[index].selesai =
        !daftarTugas[index].selesai;
        simpanTugas();
    render();
}

function hapusTugas(index){
    daftarTugas.splice(index, 1);
    simpanTugas();
     render();
}

tombolsemua.addEventListener("click", function(){
    filterAktif = "semua";
    render();
});

tombolSelesai.addEventListener("click", function(){
    filterAktif = "selesai";
    render();
});

tombolBelumSelesai.addEventListener("click", function(){
    filterAktif = "belum selesai";
    render();
});

app.appendChild(sectionTugas);

const sectionCatatan = document.createElement("section");
sectionCatatan.id = "section-catatan";
const judulCatatan = document.createElement("h3");
judulCatatan.textContent = "Catatan";
sectionCatatan.appendChild(judulCatatan);

const textareaCatatan = document.createElement("textarea");
textareaCatatan.placeholder = "tulis catatan....";
textareaCatatan.rows = 4; 
const tombolTambahCatatan = document.createElement("button");
tombolTambahCatatan.textContent = "Tambah catatan";

sectionCatatan.appendChild(textareaCatatan);
sectionCatatan.appendChild(tombolTambahCatatan);

const containerCatatan = document.createElement("div");
containerCatatan.id = "container-Catatan";
sectionCatatan.appendChild(containerCatatan);

let daftarCatatan = JSON.parse(
    localStorage.getItem("daftarCatatan")
) || [];

function simpanCatatan(){
    localStorage.setItem(
        "daftarCatatan",
        JSON.stringify(daftarCatatan)
    );
}

function renderCatatan(){
    containerCatatan.innerHTML = "";
    daftarCatatan.forEach(function(catatan, index){
        const kartu = document.createElement("div");
        kartu.className = "kartu-catatan";
        const isiCatatan = document.createElement("p");
        isiCatatan.textContent = catatan;

        isiCatatan.addEventListener(
            "dblclick",
            function(){
                editCatatan(index);
            }
        );

        function editCatatan(index){
            const isiBaru = prompt(
                "ubah catatan:",
                daftarCatatan[index]
            );
            if (isiBaru === null){
                return;
            }
            if (isiBaru.trim() === ""){
                alert("Catatan tidak boleh kosong!");
                return;
            }
            daftarCatatan[index] = isiBaru.trim();
            simpanCatatan();
            renderCatatan();
        }

        const tombolhapusCatatan = 
            document.createElement("button");
        tombolhapusCatatan.textContent = "Hapus";
        
        tombolhapusCatatan.addEventListener(
            "click",
            function(){
                hapusCatatan(index);
            }
        );
        kartu.appendChild(isiCatatan);
        kartu.appendChild(tombolhapusCatatan);
        containerCatatan.appendChild(kartu);
    });
}

function tambahCatatan(isi){
    if (isi.trim() === ""){
        return;
    }
    daftarCatatan.push(isi.trim());
    simpanCatatan();
    renderCatatan();
}
 
tombolTambahCatatan.addEventListener(
    "click",
    function(){
    const isi = textareaCatatan.value;
    tambahCatatan(isi);
    textareaCatatan.value = "";
    }
);

function hapusCatatan(index){
    daftarCatatan.splice(index, 1);
    simpanCatatan();
    renderCatatan();
}

app.appendChild(sectionCatatan);

const sectionCuaca = document.createElement("section");
sectionCuaca.id = "section-cuaca";
const judulCuaca = document.createElement("h3");
judulCuaca.textContent = "Cuaca hari ini";
sectionCuaca.appendChild(judulCuaca);

const inputKota = document.createElement("input");
inputKota.type = "text";
inputKota.placeholder = "Masukan nama kota";
inputKota.value = "Jakarta";
const tombolCekCuaca = document.createElement("button");
tombolCekCuaca.textContent = "Cek Cuaca";

sectionCuaca.appendChild(inputKota);
sectionCuaca.appendChild(tombolCekCuaca);

const containerCuaca = document.createElement("div");
containerCuaca.id = "container-cuaca";
sectionCuaca.appendChild(containerCuaca);
const pesanCuaca = document.createElement("p");
pesanCuaca.textContent = "Memuat cuaca...";
containerCuaca.appendChild(pesanCuaca);

app.appendChild(sectionCuaca);


async function ambilCuaca(namaKota) {
    if (namaKota.trim() === "") {
        pesanCuaca.textContent = "Nama kota tidak boleh kosong.";
        return;
    }

    pesanCuaca.textContent = "Memuat data cuaca...";
    tombolCekCuaca.disabled = true;

    try {
        // 1. Cari koordinat kota
        const urlGeocoding =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
                namaKota
            )}&count=1&language=id&format=json`;

        const responseGeocoding = await fetch(urlGeocoding);

        if (!responseGeocoding.ok) {
            throw new Error("Gagal mencari kota.");
        }

        const dataGeocoding = await responseGeocoding.json();

        if (
            !dataGeocoding.results ||
            dataGeocoding.results.length === 0
        ) {
            throw new Error("Kota tidak ditemukan.");
        }

        const lokasi = dataGeocoding.results[0];

        const latitude = lokasi.latitude;
        const longitude = lokasi.longitude;

        // 2. Ambil data cuaca
        const urlCuaca =
             `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
        const responseCuaca = await fetch(urlCuaca);

        if (!responseCuaca.ok) {
            throw new Error("Data cuaca tidak tersedia.");
        }

        const dataCuaca = await responseCuaca.json();
        const cuaca = dataCuaca.current;

        let kondisiCuaca = "Tidak diketahui";
        const kode = cuaca.weather_code;

        if (kode === 0) {
            kondisiCuaca = "Cerah";
        } else if (
            kode === 1 ||
            kode === 2 ||
            kode === 3
        ) {
            kondisiCuaca = "Berawan";
        } else if (
            kode === 45 ||
            kode === 48
        ) {
            kondisiCuaca = "Berkabut";
        } else if (
            kode >= 51 &&
            kode <= 57
        ) {
            kondisiCuaca = "Gerimis";
        } else if (
            kode >= 61 &&
            kode <= 67
        ) {
            kondisiCuaca = "Hujan";
        } else if (
            kode >= 80 &&
            kode <= 82
        ) {
            kondisiCuaca = "Hujan deras";
        } else if (kode >= 95) {
            kondisiCuaca = "Badai petir";
        }

        // 3. Tampilkan hasil
        containerCuaca.innerHTML = "";

        const namaLokasi = document.createElement("h4");
        namaLokasi.textContent =
            `${lokasi.name}, ${lokasi.country}`;

        const kondisi = document.createElement("p");
        kondisi.textContent =
            `Kondisi: ${kondisiCuaca}`;

        const suhu = document.createElement("p");
        suhu.textContent =
            `Suhu: ${cuaca.temperature_2m} °C`;

        const kelembapan = document.createElement("p");
        kelembapan.textContent =
            `Kelembapan: ${cuaca.relative_humidity_2m}%`;

        const angin = document.createElement("p");
        angin.textContent =
            `Kecepatan angin: ${cuaca.wind_speed_10m} km/jam`;

        containerCuaca.appendChild(namaLokasi);
        containerCuaca.appendChild(kondisi);
        containerCuaca.appendChild(suhu);
        containerCuaca.appendChild(kelembapan);
        containerCuaca.appendChild(angin);

    } catch (error) {
        console.error("Error cuaca:", error);

        containerCuaca.innerHTML = "";

        const pesanError = document.createElement("p");
        pesanError.style.color = "red";
        pesanError.textContent =
            `Gagal memuat cuaca: ${error.message}`;

        containerCuaca.appendChild(pesanError);

        throw error;

    } finally {
        tombolCekCuaca.disabled = false;
    }
}


tombolCekCuaca.addEventListener(
    "click",
    function () {
        ambilCuaca(inputKota.value);
    }
);

const sectionKutipan = document.createElement("section");
sectionKutipan.id = "section-kutipan";

const judulkutipan = document.createElement("h3");
judulkutipan.textContent = "Kutipan Hari ini";
sectionKutipan.appendChild(judulkutipan);

const containerKutipan = document.createElement("div");
containerKutipan.id = "container-kutipan";

const tekskutipan = document.createElement("p");
tekskutipan.textContent = "Memuat kutipan...";

const penuliskutipan = document.createElement("p");
penuliskutipan.textContent = "";

containerKutipan.appendChild(tekskutipan);
containerKutipan.appendChild(penuliskutipan);

sectionKutipan.appendChild(containerKutipan);

const atribusikutipan = document.createElement("small");
atribusikutipan.textContent =
    "Kutipan disediakan oleh ZenQuotes API.";

sectionKutipan.appendChild(atribusikutipan);

app.appendChild(sectionKutipan);


async function ambilKutipanHariIni() {
    try {
        tekskutipan.textContent = "Memuat kutipan...";
        penuliskutipan.textContent = "";

        const response = await fetch(
            "https://zenquotes.io/api/random"
        );

        if (!response.ok) {
            throw new Error(
                "Gagal menghubungi server API."
            );
        }

        const data = await response.json();

        if (
            !Array.isArray(data) ||
            data.length === 0 ||
            !data[0].q
        ) {
            throw new Error(
                "Data kutipan tidak valid."
            );
        }

        // Tampilkan kutipan
        tekskutipan.textContent =
            `"${data[0].q}"`;

        // Tampilkan penulis
        penuliskutipan.textContent =
            `— ${data[0].a}`;

    } catch (error) {
        console.error(
            "Gagal memuat kutipan:",
            error
        );

        tekskutipan.textContent =
            "Maaf, kutipan hari ini gagal dimuat.";

        penuliskutipan.textContent = "";

        throw error;
    }
}

render();
renderCatatan();
async function muatWidgetHariIni(){
    loading.style.display = "block";
    loading.textContent = "Memuat cuaca dan kutipan...";
    try{
        await Promise.all([
            ambilCuaca(inputKota.value),
            ambilKutipanHariIni()
        ]);
        loading.textContent = "yeay semua widget berhasil dimuat";
    }catch (error){
        console.error(
            "yahh sebagian widget gagal dimuat",
            error
        );
        loading.textContent = "Beberapa widget gagal dimuat";
    } finally{
        setTimeout(function(){
            loading.style.display = "none";
        }, 1000);
    }
}
muatWidgetHariIni();
