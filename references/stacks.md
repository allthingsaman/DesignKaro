# Stacks: DesignKaro on any website

## The principle

**The design is the same on every stack.** The look, the tokens, the type scale, the floor in `SKILL.md`
and everything in `ai-tells.md` apply whether the site is plain HTML, React, Django, Rails, Laravel,
Spring, .NET, Go, Phoenix, Shopify or WordPress. The stack decides only four things:

1. **Where** the templates and the styles live (which file holds the `<head>`, the header, the button).
2. **How the tokens get in.** In order of preference:
   - **A browser renders it:** CSS custom properties. `tokens.css` (from `dk init`) is linked or imported
     once, globally, and every rule uses `var(--…)`. This works in every web stack below, even where
     components have scoped or encapsulated styles: custom properties inherit through them.
   - **A build step wants its own notation** (Sass, Less, a Tailwind config, a component library's theme
     object): `dk tokens <look | tokens.css> --format <format>`, pointing at the CSS variables where the
     system allows it, so `tokens.css` stays the one source.
   - **No browser at all** (Flutter, SwiftUI, Compose, Android): `dk tokens --format flutter | swiftui |
     compose | android`.
3. **How fonts load:** always through the stack's own mechanism (`next/font`, Astro's Fonts API, a `<link>`
   in the base template, `pubspec.yaml`), never a second one. When that mechanism renames the family and
   hands you a CSS variable (`next/font`, Astro), point the token at it:
   `--font-display: var(--font-bodoni), 'Bodoni 72', serif;`.
4. **How to run it**, so `dk shots` can see it.

**The browser checks work on any running site, in any language:** start it, then
`node <skill-dir>/scripts/dk.mjs shots http://localhost:<port> --pages /,/about,/contact`. `dk shots`
takes a public URL too. `dk check <source folder>` reads the template and style files it knows
(`docs/checks.md` lists them; indentation templates such as Pug, Slim and Haml are not read), but it cannot
know what a template prints: on a server-rendered stack the screenshots and the R checks carry the weight.

## Recognise the stack

