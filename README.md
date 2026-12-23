# Portfolio
**Publish:** upload the contents of this folder to a GitHub repo, then Settings → Pages → Deploy from a branch → main / root.
**Preview locally:** `python3 -m http.server`, then open http://localhost:8000.
**Edit:** all content is in `data/portfolio.json`. Empty fields hide their section.
**Add a project** to `projects` (screenshots go in `assets/`):
`{"title":"","domain":"RAG","problem":"","solution":"","stack":[],"image":"assets/x.png","demo":"","repo":"","evaluation":"","contribution":"","limitations":""}`
**Capstone:** `{"title":"","problem":"","architecture":"","evaluation":"","contribution":"","limitations":"","demo":"","repo":""}`
**Contact form:** set `formspree` to your endpoint URL; if empty it uses mailto.
