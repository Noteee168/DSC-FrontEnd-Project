// Menentukan nilai awal
let nilaiSekarang = 0;
// Mengambil elemen dari HTML agar bisa ditambah ke tampilan 
const display = document.getElementById("angka-display");
// Mengambil elemen dari tombol untuk proses
const btn = document.getElementById("btn-tambah");
btn.addEventListener("click",function() {
    nilaiSekarang = nilaiSekarang + 1;
    display.innerText = nilaiSekarang;

    if (nilaiSekarang >= 5)  {
        display.style.backgroundColor = "red";
        display.style.color = "white";
    }if (nilaiSekarang >= 10) {
        display.style.backgroundColor = "green";
        display.style.color = "white";
    }
})