| You see | It is |
|---|---|
| `package.json` naming next, astro, nuxt, @sveltejs/kit, @angular/core, react-router, vite, @solidjs/start, @builder.io/qwik | that framework |
| `manage.py`, `settings.py`, `templates/` | Django |
| `requirements.txt` / `pyproject.toml` naming flask, fastapi, streamlit, gradio, reflex, nicegui | that framework |
| `Gemfile` with rails, `config/routes.rb`, `app/views/` | Ruby on Rails |
| `composer.json` with laravel/framework and `artisan` · symfony/* and `bin/console` | Laravel · Symfony |
| `wp-content/themes/<name>/` with `style.css` (`Theme Name:`), `theme.json`, `functions.php` | WordPress theme |
| `pom.xml` / `build.gradle(.kts)` with spring-boot, `src/main/resources/templates/` | Spring Boot + Thymeleaf |
| `*.csproj`, `Program.cs`, `Pages/` or `Views/` (`.cshtml`), `Components/` (`.razor`) | ASP.NET Core, Blazor |
| `go.mod` with `html/template`, `*.templ` files · `hugo.toml` + `layouts/` | Go, templ · Hugo |
| `mix.exs`, `lib/<app>_web/`, `.heex` files | Phoenix |
| `layout/theme.liquid`, `sections/`, `config/settings_schema.json` | Shopify theme |
| `_config.yml` + `_layouts/` · `eleventy.config.*` | Jekyll · Eleventy |
| `pubspec.yaml` · `*.xcodeproj` + `.swift` · Compose in `build.gradle` · `app.json` with expo | Flutter · SwiftUI · Compose · React Native |
| only a URL, or only a built `dist/` folder | a site you cannot edit: last section |

## Templates: what to point the tools at

- **`dk check` the app folder,** not `templates/` alone: an app folder with `templates/` beside `static/`
  (or `views/` beside `public/`) is read as one site, so the pages get their stylesheets.
- **`dk shots` the running app** (`http://127.0.0.1:5000`, `--pages /,/menu`): only the rendered page shows
  what a visitor sees; the screenshot folders are named by path (`index`, `menu`).
- **What reading templates cannot see:** a loop renders one item (count-based checks see less); the h1
  and text of a page that extends a layout are judged in the page, its `<head>` (A10) in the layout; a
  nav kept in an include is not counted for the skip link (A8), nor a heading jump across files (A5).
  The browser checks on the running app cover these.
- **`dk init --out <app>/static/css`** prints the framework's own link form (`url_for`, `{% static %}`,
  `asset()`) for the base template.

## Cache-busting: will returning visitors get the new CSS and JS?

Check it with `dk shots` (R19 on one run, R18 with `--compare <before folder>`); fix it the stack's way:

| Stack | Good as it is | Weak by default, and the fix |
|---|---|---|
| Vite, Next, Nuxt, SvelteKit, Astro, Angular CLI | production builds hash the file names | (dev servers send no-cache) |
| Plain HTML, Go `http.FileServer`, Starlette/FastAPI `StaticFiles` | | fixed addresses with ETag and Last-Modified but no Cache-Control: add `?v=<file hash or modification time>` to each link (a small template helper), or send `Cache-Control: no-cache` for `/static` |
| Flask | | `url_for('static', …)` adds nothing: a context processor that appends `?v=<mtime>`, or Flask-Static-Digest |
| Django | `ManifestStaticFilesStorage` (or WhiteNoise's) hashes names through `{% static %}` | without it, plain names |
| Rails | Propshaft or Sprockets digests through `stylesheet_link_tag` | |
| Laravel | `@vite`, or `mix()` with `.version()` | a bare `asset()` link |
| WordPress | | `wp_enqueue_style( …, filemtime( $path ) )` as the version, not a fixed number |
| Spring Boot | | `spring.web.resources.chain.strategy.content.enabled=true` (hashed URLs) |
| ASP.NET Core | | `asp-append-version="true"` on `<link>` and `<script>` |
| Phoenix | `mix phx.digest` with `~p"/assets/app.css"` | |
| Shopify | `asset_url` adds a version itself | |

A version string typed by hand (`?v=0.11.0`) only works if it changes with every edit: it usually does not.

## dk tokens: the formats

`node <skill-dir>/scripts/dk.mjs tokens <look | path/to/tokens.css> --format <format> [--out <file>] [--both]`

| Format | For | Notes |
|---|---|---|
| `css` | every web stack | what `dk init` writes; `--hex` for hex colours, `--prefix dk-` against name clashes |
| `scss`, `less` | Sass and Less themes | `--hex` when Sass or Less colour functions touch the values (Bootstrap) |
| `tailwind3` | `tailwind.config.js` `theme.extend` | hex colours; with `--both`, CSS-variable colours that follow dark mode |
| `tailwind4` | the `@theme inline` block | maps the utilities onto the CSS variables (a fuller block than `dk init --tailwind`) |
| `json` | MUI, Ant Design, Mantine, Streamlit, React Native, a spec | CSS value and hex for every colour, phone and desktop px |
| `dtcg` | W3C Design Tokens 2025.10 (`$value`, `$type`): Style Dictionary, design-system teams | |
| `figma` | Tokens Studio for Figma | one file, a token set per colour scheme |
| `flutter`, `compose`, `swiftui`, `android` | native apps | colours as hex or ARGB, type as fixed phone and desktop sizes |

A site's own `tokens.css` works as the input too (its `:root`, plus a dark or light block), so an existing
system can be carried into another notation the same way. `--both` adds the other colour scheme wherever
the format can hold one.

## Choosing the stack for a new site

The simplest thing that does the job and that the user can keep running.

**Default: plain HTML, CSS and a little JavaScript** for brochure sites, restaurants, portfolios, events,
landing pages and personal sites: no build step, hosted anywhere (GitHub Pages, Netlify, Cloudflare Pages).

```
site/
  index.html  menu.html  visit.html        one file per page
  css/tokens.css  css/base.css  css/site.css
  js/site.js                               menu button, reveal, small things (type="module" or defer)
  media/                                   photos, video, logo
  .designkaro/brief.md  system.md
```

- The header and footer are repeated in each page, identical (`dk check` S2 compares them).
- Page-to-page transitions with CSS View Transitions (`page-transitions.md`).
- Forms: point `action` at the user's form service (Formspree, Netlify Forms, their own backend), or leave
  it to fill and say so.

**A framework when:** the project already has one (use it, `existing-site.md`); many pages come from
content (a blog, docs, a catalogue: Astro, which ships no JavaScript by default, or the user's choice); it
is an app with logins and data (the user's framework: DesignKaro designs the pages and the interface, the
user's code handles the rest). Never add React, a CSS framework or a component library to a five-page
brochure site.

**Hand-over:** one free static host in a line; videos over a few MB need a host that serves byte ranges
(most do) or a video platform; fonts from Google Fonts or self-hosted (`type.md` § Loading).

## Plain HTML and static generators

**Plain HTML** · one `.html` per page; `css/tokens.css`, `base.css`, `site.css` linked in every `<head>` in
that order; fonts from the `<link>` lines `dk init` prints · run: `dk shots <folder>` serves it itself ·
watch: a header changed in one page must change in all of them.

**Hugo** · templates in `layouts/` (since 0.146: `baseof.html`, `home.html`, `page.html`, partials in
`layouts/_partials/`; older sites: `layouts/_default/`, `layouts/partials/`) · styles in `assets/css/`
through Hugo Pipes (`resources.Get "css/tokens.css" | minify | fingerprint`), or `static/css/` copied as is
· run `hugo server` (http://localhost:1313) · watch: never edit `themes/<name>/`; copy the file to the same
path in the site's own `layouts/` or `assets/` and change the copy.

**Jekyll** · `_layouts/`, `_includes/`, `_sass/`; `assets/css/tokens.css` without front matter is copied as
is, linked with `{{ '/assets/css/tokens.css' | relative_url }}` (project pages have a base URL) · run
`bundle exec jekyll serve` (http://localhost:4000) · watch: GitHub Pages' built-in build uses an old Jekyll
and an old Sass, so keep tokens as plain CSS; a gem theme is overridden by copying its file into the site.

**Eleventy (v3)** · templates anywhere (Nunjucks, Liquid, WebC, Markdown), layouts in `_includes/`, config in
`eleventy.config.js` · CSS is not copied unless told: `eleventyConfig.addPassthroughCopy("css")` · run
`npx @11ty/eleventy --serve` (http://localhost:8080).

**Astro** · pages `src/pages/`, layouts `src/layouts/`, components `src/components/` · global CSS imported
in the layout's frontmatter (`import '../styles/tokens.css'`); a component's `<style>` is scoped (`:global()`
or `<style is:global>` to escape) · fonts: Astro 6's Fonts API (`fonts` in `astro.config.mjs` with a
provider such as google, fontshare, fontsource or local, each font with a `cssVariable`, and
`<Font cssVariable="…" />` in the head; experimental in Astro 5): give it its own variable (`--font-bodoni`)
and point `--font-display` at it · run `npm run dev` (http://localhost:4321) · transitions:
`<ClientRouter />` (`page-transitions.md`).

## JavaScript frameworks

**Next.js (App Router)** · `app/layout.tsx` is the document (`<html lang>`), pages are `app/**/page.tsx` ·
`import './globals.css'` in the root layout, tokens imported first; CSS Modules for components · fonts:
`next/font/google` (or `next/font/local` for files, such as Fontshare's) with `variable: '--font-bodoni'`,
its class on `<html>`, and `--font-display: var(--font-bodoni), …` in the tokens: `next/font` self-hosts
under a hashed family name, so the family name alone finds nothing · run `npm run dev`
(http://localhost:3000) · watch: keep `next/image` width and height; animation and state need
`'use client'`; runtime CSS-in-JS needs a client boundary and a registry.

**Remix, React Router v7 (framework mode)** · `app/root.tsx` holds the document (`<Meta />`, `<Links />`),
routes in `app/routes/` · `import './app.css'` in `root.tsx`, fonts in the `links` export · run
`npm run dev` (http://localhost:5173) · watch: pages render on the server, so no `window` during render.

**Vite + React (a single-page app)** · `index.html` at the root (head, fonts), `src/main.tsx` imports
`./index.css` · run `npm run dev` (http://localhost:5173) · watch: JavaScript draws the page, so the
no-JavaScript screenshot is empty: say so at hand-over, and for marketing pages suggest prerendering or a
server-rendered framework (the floor wants pages complete without JavaScript).

**Vue, Nuxt** · single-file components with `<style scoped>` (`:deep()` reaches a child); global CSS
imported in `src/main.ts` · Nuxt 4 keeps the source in `app/` (`app/app.vue`, `app/pages/`, `app/layouts/`,
`app/assets/css/`; Nuxt 3 the same without `app/`); `css: ['~/assets/css/tokens.css']` in `nuxt.config.ts`
· fonts: `@nuxt/fonts` fetches the families it finds in `font-family` declarations; if it misses the ones
inside `--font-*` variables, list them in its `families` option · run `npm run dev` (http://localhost:3000).

**Svelte 5, SvelteKit** · `src/app.html` is the shell (`<html lang>`, `%sveltekit.head%`),
`src/routes/+layout.svelte` imports `../app.css`, components live in `src/lib/` · component styles are
scoped and unused selectors are dropped, so classes a script adds need `:global()` · run `npm run dev`
(http://localhost:5173) · watch: built-in transitions do not follow reduced motion by themselves.

**Angular** · components (`*.component.ts/.html/.css`; v20 and later name them without the suffix); global
styles in `src/styles.css` (or `.scss`), listed under `styles` in `angular.json`: tokens first · emulated
encapsulation scopes component CSS, but custom properties still inherit in; `::ng-deep` is deprecated ·
fonts: `<link>` in `src/index.html` · run `ng serve` (http://localhost:4200) · Angular Material:
§ Component libraries.

**Solid, Qwik** · SolidStart imports `./app.css` in `src/app.tsx`; Qwik City imports `src/global.css` in
`src/root.tsx`; the same CSS-variable approach · run `npm run dev` (the port is printed).

## Python

**Django** · templates in `templates/` (project, `DIRS` in settings) or `<app>/templates/<app>/`, one
`base.html` with `{% block %}`s · static files in `static/` (`STATICFILES_DIRS`) or `<app>/static/<app>/`:
`{% load static %}` then `<link rel="stylesheet" href="{% static 'css/tokens.css' %}">` · fonts: `<link>`
in `base.html` · run `python manage.py runserver` (http://127.0.0.1:8000) · watch: with `DEBUG=False` the
CSS 404s unless `collectstatic` ran and something serves it (WhiteNoise, the web server); leave the Django
admin alone; Tailwind comes through django-tailwind or django-tailwind-cli.

**Flask, FastAPI + Jinja2** · `templates/` and `static/` beside the app; a base template with blocks, the
header and footer as includes or macros · Flask: `url_for('static', filename='css/tokens.css')`; FastAPI:
`app.mount("/static", StaticFiles(directory="static"), name="static")`,
`Jinja2Templates(directory="templates")` and `url_for('static', path='css/tokens.css')` (`path`, not
`filename`) · run `flask --app app run --debug` (http://127.0.0.1:5000) or `fastapi dev main.py`
(http://127.0.0.1:8000) · the current-page marker from `request.endpoint`
(`aria-current="page" if request.endpoint == 'menu'`); a page's title and description as `{% block %}`s
in `base.html` (`{{ self.title() }}` reuses one in og:title) · a 404 page in the look needs a small
`@app.errorhandler(404)` in Python: name it in the plan, since it touches their wiring.

**Streamlit** · no templates or stylesheets of your own: the theme lives in `.streamlit/config.toml`
`[theme]`: `primaryColor` = accent, `backgroundColor` = bg, `secondaryBackgroundColor` = bg-2, `textColor`
= text, `linkColor` = accent, `borderColor` = line, `headingFont` = display, `font` = body (a family from
`[[theme.fontFaces]]`, or `"Name:https://fonts.googleapis.com/css2?…"`), `baseFontSize` = 16 or more,
`baseRadius` = radius-2; recent versions add `[theme.light]`, `[theme.dark]` and `[theme.sidebar]`
sections · values in hex (`dk tokens <look> --format json`) · run `streamlit run app.py`
(http://localhost:8501) · limits: layout, widgets and spacing are Streamlit's; CSS injected with
`st.html("<style>…</style>")` targets internal class names that change between versions, so keep it small
and say so; JavaScript draws the page (the no-JavaScript shot is empty).

**Gradio** · a theme object: `gr.themes.Base(font=[gr.themes.GoogleFont("Work Sans"), "system-ui",
"sans-serif"], …).set(body_background_fill=…, body_text_color=…, button_primary_background_fill=…,
button_primary_text_color=…, border_color_primary=…, …)`, each with a `_dark` twin
(`body_background_fill_dark`); hues are named palettes or a `gr.themes.Color(c50=…, …, c950=…)` · Gradio 6
takes `theme=` and `css=` in `demo.launch()`, Gradio 5 in `gr.Blocks(…)` · extra CSS through `css=` with
`elem_id` and `elem_classes` · run `python app.py` (http://127.0.0.1:7860) · limits as Streamlit.

**Reflex, NiceGUI** (briefly) · Reflex: `rx.theme(accent_color=…, radius=…, appearance=…)` (Radix Themes,
so the accent is one of Radix's named scales), your own CSS through `rx.App(stylesheets=["/tokens.css"])`
with the file in `assets/`; `reflex run` (http://localhost:3000). NiceGUI: `ui.colors(primary=…,
secondary=…, accent=…)` (Quasar), `ui.add_head_html('<link …>')` and `ui.add_css(…)` for tokens and fonts;
`python main.py` (http://localhost:8080).

## Ruby on Rails

Views `app/views/<controller>/*.html.erb`, the layout `app/views/layouts/application.html.erb` (head,
`stylesheet_link_tag`, font links), partials such as `app/views/shared/_header.html.erb` rendered with
`<%= render "shared/header" %>`; ViewComponent keeps `app/components/button_component.rb` + `.html.erb`:
change the shared component once · assets: Propshaft (Rails 8) serves `app/assets/stylesheets/*.css` with
digests (`stylesheet_link_tag :app` links them all); Sprockets (older apps) uses the `application.css`
manifest (`*= require tokens`) · Tailwind: tailwindcss-rails v4 builds `app/assets/tailwind/application.css`
(Tailwind 4) into `app/assets/builds/`: put `@import "../stylesheets/tokens.css";` and the `@theme inline`
block there; v3 of the gem used `config/tailwind.config.js` · run `bin/dev` (the server plus the CSS
watcher; `bin/rails server` alone does not rebuild CSS) at http://localhost:3000 · watch: Turbo Drive swaps
pages without a full load, so a script on `DOMContentLoaded` runs once: use `turbo:load`; never edit
`app/assets/builds/`.

## PHP

**Laravel** · Blade views in `resources/views/`; the layout is `layouts/app.blade.php` or a component
layout (`resources/views/components/layouts/app.blade.php`, used as `<x-layouts.app>`); components such as
`<x-button>` in `resources/views/components/`; Livewire, or Inertia with React or Vue in `resources/js/` ·
CSS `resources/css/app.css` (new apps: Tailwind 4, `@import 'tailwindcss'; @source '../views';` and a
`@theme`), loaded by `@vite(['resources/css/app.css', 'resources/js/app.js'])` in the layout: import the
tokens there and add the `--format tailwind4` block · fonts: the starter kits link Bunny Fonts in the
layout: swap that link · run `composer run dev` (server and Vite together; http://localhost:8000) · watch:
without the Vite dev server or `npm run build` the `@vite` tag fails; Tailwind sees only the classes under
its `@source` paths.

**Symfony** · Twig: `templates/base.html.twig` (`{% block stylesheets %}`, `{% block body %}`), pages extend
it · assets: AssetMapper (the default) imports `assets/styles/app.css` from `assets/app.js`, printed with
`{{ importmap('app') }}`; older apps use Webpack Encore (`encore_entry_link_tags`); Tailwind through
symfonycasts/tailwind-bundle (`php bin/console tailwind:build --watch`) · run `symfony server:start`
(https://127.0.0.1:8000) · watch: production needs `php bin/console asset-map:compile`.

**Plain PHP** · `include 'partials/header.php';` keeps the header in one file; any CSS folder · run
`php -S localhost:8000`.

**WordPress, block themes** · `theme.json` (version 3) is the token file: `settings.color.palette` (slug,
name, color), `settings.typography.fontFamilies` (with `fontFace` for files in `assets/fonts/`),
`settings.typography.fontSizes` (each with `fluid: { min, max }`: the phone and desktop sizes),
`settings.spacing.spacingSizes`, `settings.custom` (anything else, printed as `--wp--custom--…`), and
`styles` for elements and blocks; WordPress prints them as `--wp--preset--color--<slug>` and so on ·
templates `templates/*.html`, parts `parts/header.html`, patterns `patterns/*.php` · keep the theme's palette
slugs (its patterns use them) and change the values: hex from `dk tokens <look> --format json` (the editor's
colour picker reads hex best) · run a local WordPress (`npx @wordpress/env start` at http://localhost:8888,
LocalWP, or the user's staging site) · watch: styles changed in the Site Editor are saved in the database
and override `theme.json` (Styles › Revisions, or reset them); work in a child theme or the user's own
theme, never in one that updates.

**WordPress, classic themes** · a child theme: `style.css` with `Template: <parent>`, `functions.php`
enqueuing the tokens (`wp_enqueue_style('dk-tokens', get_stylesheet_directory_uri() . '/tokens.css')`), and
a copy of each parent template you change (`header.php`, `footer.php`). Page builders (Elementor, Divi) keep
global colours and fonts in their own settings: deliver those as a spec, CSS in their custom-CSS box.

## Java

**Spring Boot + Thymeleaf** · templates `src/main/resources/templates/*.html`, shared parts as fragments
(`th:fragment="header"`, `th:replace="~{fragments/header :: header}"`) · static files in
`src/main/resources/static/`, served at `/`: `<link th:href="@{/css/tokens.css}" rel="stylesheet">` · run
`./mvnw spring-boot:run` or `./gradlew bootRun` (http://localhost:8080) · watch: templates are cached;
spring-boot-devtools (or `spring.thymeleaf.cache=false`) shows changes without a restart.

**JSP** · views in `src/main/webapp/WEB-INF/jsp/` (Spring MVC's `spring.mvc.view.prefix` and `suffix`),
static files under `src/main/webapp/`, linked with `<c:url value="/css/tokens.css"/>`; shared parts with
`<%@ include file="header.jspf" %>` · watch: Spring Boot runs JSP only from a war with tomcat-embed-jasper,
not from an executable jar.

**Vaadin, JSF** (briefly) · Vaadin builds the UI in Java but renders web components in a browser, so
`dk shots` works. Vaadin 24: `src/main/frontend/themes/<name>/styles.css` with `@Theme("<name>")`; Vaadin 25:
`@StyleSheet` on the app-shell class loads Lumo or Aura and your own stylesheet (the theme folder still works
behind a feature flag). Map the tokens onto Lumo's properties (`--lumo-primary-color`, `--lumo-base-color`,
`--lumo-body-text-color`, `--lumo-font-family`, `--lumo-border-radius-m`, `--lumo-space-m`); Aura has its
own names, so read its docs first. JSF: Facelets `.xhtml`, `<h:outputStylesheet name="css/tokens.css"/>`
from `resources/`; a PrimeFaces theme through its own variables.

## .NET

**ASP.NET Core Razor Pages, MVC** · `Pages/*.cshtml` or `Views/<Controller>/*.cshtml`; the layout is
`Pages/Shared/_Layout.cshtml` or `Views/Shared/_Layout.cshtml`; partials with `<partial name="_Header" />` ·
static files in `wwwroot/`: `<link rel="stylesheet" href="~/css/tokens.css" asp-append-version="true" />`;
an `Index.cshtml.css` beside a page is scoped and bundled into `<AssemblyName>.styles.css` · run
`dotnet watch` (the URL is printed; see `Properties/launchSettings.json`) · watch: the templates ship
compiled Bootstrap in `wwwroot/lib/`, where `.btn-primary` sets its own `--bs-btn-*` variables, so changing
`--bs-primary` alone does not recolour buttons (§ Component libraries).

**Blazor (Web App)** · components `Components/**/*.razor`, layout `Components/Layout/MainLayout.razor`, the
document head in `Components/App.razor` (`<link rel="stylesheet" href="@Assets["app.css"]" />` in .NET 9 and
later); global CSS `wwwroot/app.css`; a `.razor.css` beside a component is scoped (`::deep` reaches a
child) · MudBlazor themes through `MudTheme` (`PaletteLight`, `PaletteDark`, hex strings, `Typography`,
`LayoutProperties.DefaultBorderRadius`) · run `dotnet watch`.

## Go

**html/template** · templates anywhere (often `templates/` or `web/templates/`, embedded with `//go:embed`),
shared parts with `{{define "header"}}`, `{{template "header" .}}` and `{{block}}`; static files through
`http.FileServer` · tokens in a static `tokens.css` linked from the base template · run `go run .` (the
port is in the code) · watch: html/template escapes values it does not trust in CSS and `style` contexts
(you see `ZgotmplZ`): keep tokens in the static file, never in strings passed to templates.

