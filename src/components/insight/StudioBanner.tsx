/** The one hand-over to SR Studio at the foot of the library and of each article. */
export function StudioBanner() {
  return (
    <aside className="ins-studio" aria-label="SR Studio">
      <div>
        <p className="ins-studio-name">SR Studio</p>
        <p>A website for your company. Free preview.</p>
      </div>
      {/* A full page load, so Studio's document styles never carry back to this site. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="ins-btn" href="/studio/en/v2">Open SR Studio <span aria-hidden="true">↗</span></a>
    </aside>
  );
}
