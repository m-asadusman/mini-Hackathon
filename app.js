const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");
const main = document.getElementById("main");
const postsDiv = document.getElementById("posts");
const homeSection = document.getElementById("homeSection");
const dashboardSection = document.getElementById("dashboardSection");

window.onload = () => {

    homeSection.style.display = "block";
    dashboardSection.style.display = "none";

    if (localStorage.getItem("loggedInUser")) {
        main.style.display = "block";
        renderPosts();
    } else {
        loginBox.style.display = "flex";
    }
};

function handleSignup(e){
    e.preventDefault();

    const username = usernameInp2.value;
    const password = passwordInp2.value;

    let users = JSON.parse(localStorage.getItem("users") || "{}");

    if (users[username]) {
        alert("Username already exists");
        return;
    }

    users[username] = password;
    localStorage.setItem("users", JSON.stringify(users));

    showLoginPage();
}

function handleLogin(e){
    e.preventDefault();

    const username = usernameInp1.value;
    const password = passwordInp1.value;

    let users = JSON.parse(localStorage.getItem("users") || "{}");

    if (!users[username] || users[username] !== password) {
        alert("Invalid username or password");
        return;
    }

    localStorage.setItem("loggedInUser", username);

    loginBox.style.display = "none";
    main.style.display = "block";

    renderPosts();
}

function logout(){
    localStorage.removeItem("loggedInUser");
    main.style.display = "none";
    signupBox.style.display = "none";
    loginBox.style.display = "flex";
}

function showSignupPage(){
    signupBox.style.display = "flex";
    loginBox.style.display = "none";
}

function showLoginPage(){
    loginBox.style.display = "flex";
    signupBox.style.display = "none";
}

function showHome(){
    homeSection.style.display = "block";
    dashboardSection.style.display = "none";
    renderPosts();
}

function showDashboard(){
    dashboardSection.style.display = "block";
    homeSection.style.display = "none";
    renderMyPosts();
}

function createPost(e){
    e.preventDefault();

    const title = document.getElementById("title").value;
    const file = document.getElementById("file").files[0];

    let reader = new FileReader();
    reader.onload = function(event){
        let posts = JSON.parse(localStorage.getItem("posts") || "[]");

        posts.push({
            id: Date.now(),
            username: localStorage.getItem("loggedInUser"),
            title,
            image: event.target.result,
            likes: 0,
            time: Date.now()
        });

        localStorage.setItem("posts", JSON.stringify(posts));

        createPostBox.reset();
        showHome();
    };

    reader.readAsDataURL(file);
}

function toggleLike(postId){
    postId = Number(postId); 

    let posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.map(p => ({ ...p, id: Number(p.id) })); 

    let post = posts.find(p => p.id === postId);
    if (!post) return; 

    post.likes++;
    localStorage.setItem("posts", JSON.stringify(posts));

    renderPosts();
}

function deletePost(id){
    let posts = JSON.parse(localStorage.getItem("posts") || "[]");
    posts = posts.filter(p => p.id !== id);
    localStorage.setItem("posts", JSON.stringify(posts));

    renderPosts();
    renderMyPosts();
}

function renderPosts(){
    let posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.map(p => ({ ...p, id: Number(p.id) })); // FIXED

    const user = localStorage.getItem("loggedInUser");

    const search = document.getElementById("searchInput").value.toLowerCase();
    const sortType = document.getElementById("sortSelect").value;

    posts = posts.filter(p => p.title.toLowerCase().includes(search));

    if (sortType === "new") posts.sort((a,b)=>b.time - a.time);
    if (sortType === "old") posts.sort((a,b)=>a.time - b.time);
    if (sortType === "liked") posts.sort((a,b)=>b.likes - a.likes);
    if (sortType === "mine") posts = posts.filter(p => p.username === user);

    postsDiv.innerHTML = "";

    posts.forEach(p => {
        let div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <h3>${p.title}</h3>
            <p><b>@${p.username}</b></p>
            <img src="${p.image}">
            <div class="post-actions">
                <span class="like-btn" onclick="toggleLike(${p.id})">❤️ ${p.likes}</span>
                ${p.username === user ? `<span class="delete-btn" onclick="deletePost(${p.id})">🗑 Delete</span>` : ""}
            </div>
        `;
        postsDiv.appendChild(div);
    });
}

function renderMyPosts(){
    const user = localStorage.getItem("loggedInUser");
    let posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.filter(p => p.username === user);

    const box = document.getElementById("myPosts");
    box.innerHTML = "";

    posts.forEach(p => {
        let div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <h3>${p.title}</h3>
            <img src="${p.image}">
            <div class="post-actions">
                <span class="delete-btn" onclick="deletePost(${p.id})">🗑 Delete</span>
            </div>
        `;
        box.appendChild(div);
    });
}
