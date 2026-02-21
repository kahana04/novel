// ===== データ =====
let novels = JSON.parse(localStorage.getItem("novels") || "[]");
let characters = JSON.parse(localStorage.getItem("characters") || "[]");

let currentIndex = null;
let currentPage = 0;
let editingNovelIndex = null;
let editingCharId = null;

/* =====================
   小説一覧
===================== */
function renderList() {
    const div = document.getElementById("novels");
    if (!div) return;
    div.innerHTML = "";

    novels.forEach((n, i) => {
        const d = document.createElement("div");
        d.className = "novel";
        d.innerHTML = `
      <b>${n.title}</b>
      <button onclick="event.stopPropagation();editNovel(${i})">編集</button>
      <button onclick="event.stopPropagation();deleteNovel(${i})">削除</button>
    `;
        d.onclick = () => location.href = `novel.html?i=${i}`;
        div.appendChild(d);
    });
}

function deleteNovel(i) {
    if (!confirm("削除しますか？")) return;
    novels.splice(i, 1);
    localStorage.setItem("novels", JSON.stringify(novels));
    renderList();
}

function editNovel(i) {
    location.href = `novel_post.html?edit=${i}`;
}

/* =====================
   投稿
===================== */
function addPage(text = "") {
    const t = document.createElement("textarea");
    t.value = text;
    t.placeholder = "本文";
    pages.appendChild(t);
}

function saveNovel() {
    const title = document.getElementById("title").value.trim();
    if (!title) return alert("タイトル必須");

    const pagesData = [...document.querySelectorAll("#pages textarea")]
        .map(t => t.value.trim()).filter(Boolean);

    const data = { title, pages: pagesData };

    if (editingNovelIndex !== null) novels[editingNovelIndex] = data;
    else novels.unshift(data);

    localStorage.setItem("novels", JSON.stringify(novels));
    location.href = "index.html";
}

function loadEdit() {
    const p = new URLSearchParams(location.search);
    editingNovelIndex = Number(p.get("edit"));
    if (isNaN(editingNovelIndex)) return;

    const n = novels[editingNovelIndex];
    title.value = n.title;
    n.pages.forEach(p => addPage(p));
}

/* =====================
   本文
===================== */
function loadNovel() {
    const p = new URLSearchParams(location.search);
    currentIndex = Number(p.get("i"));
    if (isNaN(currentIndex)) return;
    renderNovel();
}

function renderNovel() {
    const n = novels[currentIndex];
    novelTitle.innerText = n.title;
    novelBody.innerText = n.pages[currentPage];
    pageInfo.innerText = `${currentPage + 1}/${n.pages.length}`;
}

function nextPage() {
    if (currentPage < novels[currentIndex].pages.length - 1) {
        currentPage++;
        renderNovel();
    }
}
function prevPage() {
    if (currentPage > 0) {
        currentPage--;
        renderNovel();
    }
}

/* =====================
   登場人物
===================== */
function saveCharacter() {
    const charName = document.getElementById("charName");
    const charDesc = document.getElementById("charDesc");
    const charPreview = document.getElementById("charPreview");

    if (!charName || !charDesc) return;
    const name = charName.value.trim();
    if (!name) return alert("名前必須");

    const data = {
        id: editingCharId ?? Date.now(),
        name,
        desc: charDesc.value,
        img: charPreview ? charPreview.src : ""  // プレビュー画像を保存
    };

    if (editingCharId != null) {
        const i = characters.findIndex(c => c.id === editingCharId);
        characters[i] = data;
    } else {
        characters.push(data);
    }

    localStorage.setItem("characters", JSON.stringify(characters));

    // 入力欄クリア
    charName.value = "";
    charDesc.value = "";
    if (charPreview) {
        charPreview.src = "";
        charPreview.style.display = "none";
    }

    renderCharacterHome();
    renderCharacterList();
}

// 画像プレビュー表示
const charImageInput = document.getElementById("charImage");
const charPreviewImg = document.getElementById("charPreview");
if (charImageInput && charPreviewImg) {
    charImageInput.addEventListener("change", () => {
        const file = charImageInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            charPreviewImg.src = e.target.result;
            charPreviewImg.style.display = "block";
        };
        reader.readAsDataURL(file); // base64に変換して表示・保存
    });
}

function renderCharacterHome() {
    const div = document.getElementById("characterHome");
    if (!div) return;
    div.innerHTML = "";
    characters.forEach(c => {
        const charDiv = document.createElement("div");
        charDiv.innerHTML = `
            <img src="${c.img}" style="width:50px; height:50px; border-radius:5px;">
            <b>${c.name}</b>
            <p>${c.desc}</p>
            <button onclick="deleteCharacter(${c.id})">削除</button>
            <hr>
        `;
        div.appendChild(charDiv);
    });
}

function renderCharacterList() {
    const div = document.getElementById("characterList");
    if (!div) return;
    div.innerHTML = "";
    characters.forEach(c => {
        const charDiv = document.createElement("div");
        charDiv.innerHTML = `
            <img src="${c.img}" style="width:50px; height:50px; border-radius:5px;">
            <b>${c.name}</b>
            <p>${c.desc}</p>
            <hr>
        `;
        div.appendChild(charDiv);
    });
}
/* =====================
   初期処理
===================== */
renderList();
renderCharacterList();
renderCharacterHome();
if (typeof pages !== "undefined") addPage();
loadEdit();
loadNovel();
