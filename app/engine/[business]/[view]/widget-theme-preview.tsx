"use client";

import { useState, type ReactNode } from "react";

export default function WidgetThemePreview({ slug, initialTheme, demo = false, children }: {
  slug: string;
  initialTheme: "white" | "black";
  demo?: boolean;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState(initialTheme);
  const widgetUrl = "/engine/" + slug + "/offers" + (demo ? "?theme=" + theme : "");

  return <>
    <form className="eng-panel eng-widget-theme-settings" action="/engine/action" method="post">
      <input type="hidden" name="business" value={slug}/>
      <input type="hidden" name="action" value="widget-theme"/>
      <input type="hidden" name="theme" value={theme}/>
      <h2>Widget background</h2>
      <label className="eng-check">
        <span aria-hidden="true">White</span>
        <input type="checkbox" role="switch" aria-label="Black widget background"
          checked={theme === "black"} onChange={event => setTheme(event.target.checked ? "black" : "white")}/>
        <span aria-hidden="true">Black</span>
      </label>
      {!demo && <button>Save widget background</button>}
    </form>
    <div className="eng-widget-surface" data-widget-theme={theme}>{children}</div>
    <a href={widgetUrl}>Open website widget</a>
  </>;
}
