(() => {
  const SUPABASE_URL = "https://ukaxsqwnkoqbbsufpzga.supabase.co";
  const SUPABASE_KEY = "sb_publishable_bKJm5Kfsci_E3DapEE7Wtw_01B48CQI";
  const OWNER_EMAIL = "dontdoadan@icloud.com";
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const el = id => document.getElementById(id);
  let editor = null;
  let dirty = false;

  function setStatus(message, error = false) {
    el("save-status").textContent = message;
    el("save-status").style.color = error ? "#ff9d91" : "#a9d7a4";
  }
  function setButtons(enabled) {
    ["save-btn", "publish-btn", "preview-btn", "reload-btn"].forEach(id => el(id).disabled = !enabled);
  }
  async function openEditor() {
    el("login-panel").hidden = true;
    el("editor-shell").hidden = false;
    el("logout-btn").hidden = false;
    setButtons(true);
    if (editor) return;
    setStatus("Loading homepage…");
    const response = await fetch("/", { cache: "no-store" });
    const source = new DOMParser().parseFromString(await response.text(), "text/html");
    const main = source.querySelector("#main");
    if (!main) { setStatus("Homepage source could not be loaded.", true); return; }

    const { data, error } = await db.from("tattoo_site_pages").select("*").eq("slug", "home").maybeSingle();
    if (error) setStatus("CMS migration required before saving.", true);
    const initialHtml = data?.draft_html || data?.published_html || main.innerHTML;
    const initialCss = data?.draft_css || data?.published_css || "";

    editor = grapesjs.init({
      container: "#gjs", height: "100%", fromElement: false, storageManager: false,
      canvas: { styles: ["/modular.css"] },
      deviceManager: { devices: [
        { name: "Desktop", width: "" },
        { name: "Tablet", width: "768px", widthMedia: "992px" },
        { name: "Mobile", width: "390px", widthMedia: "480px" }
      ] },
      panels: { defaults: [] },
      blockManager: { appendTo: "#blocks-panel", blocks: [
        { id: "section", label: "Section", category: "Layout", content: '<section class="mod-section"><div class="mod-wrap"><h2>New section heading</h2><p>Add your content here.</p></div></section>' },
        { id: "columns", label: "Two columns", category: "Layout", content: '<section class="mod-section"><div class="mod-wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:24px"><div><h2>Heading</h2><p>Text content</p></div><div><h2>Heading</h2><p>Text content</p></div></div></section>' },
        { id: "image", label: "Image", category: "Media", content: '<figure><img src="https://placehold.co/900x650?text=Replace+with+your+tattoo+photo" alt="Tattoo portfolio image" style="width:100%;height:auto"></figure>' },
        { id: "cta", label: "Call to action", category: "Content", content: '<section class="mod-section"><div class="mod-wrap"><h2>Have a project in mind?</h2><p>Tell me about the tattoo you want to create.</p><a class="mod-button" href="/enquire.html">Start an enquiry ↗</a></div></section>' },
        { id: "text", label: "Text block", category: "Content", content: '<div class="mod-wrap"><h2>Section heading</h2><p>Write your content here.</p></div>' }
      ] },
      traitManager: { appendTo: "#traits-panel" },
      styleManager: { appendTo: "#styles-panel", sectors: [
        { name: "Typography", open: true, buildProps: ["font-family", "font-size", "font-weight", "color", "line-height", "letter-spacing", "text-align"] },
        { name: "Dimensions", open: true, buildProps: ["width", "min-height", "margin", "padding"] },
        { name: "Background", open: false, buildProps: ["background-color", "background-image", "background-size", "background-position"] },
        { name: "Borders", open: false, buildProps: ["border", "border-radius", "box-shadow"] }
      ] },
      layerManager: { appendTo: "#layers-panel" }
    });
    editor.setComponents(initialHtml);
    editor.setStyle(initialCss);
    editor.on("update", () => { dirty = true; setStatus("Unsaved changes"); });
    setStatus(data?.published_html ? "Published version loaded" : "Live homepage loaded");
    dirty = false;
  }

  async function sendLogin(event) {
    event.preventDefault();
    const email = el("email").value.trim().toLowerCase();
    if (email !== OWNER_EMAIL) { el("login-message").textContent = "This email is not authorised."; return; }
    el("login-message").textContent = "Sending secure sign-in link…";
    const { error } = await db.auth.signInWithOtp({
      email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + "/admin/" }
    });
    el("login-message").textContent = error ? error.message : "Check your inbox for the secure sign-in link.";
  }

  async function saveDraft() {
    if (!editor) return;
    setStatus("Saving draft…");
    const { data: { user } } = await db.auth.getUser();
    const { error } = await db.from("tattoo_site_pages").upsert({
      slug: "home", draft_html: editor.getHtml(), draft_css: editor.getCss(),
      updated_by: user.id, updated_at: new Date().toISOString()
    }, { onConflict: "slug" });
    if (error) { setStatus("Save failed: " + error.message, true); return; }
    dirty = false; setStatus("Draft saved");
  }

  async function publish() {
    if (!editor || !confirm("Publish these changes to the live homepage? The enquiry page and backend will not be changed.")) return;
    setStatus("Publishing…");
    const { data: { user } } = await db.auth.getUser();
    const html = editor.getHtml(), css = editor.getCss();
    const { error } = await db.from("tattoo_site_pages").upsert({
      slug: "home", draft_html: html, draft_css: css, published_html: html, published_css: css,
      updated_by: user.id, published_by: user.id,
      updated_at: new Date().toISOString(), published_at: new Date().toISOString()
    }, { onConflict: "slug" });
    if (error) { setStatus("Publish failed: " + error.message, true); return; }
    dirty = false; setStatus("Homepage published");
  }

  function preview() {
    if (!editor) return;
    const css = editor.getCss().replace(/<\/style/gi, "<\\/style");
    el("preview-frame").srcdoc = '<!doctype html><html lang="en-GB"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/modular.css"><style>' + css + '</style></head><body>' + editor.getHtml() + '</body></html>';
    el("preview-modal").hidden = false;
  }

  async function uploadImage(file) {
    if (!file || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      alert("Choose a supported image smaller than 10 MB."); return;
    }
    const name = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
    const path = Date.now() + "-" + crypto.randomUUID() + "-" + name;
    const { error } = await db.storage.from("tattoo-site-media").upload(path, file, { contentType: file.type });
    if (error) { setStatus("Upload failed: " + error.message, true); return; }
    const { data } = db.storage.from("tattoo-site-media").getPublicUrl(path);
    const selected = editor.getSelected();
    if (selected && selected.is("image")) {
      selected.addAttributes({ src: data.publicUrl, alt: file.name });
    } else {
      editor.addComponents({ type: "image", attributes: { src: data.publicUrl, alt: file.name }, style: { width: "100%", height: "auto" } });
    }
    setStatus("Image uploaded — added to the page");
  }

  el("login-form").addEventListener("submit", sendLogin);
  el("save-btn").addEventListener("click", saveDraft);
  el("publish-btn").addEventListener("click", publish);
  el("preview-btn").addEventListener("click", preview);
  el("close-preview").addEventListener("click", () => el("preview-modal").hidden = true);
  el("logout-btn").addEventListener("click", async () => { await db.auth.signOut(); location.reload(); });
  el("reload-btn").addEventListener("click", () => {
    if (dirty && !confirm("Discard unsaved changes and reload?")) return;
    location.reload();
  });
  el("media-upload").addEventListener("change", event => uploadImage(event.target.files[0]));
  document.querySelectorAll("[data-device]").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("[data-device]").forEach(item => item.classList.toggle("active", item === button));
    const device = button.dataset.device;
    editor?.setDevice(device === "desktop" ? "Desktop" : device === "tablet" ? "Tablet" : "Mobile");
  }));
  db.auth.onAuthStateChange((_event, session) => {
    if (session?.user?.email?.toLowerCase() === OWNER_EMAIL && el("editor-shell").hidden) openEditor();
  });
  db.auth.getSession().then(({ data: { session } }) => {
    if (session?.user?.email?.toLowerCase() === OWNER_EMAIL) openEditor();
    else if (session) db.auth.signOut();
  });
  window.addEventListener("beforeunload", event => {
    if (dirty) { event.preventDefault(); event.returnValue = ""; }
  });
})();