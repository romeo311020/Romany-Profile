(() => {
  const client = window.portfolioSupabase;
  const loginPanel = document.querySelector("#loginPanel");
  const workspace = document.querySelector("#adminWorkspace");
  const loginForm = document.querySelector("#loginForm");
  const projectForm = document.querySelector("#projectForm");
  const loginStatus = document.querySelector("#loginStatus");
  const projectStatus = document.querySelector("#projectStatus");
  const rows = document.querySelector("#projectRows");
  let projects = [];

  function setStatus(target, message, isError = false) {
    target.textContent = message;
    target.classList.toggle("is-error", isError);
  }

  function showWorkspace(visible) {
    workspace.hidden = !visible;
    loginPanel.hidden = visible;
  }

  function clearForm() {
    projectForm.reset();
    projectForm.elements.id.value = "";
    projectForm.elements.cover_label.value = "SELECTED PROJECT";
    projectForm.elements.is_published.checked = true;
    document.querySelector("#projectFormTitle").textContent = "إضافة مشروع";
    document.querySelector("#cancelEditButton").hidden = true;
  }

  function renderRows() {
    rows.replaceChildren();
    if (!projects.length) {
      const empty = document.createElement("p");
      empty.className = "database-empty";
      empty.textContent = "لا توجد مشاريع بعد.";
      rows.append(empty);
      return;
    }

    projects.forEach(project => {
      const row = document.createElement("article");
      row.className = "admin-project-row";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = project.title;
      const meta = document.createElement("span");
      meta.textContent = `${project.slug} · ${project.is_published ? "منشور" : "مسودة"}`;
      details.append(title, meta);
      const actions = document.createElement("div");
      actions.className = "admin-row-actions";
      const editButton = document.createElement("button");
      editButton.className = "admin-icon-button";
      editButton.type = "button";
      editButton.textContent = "تعديل";
      editButton.setAttribute("aria-label", `تعديل ${project.title}`);
      editButton.addEventListener("click", () => editProject(project));
      const deleteButton = document.createElement("button");
      deleteButton.className = "admin-icon-button is-danger";
      deleteButton.type = "button";
      deleteButton.textContent = "حذف";
      deleteButton.setAttribute("aria-label", `حذف ${project.title}`);
      deleteButton.addEventListener("click", () => deleteProject(project));
      actions.append(editButton, deleteButton);
      row.append(details, actions);
      rows.append(row);
    });
  }

  async function loadRows() {
    const { data, error } = await client.from("projects").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) throw error;
    projects = data || [];
    renderRows();
  }

  async function enterWorkspace(session) {
    if (!session) {
      showWorkspace(false);
      return;
    }

    setStatus(loginStatus, "جارٍ التحقق من صلاحيات الحساب...");
    const { data: membership, error } = await client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (error || !membership) {
      await client.auth.signOut();
      showWorkspace(false);
      setStatus(loginStatus, error ? `تعذر التحقق: ${error.message}` : "هذا الحساب غير مضاف كمسؤول.", true);
      return;
    }

    showWorkspace(true);
    setStatus(loginStatus, "");
    try {
      await loadRows();
    } catch (error) {
      setStatus(projectStatus, `تعذر تحميل المشاريع: ${error.message}`, true);
    }
  }

  function editProject(project) {
    Object.entries(project).forEach(([key, value]) => {
      const field = projectForm.elements[key];
      if (!field) return;
      if (key === "tags") field.value = (value || []).join(", ");
      else if (key === "is_published") field.checked = Boolean(value);
      else if (value !== null) field.value = value;
    });
    document.querySelector("#projectFormTitle").textContent = "تعديل المشروع";
    document.querySelector("#cancelEditButton").hidden = false;
    projectForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function formPayload() {
    const formData = new FormData(projectForm);
    return {
      slug: String(formData.get("slug")).trim().toLowerCase().replace(/\s+/g, "-"),
      title: String(formData.get("title")).trim(),
      description: String(formData.get("description")).trim(),
      category: formData.get("category"),
      cover_label: String(formData.get("cover_label")).trim(),
      cover_title: String(formData.get("cover_title")).trim(),
      cover_class: formData.get("cover_class"),
      tags: String(formData.get("tags")).split(",").map(tag => tag.trim()).filter(Boolean),
      preview_url: String(formData.get("preview_url")).trim(),
      source_url: String(formData.get("source_url")).trim(),
      download_url: String(formData.get("download_url")).trim(),
      is_published: projectForm.elements.is_published.checked,
      sort_order: Number(formData.get("sort_order")) || 0
    };
  }

  async function saveProject(event) {
    event.preventDefault();
    const id = projectForm.elements.id.value;
    const payload = formPayload();
    setStatus(projectStatus, "جارٍ الحفظ...");
    const query = id
      ? client.from("projects").update(payload).eq("id", id)
      : client.from("projects").insert(payload);
    const { error } = await query;
    if (error) {
      setStatus(projectStatus, `تعذر الحفظ: ${error.message}`, true);
      return;
    }
    clearForm();
    setStatus(projectStatus, "تم حفظ المشروع.");
    await loadRows();
  }

  async function deleteProject(project) {
    if (!window.confirm(`حذف مشروع «${project.title}»؟`)) return;
    const { error } = await client.from("projects").delete().eq("id", project.id);
    if (error) {
      setStatus(projectStatus, `تعذر الحذف: ${error.message}`, true);
      return;
    }
    setStatus(projectStatus, "تم حذف المشروع.");
    await loadRows();
  }

  if (!client) {
    loginForm.querySelector("button[type=submit]").disabled = true;
    setStatus(loginStatus, "أضف رابط مشروع Supabase ومفتاح anon العام داخل supabase-config.js لتفعيل الدخول.", true);
    return;
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    setStatus(loginStatus, "جارٍ تسجيل الدخول...");
    const formData = new FormData(loginForm);
    const { data, error } = await client.auth.signInWithPassword({
      email: formData.get("email"),
      password: formData.get("password")
    });
    if (error) {
      setStatus(loginStatus, `تعذر تسجيل الدخول: ${error.message}`, true);
      return;
    }
    await enterWorkspace(data.session);
  });

  projectForm.addEventListener("submit", saveProject);
  document.querySelector("#cancelEditButton").addEventListener("click", clearForm);
  document.querySelector("#signOutButton").addEventListener("click", async () => {
    await client.auth.signOut();
    projects = [];
    rows.replaceChildren();
    clearForm();
    showWorkspace(false);
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) setStatus(loginStatus, error.message, true);
    return enterWorkspace(data?.session);
  }).catch(error => setStatus(loginStatus, error.message, true));
})();