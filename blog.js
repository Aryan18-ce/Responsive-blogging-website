document.addEventListener("DOMContentLoaded", function () {
  const createForm = document.getElementById("create-form");
  const blogList = document.getElementById("blog-list");
  const viewBlog = document.getElementById("view-blog");
  const commentList = document.getElementById("comment-list");

  let selectedBlogIndex = null;

  // Load blogs from localStorage
  function getBlogs() {
    return JSON.parse(localStorage.getItem("blogs")) || [];
  }

  // Save blogs to localStorage
  function saveBlogs(blogs) {
    localStorage.setItem("blogs", JSON.stringify(blogs));
  }

  // Display all blogs
  function displayBlogs() {
    const blogs = getBlogs();
    blogList.innerHTML = "";

    if (blogs.length === 0) {
      blogList.innerHTML = "<p>No blogs yet. Create one!</p>";
      return;
    }

    blogs.forEach((blog, index) => {
      const blogCard = document.createElement("div");
      blogCard.classList.add("blog-card");
      blogCard.innerHTML = `
        <img src="${blog.image || 'placeholder.jpg'}" alt="${blog.title}" style="width:100%; height:150px; object-fit:cover;">
        <h3>${blog.title}</h3>
        <p>${blog.content.substring(0, 80)}...</p>
        <small>By ${blog.author} on ${blog.date}</small>
        <button onclick="viewBlogDetails(${index})">Read More</button>
      `;
      blogList.appendChild(blogCard);
    });
  }

  // Handle blog creation
  createForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const imageFile = document.getElementById("image").files[0];
    const content = document.getElementById("content").value.trim();
    const author = document.getElementById("author").value.trim();

    if (!title || !content || !author) {
      alert("Please fill all required fields.");
      return;
    }

    const newBlog = {
      title,
      content,
      author,
      date: new Date().toLocaleString(),
      likes: 0,
      comments: []
    };

    if (imageFile) {
      const reader = new FileReader();
      reader.onload = function (event) {
        newBlog.image = event.target.result;
        saveNewBlog(newBlog);
      };
      reader.readAsDataURL(imageFile);
    } else {
      newBlog.image = null;
      saveNewBlog(newBlog);
    }
  });

  function saveNewBlog(blog) {
    const blogs = getBlogs();
    blogs.push(blog);
    saveBlogs(blogs);
    createForm.reset();
    displayBlogs();
    alert("Blog posted successfully!");
  }

  // View blog details
  window.viewBlogDetails = function (index) {
    selectedBlogIndex = index;
    const blog = getBlogs()[index];

    viewBlog.innerHTML = `
      <h3>${blog.title}</h3>
      <img src="${blog.image || 'placeholder.jpg'}" alt="${blog.title}" style="width:100%; height:200px; object-fit:cover;">
      <p>${blog.content}</p>
      <small>By ${blog.author} on ${blog.date}</small>
      <p>Likes: ${blog.likes}</p>
    `;

    // Load comments
    commentList.innerHTML = "";
    blog.comments.forEach(c => {
      const li = document.createElement("li");
      li.textContent = c;
      commentList.appendChild(li);
    });
  };

  // Like blog
  window.likeBlog = function () {
    if (selectedBlogIndex === null) return;
    const blogs = getBlogs();
    blogs[selectedBlogIndex].likes += 1;
    saveBlogs(blogs);
    viewBlogDetails(selectedBlogIndex);
  };

  // Share blog
  window.shareBlog = function () {
    if (selectedBlogIndex === null) return;
    const blog = getBlogs()[selectedBlogIndex];
    navigator.clipboard.writeText(`${blog.title} - ${blog.content.substring(0, 50)}...`);
    alert("Blog content copied to clipboard!");
  };

  // Edit blog
  window.editBlog = function () {
    if (selectedBlogIndex === null) return;
    const blogs = getBlogs();
    const blog = blogs[selectedBlogIndex];

    document.getElementById("title").value = blog.title;
    document.getElementById("content").value = blog.content;
    document.getElementById("author").value = blog.author;

    blogs.splice(selectedBlogIndex, 1);
    saveBlogs(blogs);
    displayBlogs();
    alert("Edit the blog and click Post Blog to save changes.");
  };

  // Add comment
  window.addComment = function () {
    if (selectedBlogIndex === null) return;
    const comment = document.getElementById("comment").value.trim();
    if (!comment) return;
    const blogs = getBlogs();
    blogs[selectedBlogIndex].comments.push(comment);
    saveBlogs(blogs);
    document.getElementById("comment").value = "";
    viewBlogDetails(selectedBlogIndex);
  };

  // Initial display
  displayBlogs();
});
