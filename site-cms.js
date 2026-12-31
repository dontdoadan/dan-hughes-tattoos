// Loads the published homepage only. The hand-authored page remains the fallback if CMS data is unavailable.
(() => {
  const SUPABASE_URL = "https://ukaxsqwnkoqbbsufpzga.supabase.co";
  const SUPABASE_KEY = "sb_publishable_bKJm5Kfsci_E3DapEE7Wtw_01B48CQI";
  async function loadPublishedHomepage() {
    const main = document.querySelector("#main");
    if (!main || !window.supabase) return;
    try {
      const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data, error } = await client.from("tattoo_site_pages")
        .select("published_html,published_css")
        .eq("slug", "home")
        .not("published_html", "is", null)
        .maybeSingle();
      if (error || !data?.published_html) return;
      main.innerHTML = data.published_html;
      if (data.published_css) {
        let style = document.getElementById("tattoo-cms-published-css");
        if (!style) {
          style = document.createElement("style");
          style.id = "tattoo-cms-published-css";
          document.head.appendChild(style);
        }
        style.textContent = data.published_css;
      }
    } catch (error) {
      console.warn("Using the static homepage fallback.", error);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadPublishedHomepage, { once: true });
  } else {
    loadPublishedHomepage();
  }
})();