**templ** · `.templ` components compiled to Go by `templ generate`; layouts are components
(`@Layout() { … }`); often with the Tailwind standalone CLI and htmx · run
`templ generate --watch --proxy=http://localhost:8080` and shoot the proxy address it prints (live
reload) · watch: edit `.templ` files, never the generated `*_templ.go`. **Hugo**: § Plain HTML and static
generators.

## Elixir: Phoenix

HEEx templates: `lib/<app>_web/components/layouts/root.html.heex` (the document head), `layouts.ex` (in 1.8
the app layout is a function component, `<Layouts.app flash={@flash}>`), `core_components.ex` (buttons,
inputs, tables: change them once), pages in `controllers/*_html/*.html.heex` and LiveViews · CSS
`assets/css/app.css`: Phoenix 1.8 uses Tailwind 4 and daisyUI 5, with its light and dark themes declared in
`app.css` (`@plugin "../vendor/daisyui-theme" { name: "light"; … }`): map the look into those blocks
(§ Component libraries, DaisyUI); 1.7 uses Tailwind 3 (`assets/tailwind.config.js`). Tailwind and esbuild
run as standalone binaries from the `tailwind` and `esbuild` packages, no npm · run `mix phx.server`
(http://localhost:4000) · watch: LiveView patches the page, so behaviour that must survive an update goes in
a hook (`phx-hook`), not in `DOMContentLoaded`.

## Shopify

Online Store 2.0 themes: `layout/theme.liquid` (the head: `{{ 'tokens.css' | asset_url | stylesheet_tag }}`),
`sections/*.liquid` with JSON templates in `templates/`, `snippets/`, `blocks/`, `assets/`,
`config/settings_schema.json` (the theme editor's settings: colour schemes, font pickers) and
`config/settings_data.json` (the values the merchant chose) · tokens: themes print their settings as CSS
variables in the layout or a snippet (search the theme for `--color-`); Dawn-family themes print colours as
RGB triples (`--color-background: 255,255,255`, used as `rgb(var(--color-background))`), so set the colour
schemes' values instead of overriding those variables · fonts: `font_picker` settings offer only Shopify's
font library; any other font is uploaded to `assets/` with an `@font-face` · run `shopify theme dev`
(http://127.0.0.1:9292) · watch: never overwrite `settings_data.json`; leave Liquid logic and app blocks
alone.

## Hosted builders: Webflow, Wix, Squarespace, Framer

Their code is not in a folder you can edit: audit the live URL with `dk shots`, then deliver a spec (last
section). Where they take your values: Webflow's Variables (with modes for a dark scheme) and custom code,
Wix Studio's CSS editing, Squarespace's Custom CSS panel and site styles, Framer's colour and text styles.

## Styling systems

**Tailwind v3** · `tailwind.config.js`: `theme: { extend: require('./designkaro.tailwind.cjs') }` from
`--format tailwind3` (hex colours, so `bg-accent/50` works; with `--both`, CSS-variable colours that follow
dark mode) · watch: `content` must list every template type (`./app/views/**/*.erb`,
`./resources/views/**/*.blade.php`, `./lib/**/*.heex`, `./templates/**/*.html`) or classes go missing.

**Tailwind v4** · CSS first: `@import "tailwindcss";`, then `@import "./tokens.css";`, then the
`@theme inline` block from `--format tailwind4`; `@source "../views";` for templates outside the project
root; `@config "./tailwind.config.js";` keeps a v3 config during a move · watch: DesignKaro's tokens share a
few names with Tailwind's own theme (`--font-mono`, `--ease-out`, `--leading-tight`); `tokens.css` is plain
unlayered CSS, so it wins over Tailwind's theme layer, as intended: import it without `layer()`.
`base.css` is the opposite: `@import "./base.css" layer(base);`, so every utility class still wins over it. Remove the
default palette with `@theme { --color-*: initial; }`: `indigo-500` and `purple-600` are where the AI look
comes from.

**CSS Modules** · `*.module.css` per component; tokens stay global and reach in; `:global(…)` for global
selectors, `composes:` for shared rules.

**Sass / SCSS** · `--format scss`, then `@use 'tokens' as t;` and `t.$accent` (`@import` is deprecated in
Dart Sass); add `--hex` when Sass colour functions touch the values (Dart Sass 1.79+ understands oklch,
older Sass and Bootstrap's functions do not); keep printing CSS variables (`:root { --accent: #{t.$accent}; }`
or the `$colors` map loop) so dark mode still works at run time.

**Less** · `--format less`: bracketed values come escaped (`~"…"`) so Less leaves them alone; `--hex` when
Less colour functions (`darken`, `fade`) need them.

**styled-components, Emotion** · a `ThemeProvider` theme whose values are CSS variables
(`colors: { accent: 'var(--accent)' }`), with `tokens.css` loaded globally (`createGlobalStyle`, `Global` or
a plain import): one source, and dark mode without a re-render · watch: in React Server Components, runtime
CSS-in-JS needs client components and an SSR registry; styled-components is in maintenance mode, so never
add it to a project that lacks it.

**vanilla-extract** · zero-runtime `*.css.ts`: `createGlobalTheme(':root', { … })` from the token values,
or `style({ color: 'var(--text)' })` straight onto `tokens.css`.

**UnoCSS** · `uno.config.ts`: `theme: { colors: { bg: 'var(--bg)', … }, fontFamily: { … } }`; the objects
from `--format tailwind3 --both` fit presetWind3; with presetWind4 check its theme key names first.

## Component libraries: theming each to a look

Take the values from `dk tokens <look> --format json --both` (CSS value and hex for every role, in both
schemes). Map roles; never invent hues: a library's second or third colour slot gets the look's band or
accent.

**shadcn/ui** · CSS variables in `globals.css` or `app.css` (`:root` and `.dark`), wired by `@theme inline`.
Write the look's light values into `:root` and its dark values into `.dark`:

| shadcn | look | shadcn | look |
|---|---|---|---|
| `--background`, `--card`, `--popover` | bg | `--foreground`, `--card-foreground`, `--popover-foreground` | text |
| `--primary` | accent | `--primary-foreground` | on-accent |
| `--secondary`, `--muted` | bg-2 | `--muted-foreground` | text-3 |
| `--accent` (a hover surface, not the brand) | bg-3 | `--accent-foreground`, `--secondary-foreground` | text |
| `--border` | line | `--input` (field borders need 3:1) | line-2 |
| `--ring` | accent | `--radius` | radius-2 |

Keep their `--destructive` and `--chart-*` unless the look has its own. Watch: shadcn's `--accent` is not
DesignKaro's `--accent`, so never load `tokens.css` raw beside it; to have both, export it with
`--prefix dk-` and write `--primary: var(--dk-accent)`. The older Tailwind 3 setup stores bare HSL channels
(`--primary: 222 47% 11%`, used as `hsl(var(--primary))`): convert the hex values to that form.

**MUI** · `createTheme({ cssVariables: true, colorSchemes: { light: { palette }, dark: { palette } },
typography, shape })`: `primary.main` = accent, `primary.contrastText` = on-accent, `background.default` =
bg, `background.paper` = bg or bg-2, `text.primary` = text, `text.secondary` = text-2, `divider` = line;
`typography.fontFamily` = the body stack, `h1` to `h6` with the display stack, its weight and the step sizes
(clamp() strings are fine); `shape.borderRadius` = radius-2 in px · watch: MUI computes shades from the
palette, so give hex; only recent versions with `cssVariables: { nativeColor: true }` accept oklch() or
`var(--accent)` there.

**Chakra UI v3** · `createSystem(defaultConfig, defineConfig({ theme: { tokens: { colors, fonts, radii },
semanticTokens: { colors: { bg: { value: { base: '…', _dark: '…' } } } } } }))` in
`<ChakraProvider value={system}>`; values become CSS variables, so oklch() and `var(--bg)` both work; v2
uses `extendTheme({ colors, fonts, radii })`.

**Mantine** · `createTheme({ primaryColor: 'brand', colors: { brand: colorsTuple('#…') }, fontFamily,
headings: { fontFamily, fontWeight }, defaultRadius, radius, spacing })` in `<MantineProvider>` · watch:
every colour is a 10-shade tuple (`colorsTuple` repeats one hex; `primaryShade` picks the index); give hex.

**Ant Design** · `<ConfigProvider theme={{ token: { colorPrimary, colorBgBase, colorTextBase,
colorBgContainer, colorBorder, borderRadius, fontFamily, fontSize: 16 }, components: { … }, algorithm }}>` ·
watch: seed tokens derive the rest with colour maths, so give hex; the default 14px body is under the floor,
so set `fontSize: 16`; `cssVar: true` prints CSS variables.

**Bootstrap 5** · Sass: before `@import "bootstrap/scss/bootstrap";` set `$primary`, `$body-bg`,
`$body-color`, `$link-color`, `$font-family-base`, `$headings-font-family`, `$headings-font-weight`,
`$border-radius`, `$border-radius-sm`, `$border-radius-lg` and `$spacer` from `--format scss --hex` (hex is
required: Bootstrap's functions do colour maths) · CSS only (a CDN, the ASP.NET templates): override
`--bs-body-bg`, `--bs-body-color`, `--bs-body-font-family`, `--bs-border-radius`, `--bs-link-color` and
`--bs-link-color-rgb`, and per component `.btn-primary { --bs-btn-bg; --bs-btn-border-color;
--bs-btn-hover-bg; --bs-btn-color; … }`; dark mode under `[data-bs-theme="dark"]` · watch: utilities read the
`*-rgb` channel variables (`--bs-primary-rgb: 118, 44, 41`).

**Bulma v1** · Sass: `@use "bulma/sass" with ($primary: #…, $family-primary: '…', $radius: …);`; its CSS
variables are HSL parts (`--bulma-primary-h`, `-s`, `-l`), so the Sass route with hex is simpler.

**DaisyUI** · v5 (Tailwind 4): one block per scheme, `@plugin "daisyui/theme" { name: "<look>"; default:
true; color-scheme: light; --color-base-100: bg; --color-base-200: bg-2; --color-base-300: bg-3;
--color-base-content: text; --color-primary: accent; --color-primary-content: on-accent; --color-neutral:
band; --color-neutral-content: on-band; --radius-box: radius-3; --radius-field: radius-2;
--radius-selector: radius-1; --depth: 0; --noise: 0; }`, and a dark one with `prefersdark: true`; oklch
values go in as they are; daisyUI's `secondary` and `accent` get the band or the accent, not a new hue · v4
(Tailwind 3): `daisyui: { themes: [{ <look>: { primary: '#…', 'base-100': '#…', … } }] }` in the config.

**Angular Material** · recent versions: `html { @include mat.theme((color: (primary: <palette>,
theme-type: light), typography: (plain-family: …, brand-family: …), density: 0)); }` in `styles.scss`
(`ng generate @angular/material:theme-color` makes a palette from the accent's hex), then the exact values
on its system variables (`--mat-sys-primary`, `--mat-sys-on-primary`, `--mat-sys-surface`,
`--mat-sys-on-surface`, `--mat-sys-outline`) or through `mat.theme-overrides`.

**Vuetify 3** · `createVuetify({ theme: { defaultTheme: '<look>', themes: { <look>: { dark: false,
colors: { background, surface, primary, 'on-primary', … } } } } })` with hex values.

## Apps without a browser

The design rules still hold: the type scale, the colour roles and one accent, the spacing rhythm, real
content, contrast, 44pt / 48dp touch targets, reduced motion. Tokens come from `dk tokens`; `dk shots` needs
a browser, so checks go through each platform's own tools.

- **Flutter** · `--format flutter --both --out lib/theme/dk_tokens.dart`, then
  `MaterialApp(theme: dkTheme(), darkTheme: dkTheme(brightness: Brightness.dark))` (`phone: false` for
  tablets, desktop and web); fonts in `pubspec.yaml` or the google_fonts package. Flutter web
  (`flutter run -d web-server --web-port 8080`) can be shot, but it paints on a canvas: the pictures help,
  the page checks see nothing.
- **React Native, Expo** · no CSS variables and no oklch: `--format json` and a theme object from its hex
  values and px sizes (NativeWind reads a Tailwind config: `--format tailwind3`); fonts with expo-font. An
  Expo app with web support (`npx expo start --web`) can be shot for a first look; check on a phone too.
- **SwiftUI** · `--format swiftui --both`: `DkColor`, `DkFont` (scales with Dynamic Type), `DkType`,
  `DkSpace`, `DkMotion`; fonts listed under `UIAppFonts`; check in previews and the simulator.
- **Jetpack Compose, Android views** · `--format compose --both` gives `DkTheme { … }`;
  `--format android --both --out app/src/main/res` writes `dk_colors.xml` (plus `values-night/`) and
  `dk_dimens.xml` (phone sizes; `values-sw600dp/` holds the large-screen ones); fonts under `res/font`;
  check in previews or with screenshot tests.
- **Electron, Tauri** · these are web pages in a desktop window, so everything above applies: run the
  renderer's dev server (often Vite at http://localhost:5173) and shoot it. Tauri uses the system WebView
  (WebKit on macOS and Linux, WebView2 on Windows): look at fonts and newer CSS there too; keep window drag
  regions (`-webkit-app-region: drag`, `data-tauri-drag-region`) working.
- **Anything else** (WPF, WinUI, MAUI, Qt, GTK, terminal apps) · `--format json`, mapped by hand into the
  platform's resources.

## Stacks DesignKaro cannot edit directly

Hosted builders (Webflow, Wix, Squarespace, Framer, Carrd, Google Sites, a WordPress.com plan without theme
files), settings that live only in an admin screen, a site you have only as a URL, a compiled bundle with no
source, an app whose screens you cannot run. Never pretend to have changed them. Deliver instead:

1. **The audit:** `dk shots <live URL> --pages …` (any public page: screenshots plus the R checks), ranked as
   in `existing-site.md` § 3.
2. **A written spec** the user or their developer can apply: the look and why; a token table (role, hex,
   oklch, from `dk tokens <look> --format json --both`); the fonts and where to get them; type sizes on
   phone and desktop; spacing and radius; each component's change; page by page what moves, goes or is
   added; the slots that still need material.
3. **Paste-ready pieces where the platform takes them:** a CSS snippet for its custom-CSS box
   (`--format css --hex` plus the component rules), a Tokens Studio file for their designer
   (`--format figma`), DTCG for a design-system team (`--format dtcg`).
4. **Click-by-click steps** for the platform's own panels, and what the user must do themselves.
