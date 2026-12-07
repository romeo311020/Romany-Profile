(() => {
  const settings = window.PORTFOLIO_SUPABASE || {};
  const ready = Boolean(settings.url && settings.anonKey && window.supabase);
  const client = ready ? window.supabase.createClient(settings.url, settings.anonKey) : null;

  window.portfolioSupabase = client;

  window.loadPortfolioProjects = async () => {
    if (!client) return null;
    const { data, error } = await client
      .from("projects")
      .select("id,slug,title,description,category,cover_label,cover_title,cover_class,tags,preview_url,source_url,download_url,is_published,sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  };

  function makeLink(label, url, primary = false) {
    if (!url) return null;
    const link = document.createElement("a");
    link.className = `btn ${primary ? "btn-primary" : "btn-outline"}`;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    return link;
  }

  function renderProject(project) {
    const article = document.createElement("article");
    article.className = "project-detail reveal is-visible";
    article.id = project.slug;
    article.dataset.category = project.category;

    const cover = document.createElement("div");
    const allowedCovers = ["cover-eduvo", "cover-romeo", "cover-math", "cover-path", "cover-brand", "cover-concept-market", "cover-concept-travel", "cover-concept-flow"];
    cover.className = `project-cover ${allowedCovers.includes(project.cover_class) ? project.cover_class : "cover-brand"}`;
    const label = document.createElement("span");
    label.className = "cover-tag";
    label.textContent = project.cover_label || "SELECTED PROJECT";
    const coverTitle = document.createElement("div");
    coverTitle.className = "database-cover-title";
    coverTitle.textContent = project.cover_title || project.title;
    cover.append(label, coverTitle);

    const copy = document.createElement("div");
    copy.className = "project-detail-copy";
    const number = document.createElement("span");
    number.className = "project-number";
    number.textContent = "PROJECT / PORTFOLIO";
    const title = document.createElement("h2");
    title.textContent = project.title;
    const description = document.createElement("p");
    description.textContent = project.description;
    const tags = document.createElement("div");
    tags.className = "chips";
    (project.tags || []).forEach(tag => {
      const chip = document.createElement("span");
      chip.textContent = tag;
      tags.append(chip);
    });
    const actions = document.createElement("div");
    actions.className = "project-actions";
    const preview = makeLink("معاينة المشروع ↗", project.preview_url, true);
    const source = makeLink("المصدر ↗", project.source_url);
    const download = makeLink("تحميل التطبيق ↧", project.download_url);
    [preview, source, download].filter(Boolean).forEach(link => actions.append(link));

    copy.append(number, title, description, tags, actions);
    article.append(cover, copy);
    return article;
  }

  async function renderPublicProjects() {
    const projectList = document.querySelector(".projects-list");
    const previews = document.querySelector(".project-preview-grid");
    if (!projectList && !previews) return;

    try {
      const projects = await window.loadPortfolioProjects();
      if (!projects) return;

      if (projectList) {
        projectList.replaceChildren(...projects.map(renderProject));
        if (!projects.length) {
          const empty = document.createElement("p");
          empty.className = "database-empty";
          empty.textContent = "لا توجد مشاريع منشورة حاليًا.";
          projectList.append(empty);
        }
        document.querySelectorAll(".filter-btn").forEach(button => {
          button.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn").forEach(item => item.classList.toggle("active", item === button));
            const filter = button.dataset.filter;
            projectList.querySelectorAll(".project-detail").forEach(item => {
              item.hidden = !(filter === "all" || item.dataset.category === filter);
            });
          });
        });
      }

      if (previews) {
        const selected = projects.slice(0, 3);
        previews.replaceChildren(...selected.map(project => {
          const card = document.createElement("a");
          card.className = `preview-card ${project.cover_class || ""}`;
          card.href = `projects.html#${encodeURIComponent(project.slug)}`;
          const type = document.createElement("span");
          type.className = "preview-type";
          type.textContent = project.category === "design" ? "DESIGN / BRANDING" : "WEB / DIGITAL";
          const title = document.createElement("strong");
          title.textContent = project.title;
          const description = document.createElement("p");
          description.textContent = project.description;
          const arrow = document.createElement("b");
          arrow.className = "preview-arrow";
          arrow.textContent = "↗";
          card.append(type, title, description, arrow);
          return card;
        }));
      }
    } catch (error) {
      console.error("Could not load portfolio projects from Supabase.", error);
    }
  }

  renderPublicProjects();
})();