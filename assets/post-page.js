/* Builds a post's navbar, header and contents outline from window.POSTS,
   matching on the folder name in the URL. Any <h1> in the markup is replaced.

   Opt a post in with:
     <script defer src="../assets/posts.js"></script>
     <script defer src="../assets/post-page.js"></script> */
(function () {
  const article = document.getElementById('post');
  if (!article || !window.POSTS) return;

  // Works for both /<slug>/index.html and /<slug>/
  const segments = location.pathname.split('/').filter(Boolean);
  if (segments[segments.length - 1] === 'index.html') segments.pop();
  const slug = segments[segments.length - 1];
  const post = window.POSTS.find(p => p.slug === slug);
  if (!post) return;

  document.title = post.title;

  const navbar = document.createElement('nav');
  navbar.className = 'post-navbar';
  navbar.setAttribute('aria-label', 'Post navigation');

  const menu = document.createElement('button');
  menu.type = 'button';
  menu.className = 'post-navbar-button post-navbar-menu';
  menu.setAttribute('aria-controls', 'post-outline');
  menu.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

  const home = document.createElement('a');
  home.className = 'post-navbar-button post-navbar-home';
  home.href = '../index.html';
  home.setAttribute('aria-label', 'All posts');
  home.title = 'All posts';
  home.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M5.5 9.5V21h13V9.5M9.5 21v-7h5v7"/></svg>';

  const navTitle = document.createElement('span');
  navTitle.className = 'post-navbar-title';
  navTitle.textContent = post.title;
  navTitle.setAttribute('aria-hidden', 'true');

  navbar.append(menu, home, navTitle);
  article.parentNode.insertBefore(navbar, article);

  const header = document.createElement('header');
  header.className = 'post-header';

  const h1 = document.createElement('h1');
  h1.textContent = post.title;

  const subtitle = document.createElement('p');
  subtitle.className = 'subtitle';
  subtitle.textContent = post.blurb;

  const tagRow = document.createElement('div');
  tagRow.className = 'post-metadata';
  post.tags.forEach(tag => {
    const link = document.createElement('a');
    link.className = 'tag';
    link.href = `../index.html#tags=${encodeURIComponent(tag)}`;
    link.textContent = tag;
    tagRow.appendChild(link);
  });

  header.append(h1, subtitle, tagRow);

  // posts.js is canonical: drop any title hardcoded in the markup.
  const staleHeading = article.querySelector('h1');
  if (staleHeading) staleHeading.remove();

  article.insertBefore(header, article.firstChild);
  setupNavbarTitle();
  buildOutline(article, header, menu);

  function setupNavbarTitle() {
    let ticking = false;

    function updateNavbarTitle() {
      ticking = false;
      const titleHasScrolledPast = h1.getBoundingClientRect().bottom <= navbar.getBoundingClientRect().bottom;
      const controlsAreOutsideArticle = home.getBoundingClientRect().right < article.getBoundingClientRect().left;
      navTitle.classList.toggle('visible', titleHasScrolledPast && controlsAreOutsideArticle);
    }

    function scheduleUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateNavbarTitle);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateNavbarTitle();
  }

  function buildOutline(article, header, menu) {
    const headings = [...article.querySelectorAll('h2, h3, h4, h5, h6')];
    if (!headings.length) {
      menu.hidden = true;
      return;
    }

    const usedIds = new Set([...document.querySelectorAll('[id]')].map(el => el.id));
    headings.forEach((heading, index) => {
      if (heading.id) return;
      const stem = heading.textContent.trim().toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `section-${index + 1}`;
      let id = stem;
      let suffix = 2;
      while (usedIds.has(id)) id = `${stem}-${suffix++}`;
      heading.id = id;
      usedIds.add(id);
    });

    const outline = document.createElement('nav');
    outline.id = 'post-outline';
    outline.className = 'post-outline';
    outline.setAttribute('aria-label', 'Contents');

    const outlineHeader = document.createElement('div');
    outlineHeader.className = 'post-outline-header';

    const title = document.createElement('span');
    title.className = 'post-outline-title';
    title.textContent = 'Contents';
    outlineHeader.appendChild(title);

    const body = document.createElement('div');
    body.id = 'post-outline-body';
    body.className = 'post-outline-body';

    const list = document.createElement('ol');
    const links = headings.map(heading => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const level = Number(heading.tagName.slice(1));
      link.className = `post-outline-link level-${level}`;
      link.href = `#${encodeURIComponent(heading.id)}`;
      link.textContent = heading.textContent.trim();
      item.appendChild(link);
      list.appendChild(item);
      return link;
    });

    body.appendChild(list);
    outline.append(outlineHeader, body);

    const content = document.createElement('div');
    content.className = 'post-content';
    while (header.nextSibling) content.appendChild(header.nextSibling);

    const postBody = document.createElement('div');
    postBody.className = 'post-body';
    postBody.append(outline, content);
    article.appendChild(postBody);
    article.classList.add('post-with-outline');

    const narrow = window.matchMedia('(max-width: 1403px)');
    let collapsed = narrow.matches;

    function setCollapsed(value) {
      collapsed = value;
      outline.classList.toggle('collapsed', collapsed);
      body.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
      menu.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      menu.setAttribute('aria-label', collapsed ? 'Open contents' : 'Close contents');
      menu.title = collapsed ? 'Open contents' : 'Close contents';
    }

    menu.addEventListener('click', () => setCollapsed(!collapsed));
    narrow.addEventListener('change', event => setCollapsed(event.matches));
    links.forEach(link => link.addEventListener('click', () => {
      if (narrow.matches) setCollapsed(true);
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !collapsed) setCollapsed(true);
    });
    document.addEventListener('click', event => {
      if (narrow.matches && !collapsed && !outline.contains(event.target) && !menu.contains(event.target)) {
        setCollapsed(true);
      }
    });
    setCollapsed(collapsed);

    let ticking = false;
    function updateActive() {
      ticking = false;
      let active = 0;
      headings.forEach((heading, index) => {
        if (heading.getBoundingClientRect().top <= 80) active = index;
      });
      links.forEach((link, index) => {
        const current = index === active;
        link.classList.toggle('active', current);
        if (current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateActive);
    }, { passive: true });
    updateActive();
  }
})();
