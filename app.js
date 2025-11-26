var loginBox = document.getElementById("loginBox");
var signupBox = document.getElementById("signupBox");
var main = document.getElementById("main");
var postsDiv = document.getElementById("posts");
var homeSection = document.getElementById("homeSection");
var dashboardSection = document.getElementById("dashboardSection");
var usernameInp1 = document.getElementById("usernameInp1");
var passwordInp1 = document.getElementById("passwordInp1");
var usernameInp2 = document.getElementById("usernameInp2");
var passwordInp2 = document.getElementById("passwordInp2");
var createPostBox = document.getElementById("createPostBox");


window.onload = () => {

    homeSection.style.display = "block";
    dashboardSection.style.display = "none";

    if(localStorage.getItem("loggedInUser")){
        main.style.display = "block";
        renderPosts();
    }else{
        loginBox.style.display = "flex";
    }
};

function handleSignup(e){
    e.preventDefault();

    var username = usernameInp2.value;
    var password = passwordInp2.value;

    var users = JSON.parse(localStorage.getItem("users") || "{}");

    if(users[username]){
        alert("Username already exists");
        return;
    }

    users[username] = password;
    localStorage.setItem("users", JSON.stringify(users));

    showLoginPage();
}

function handleLogin(e){
    e.preventDefault();

    var username = usernameInp1.value;
    var password = passwordInp1.value;

    var users = JSON.parse(localStorage.getItem("users") || "{}");

    if(!users[username] || users[username] !== password){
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

    var title = document.getElementById("title").value;
    var file = document.getElementById("file").files[0];

    var reader = new FileReader();
    reader.onload = function(event){
        var posts = JSON.parse(localStorage.getItem("posts") || "[]");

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

    var posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.map(p => ({ ...p, id: Number(p.id) })); 

    var post = posts.find(p => p.id === postId);
    if(!post) return; 

    post.likes++;
    localStorage.setItem("posts", JSON.stringify(posts));

    renderPosts();
}

function deletePost(id){
    var posts = JSON.parse(localStorage.getItem("posts") || "[]");
    posts = posts.filter(p => p.id !== id);
    localStorage.setItem("posts", JSON.stringify(posts));

    renderPosts();
    renderMyPosts();
}

function renderPosts(){
    var posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.map(p => ({ ...p, id: Number(p.id) }));

    var user = localStorage.getItem("loggedInUser");

    var search = document.getElementById("searchInput").value.toLowerCase();
    var sortType = document.getElementById("sortSelect").value;

    posts = posts.filter(p => p.title.toLowerCase().includes(search));

    if(sortType === "new") posts.sort((a,b)=>b.time - a.time);
    if(sortType === "old") posts.sort((a,b)=>a.time - b.time);
    if(sortType === "liked") posts.sort((a,b)=>b.likes - a.likes);
    if(sortType === "mine") posts = posts.filter(p => p.username === user);

    postsDiv.innerHTML = "";

    posts.forEach(p => {
        var div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <h3>${p.title}</h3>
            <p><b>@${p.username}</b></p>
            <img src="${p.image}">
            <div class="postActions">
                <span class="likeBtn" onclick="toggleLike(${p.id})">❤️ ${p.likes}</span>
                ${p.username === user ? `<span class="deleteBtn" onclick="deletePost(${p.id})">🗑 Delete</span>` : ""}
            </div>
        `;
        postsDiv.appendChild(div);
    });
}

function renderMyPosts(){
    var user = localStorage.getItem("loggedInUser");
    var posts = JSON.parse(localStorage.getItem("posts") || "[]");

    posts = posts.filter(p => p.username === user);

    var box = document.getElementById("myPosts");
    box.innerHTML = "";

    posts.forEach(p => {
        var div = document.createElement("div");
        div.className = "post";
        div.innerHTML = `
            <h3>${p.title}</h3>
            <img src="${p.image}">
            <div class="postActions">
                <span class="deleteBtn" onclick="deletePost(${p.id})">🗑 Delete</span>
            </div>
        `;
        box.appendChild(div);
    });
}


