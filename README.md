# rawadosabi.github.io

My portfolio website: **[rawadosabi.github.io](https://rawadosabi.github.io)**

I'm Rawad Osabi, a Computer Science student on the Artificial Intelligence track at Effat University. The site shows my projects, 15 certificates, and my CV in English and Arabic.

## What's on the site

- **Projects**, each with its own page, screenshots and story: Souq+, CareConnect and an AI water-network agent.
- **Certificates** with links to verify each one on Coursera.
- **Ask about me:** a small search box that answers questions about my work, running entirely in the browser.
- **CV** downloads in English and Arabic.

## How it's built

Plain HTML, CSS and JavaScript, with no frameworks or build step. The covers, loading screen and hero effects are drawn on canvas.

All the content lives in one file, `js/data.js`, so updating the site means editing that file.

```
index.html     home page
project.html   one page per project (project.html?p=<slug>)
js/data.js     all text, projects and certificates
js/script.js   home page behaviour
js/project.js  project page behaviour
js/covers.js   project cover drawings
css/style.css  styles
```

Run it locally by opening the folder with any static server, for example `python -m http.server`.
