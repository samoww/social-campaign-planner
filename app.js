const STORAGE_KEY = "social-campaign-planner-posts";
const form = document.querySelector("#postForm");
const rows = document.querySelector("#postRows");
const search = document.querySelector("#search");
const filterStatus = document.querySelector("#filterStatus");
let posts = loadPosts();

function loadPosts() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}
function render() {
  const term = search.value.trim().toLowerCase();
  const status = filterStatus.value;
  const visible = posts.filter(post =>
    post.title.toLowerCase().includes(term) &&
    (!status || post.status === status)
  ).sort((a,b) => a.date.localeCompare(b.date));
  document.querySelector("#total").textContent = posts.length;
  document.querySelector("#progress").textContent = posts.filter(p => p.status === "In progress").length;
  document.querySelector("#published").textContent = posts.filter(p => p.status === "Published").length;
  if (!visible.length) {
    rows.innerHTML = `<tr><td colspan="5" class="empty">${posts.length ? "No matching posts." : "No posts yet. Add your first post above."}</td></tr>`;
    return;
  }
  rows.innerHTML = visible.map(post => `
    <tr>
      <td>${escapeHTML(post.title)}</td>
      <td>${escapeHTML(post.channel)}</td>
      <td>${escapeHTML(post.date)}</td>
      <td><span class="pill ${post.status.replaceAll(" ","")}">${escapeHTML(post.status)}</span></td>
      <td><button class="delete" data-delete="${post.id}" aria-label="Delete ${escapeHTML(post.title)}">Delete</button></td>
    </tr>`).join("");
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.querySelector("#title").value.trim();
  const date = document.querySelector("#date").value;
  if (!title || !date) return;
  posts.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title,
    channel: document.querySelector("#channel").value,
    date,
    status: document.querySelector("#status").value
  });
  savePosts();
  form.reset();
  render();
});
rows.addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  posts = posts.filter(post => post.id !== button.dataset.delete);
  savePosts();
  render();
});
search.addEventListener("input", render);
filterStatus.addEventListener("change", render);
document.querySelector("#exportBtn").addEventListener("click", () => {
  const columns = ["title","channel","date","status"];
  const csv = [columns.join(","), ...posts.map(post =>
    columns.map(key => `"${String(post[key]).replaceAll('"','""')}"`).join(",")
  )].join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "social-campaign-plan.csv";
  link.click();
  URL.revokeObjectURL(url);
});
render();
