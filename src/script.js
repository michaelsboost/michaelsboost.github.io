window.App = function App() {
  return {
    dark: JSON.parse(localStorage.getItem("michaelsboost-darkTheme")) ?? true,
    init() {
      // Apply initial theme class
      this.theme();

      // Watch for changes to `dark` and save them
      this.$watch("dark", value => {
        localStorage.setItem("michaelsboost-darkTheme", JSON.stringify(value));
        this.theme();
      });

      this.setView();
      window.addEventListener("hashchange", () => this.setView());
    },
    view: window.location.hash,
    setView() {
      this.view = window.location.hash;
      if (this.view === "#free" && !this.projectsRequested) {
        this.projectsRequested = true;
        this.loadProjects();
      }
    },
    icons: {
      className: "w-8",
      svgTemplate(val, path) {
        return `<svg class="${val}" xmlns="http://www.w3.org/2000/svg" 
          :class="dark ? 'text-white' : 'text-black'" :fill="dark ? 'black' : 'white'" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">${path}</svg>`;
      },
      moon(val) {
        const path = `<path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />`;
        return this.svgTemplate(val, path);
      },
      sun(val) {
        const path = `<path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />`;
        return this.svgTemplate(val, path);
      },
    },
    theme() {
      document.documentElement.classList.toggle("dark", this.dark);
      document.documentElement.setAttribute("data-theme", this.dark ? "dark" : "light");
    },
    activeCategory: 'apps',
    categories: ['apps', 'books'],
    apps: [],
    projectStatus: 'Loading projects from GitHub…',
    projectQuery: '',
    get filteredApps() {
      const q = this.projectQuery.trim().toLowerCase();
      return this.apps.filter(a => [a.name, a.description, ...a.tags].join(' ').toLowerCase().includes(q));
    },
    async loadProjects() {
      if (this.projectsLoading) return;
      this.projectsLoading = true;
      const key = 'michaelsboost-projects-v1';
      try {
        this.apps = JSON.parse(localStorage.getItem(key)) || [];
      } catch {
        // Storage may be unavailable.
      }
      try {
        const repos = [];
        for (let page = 1; ; page++) {
          const response = await fetch(`https://api.github.com/users/michaelsboost/repos?type=owner&per_page=100&page=${page}`);
          if (!response.ok) throw new Error('GitHub ' + response.status);
          const batch = await response.json();
          repos.push(...batch);
          if (batch.length < 100) break;
        }
        const safe = value => {
          try {
            const u = new URL(value);
            return u.protocol === 'https:' ? u.href : '';
          } catch {
            return '';
          }
        };
        this.apps = repos.filter(r => !r.disabled && !r.private).map(r => {
          const base = `https://raw.githubusercontent.com/michaelsboost/${encodeURIComponent(r.name)}/${encodeURIComponent(r.default_branch)}/imgs/`;
          return {
            name: r.name,
            description: r.description || '',
            tags: r.topics || [],
            image: base + 'promo.png',
            repo: safe(r.html_url),
            url: (safe(r.homepage) || (r.has_pages ? `https://michaelsboost.github.io/${encodeURIComponent(r.name)}/` : '')).replace(/^https:\/\/michaelsboost\.github\.io(?=\/|$)/i, 'https://michaelsboost.com')
          };
        }).sort((a,b) => a.name.localeCompare(b.name));
        this.projectStatus = `${this.apps.length} projects · Synced with GitHub`;
        try {
          localStorage.setItem(key, JSON.stringify(this.apps));
        } catch {
          // The live catalog remains available.
        }
      } catch {
        this.projectStatus = this.apps.length
          ? 'GitHub unavailable · Showing cached projects'
          : 'Unable to load projects. Browse GitHub below or retry.';
      } finally {
        this.projectsLoading = false;
      }
    },
    projectsLoading: false,
    books: [
      // Survival (Most Important)
      {
        name: 'Survival: A Blueprint for Self-Reliance in the Wilderness and Modern World',
        shortName: 'Survival Guide',
        image: 'https://public-files.gumroad.com/1p7bw6b82cd7git95nabkdqbq3wu',
        url: 'https://michaelsboost.gumroad.com/l/survival-a-blueprint-for-self-reliance?layout=profile',
        color: 'amber'
      },
      {
        name: 'Homeless Survival Guide',
        shortName: 'Homeless Survival',
        image: 'https://public-files.gumroad.com/hp3t44e2w1iyd4nc35dx8cxz9xur',
        url: 'https://michaelsboost.gumroad.com/l/homeless-survival-guide?layout=profile',
        color: 'amber'
      },
      
      // Finance & Trading
      {
        name: 'New Trader Blueprint: The Ultimate Beginner\'s Guide to Becoming a Disciplined Trader',
        shortName: 'Trader Blueprint',
        image: 'https://public-files.gumroad.com/ly68nvy1h7t06edj69wps3fnf5wr',
        url: 'https://michaelsboost.gumroad.com/l/new-trader-blueprint?layout=profile',
        color: 'red'
      },
      {
        name: 'Trading Rules: A Discipline-First Approach to Consistent Profits',
        shortName: 'Trading Rules',
        image: 'https://public-files.gumroad.com/e7wcy56ucxy2hvw3b7v28x05ph6d',
        url: 'https://michaelsboost.gumroad.com/l/aaojw?layout=profile',
        color: 'orange'
      },
      {
        name: 'Mastering Your Finances: A Comprehensive Guide to Budgeting',
        shortName: 'Master Finances',
        image: 'https://public-files.gumroad.com/j423zpm8rfk7yb598ccnpp3niuhd',
        url: 'https://michaelsboost.gumroad.com/l/mastering-your-finances?layout=profile',
        color: 'purple'
      },
      {
        name: 'Smart Money Saving Habits: A Guide to Financial Efficiency',
        shortName: 'Money Habits',
        image: 'https://public-files.gumroad.com/f50h4yldp2n8k8ntdcds0tfdnrq5',
        url: 'https://michaelsboost.gumroad.com/l/smart-money-saving-habits?layout=profile',
        color: 'emerald'
      },
      {
        name: 'The Digital Money Matrix: Exploring Diverse Online Avenues',
        shortName: 'Money Matrix',
        image: 'https://public-files.gumroad.com/8j4310ut9049ys1pfmyazduigv77',
        url: 'https://michaelsboost.gumroad.com/l/digital-money-matrix?layout=profile',
        color: 'cyan'
      },
      {
        name: 'Understanding Charitable Contribution Deductions',
        shortName: 'Tax Deductions',
        image: 'https://public-files.gumroad.com/8s7lprf5kmatycj4xhvec8bf7rru',
        url: 'https://michaelsboost.gumroad.com/l/UnderstandingCharitableContributionDeductions?layout=profile',
        color: 'red'
      },
      
      // Business & Career
      {
        name: 'Peter the Panda\'s Business Journey: A Tale of Mentorship and Success',
        shortName: 'Business Journey',
        image: 'https://public-files.gumroad.com/tx664npcd0jsqyax8b9sch3x8xnp',
        url: 'https://michaelsboost.gumroad.com/l/peter-the-pandas-mentorship?layout=profile',
        color: 'blue'
      },
      {
        name: 'How To Find The Right Mentor',
        shortName: 'Find a Mentor',
        image: 'https://public-files.gumroad.com/rilwqlmrrep6x26pzr3winaafy06',
        url: 'https://michaelsboost.gumroad.com/l/how-to-find-the-right-mentor?layout=profile',
        color: 'green'
      },
      {
        name: 'Guide To eBay Reselling',
        shortName: 'eBay Reselling',
        image: 'https://public-files.gumroad.com/03781r9wglneufu1svfscz3mtldj',
        url: 'https://michaelsboost.gumroad.com/l/guide-to-ebay-reselling?layout=profile',
        color: 'yellow'
      },
      
      // App Development (Last)
      {
        name: 'A Decade Of Making Apps',
        shortName: 'App Development',
        image: 'https://public-files.gumroad.com/mx2xndew53u3sfrkofot43sngexe',
        url: 'https://michaelsboost.gumroad.com/l/a_decade_of_making_apps?layout=profile',
        color: 'indigo'
      }
    ],
    storeData: {
      courses: [
        {
          title: "Graphic Design Bootcamp",
          description: " Master professional graphic design using only free software. Learn layout, typography, branding, and digital design from scratch.",
          image: "https://michaelsboost.com/imgs/site/graphicdesign.png",
          link: "https://www.udemy.com/course/graphic-design-bootcamp-with-only-free-software/",
          badge: "🎓 Bestselling Course",
          features: [
            "🎥 11.5 hours on-demand video", 
            "📱 Access on mobile and TV", 
            "🔄 Full lifetime access", 
            "🏆 Certificate of completion"
          ],
          buttonText: "Enroll Now",
          buttonClass: "from-purple-500 to-pink-500"
        }
      ],
      merch: [
        {
          title: "Premium Apparel",
          description: "T-shirts & Hoodies",
          image: "https://michaelsboost.com/imgs/store/1.jpg",
          link: "https://michaelsboost-store.creator-spring.com/",
          type: "merch",
          hoverText: "Shop Now →"
        },
        {
          title: "Accessories",
          description: "Mugs & Stickers",
          image: "https://michaelsboost.com/imgs/store/2.jpg",
          link: "https://michaelsboost-store.creator-spring.com/",
          type: "merch",
          hoverText: "Shop Now →"
        }
      ],
      ebooks: [
        {
          title: "Digital Money Matrix",
          description: "Finance Guide",
          image: "https://michaelsboost.com/imgs/books/thedigitalmoneymatrix.webp",
          link: "https://michaelsboost.gumroad.com/l/digital-money-matrix",
          type: "ebook",
          hoverText: "Get eBook →"
        },
        {
          title: "eBay Reselling Guide",
          description: "Business Strategy",
          image: "https://michaelsboost.com/imgs/books/guidetoebayreselling.webp",
          link: "https://michaelsboost.gumroad.com/l/guide-to-ebay-reselling?layout=profile",
          type: "ebook",
          hoverText: "Get eBook →"
        }
      ]
    },
    artData: [
      {
        title: "Smile or Mask",
        image: "https://michaelsboost.com/imgs/art/1.jpg",
        link: "https://www.deviantart.com/michaelsboost/art/Smile-or-Mask-756882506",
        platform: "deviantart",
        hoverText: "View on DeviantArt →"
      },
      {
        title: "Graphic Design Course",
        image: "https://michaelsboost.com/imgs/art/2.webp", 
        link: "https://michaelsboost.com/graphicdesign",
        platform: "portfolio",
        hoverText: "View Course →"
      },
      {
        title: "Flat 3D Rubix Cube Animation",
        image: "https://michaelsboost.com/imgs/art/3.gif",
        link: "https://dribbble.com/shots/7186890-Flat-3D-Rubix-Cube-Animation",
        platform: "dribbble",
        hoverText: "View on Dribbble →"
      },
      {
        title: "M is for Meditation",
        image: "https://michaelsboost.com/imgs/art/4.gif",
        link: "https://dribbble.com/shots/7572523-M-is-for-Meditation",
        platform: "dribbble", 
        hoverText: "View on Dribbble →"
      }
    ],
    interviewsData: [
      {
        title: "E-commerce Success Story",
        host: "Christianna Hurt",
        guest: "Michael Schwartz",
        description: "Forbes 2021 The Next 1000 lister Christianna Hurt interviews me about my e-commerce success",
        image: "https://michaelsboost.com/imgs/interviews/christianna.webp",
        imageSrcset: "https://michaelsboost.com/imgs/interviews/christianna-640w.webp 640w, https://michaelsboost.com/imgs/interviews/christianna-1280w.webp 1280w",
        links: [
          {
            text: "Watch Interview",
            url: "https://www.instagram.com/tv/CvauGNXId8c/?igsh=MXhhMDI1NWtwMmJmeQ==",
            platform: "instagram"
          }
        ],
        badge: "💰 E-commerce"
      },
      {
        title: "Exploring Tax Lien Investing",
        host: "Michael Schwartz",
        guest: "Nolan Sandburn", 
        description: "Discover tax lien investing: what it is, how it works, benefits for beginners, and how to get started in this unique investment opportunity",
        image: "https://michaelsboost.com/imgs/interviews/nolan.webp",
        imageSrcset: "https://michaelsboost.com/imgs/interviews/nolan-640w.webp 640w, https://michaelsboost.com/imgs/interviews/nolan-1280w.webp 1280w",
        links: [
          {
            text: "Watch Part 1",
            url: "https://www.youtube.com/watch?v=QccM-vV3Wpk",
            platform: "youtube"
          },
          {
            text: "Watch Part 2", 
            url: "https://www.youtube.com/watch?v=xjgVjJah1L8",
            platform: "youtube"
          },
          {
            text: "Watch Part 3",
            url: "https://www.youtube.com/watch?v=gG8anBuwThg",
            platform: "youtube"
          }
        ],
        badge: "🏦 Investing"
      }
    ]
  };
}

document.addEventListener("alpine:init", () => {
  Alpine.data("observeSections", () => ({
    view: window.location.hash,
    init() {
      // Small delay to ensure DOM is updated, then re-observe
      setTimeout(() => {
        this.observeSections();
      }, 100);
      
      window.addEventListener("hashchange", this.handleHashChange.bind(this));
      
  
      // Initialize typewriter after a small delay to ensure DOM is ready
      setTimeout(() => {
        initSimpleTypewriter();
      }, 100);
    },
    handleHashChange() {
      this.view = window.location.hash;

      // Scroll to top after the new view renders
      this.$nextTick(() => {
        document.getElementById('appScroll').scrollTo({ top: 0, left: 0, behavior: "smooth" });
      });
  
      // Small delay to ensure DOM is updated, then re-observe
      setTimeout(() => {
        this.observeSections();
      }, 100);
    },
    observeSections() {
      const headers = document.querySelectorAll("#archive h1");
      const sections = document.querySelectorAll(`#archive [data-view]`);

      // Don't animate sections if we're on #view (we'll use fade instead)
      if (this.view === '#view') return;

      // Wrap each character in divs for headers
      headers.forEach((header) => {
        if (header.dataset.animated) return;
        header.dataset.animated = "1";
        header.innerHTML = [...header.textContent.trim()]
          .map(
            (char) =>
              `<div class="inline-block">${char === " " ? "&nbsp;" : char}</div>`,
          )
          .join("");
      });

      const animateItems = (items, yValue, duration, ease, stagger) => {
        if (!window.gsap) return;
        gsap.fromTo(
          items,
          { opacity: 0, scale: 0, y: yValue },
          { opacity: 1, scale: 1, y: 0, duration, ease, stagger },
        );
      };
      
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (entry.target.tagName === "H1") {
                animateItems(
                  entry.target.querySelectorAll("div"),
                  90,
                  2,
                  "elastic.out(1.2, 0.5)",
                  0.03,
                );
              }
            }
          });
        },
        { threshold: 0.5 },
      );

      [...headers, ...sections].forEach((element) => observer.observe(element));
    }
  }));
});

// Typewriter Animation
function initSimpleTypewriter() {
  const typeElements = document.querySelectorAll('#archive .type-it');
  
  typeElements.forEach((element, index) => {
    const text = element.textContent;
    element.textContent = '';
    
    // Create intersection observer for scroll trigger
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          typeWriterEffect(element, text, index * 1000); // Stagger by 1 second
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    
    observer.observe(element);
  });
}
function typeWriterEffect(element, text, delay) {
  setTimeout(() => {
    let i = 0;
    element.textContent = '';
    
    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, 30);
      }
    }
    
    type();
  }, delay);
}
(function () { function boot() { const root = document.querySelector('#cinema'); if (!root || root.dataset.ready)
    return; root.dataset.ready = 1; const journey = document.querySelector('#journey'), scenes = [...journey.children], steps = document.querySelector('#steps'); let index = 0, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, audio, gain, paused = false; function go(i) { i = Math.max(0, Math.min(scenes.length - 1, i)); journey.scrollTo({ top: scenes[i].offsetTop, behavior: quiet ? 'auto' : 'smooth' }); } function update(i) { index = i; document.querySelector('#next').setAttribute('aria-label', i === scenes.length - 1 ? 'Continue to personal website' : 'Next chapter'); scenes.forEach((s, j) => s.classList.toggle('active', j === i)); [...steps.children].forEach((s, j) => s.classList.toggle('on', j === i)); document.querySelector('#progress').style.width = (i + 1) / scenes.length * 100 + '%'; } scenes.forEach((s, i) => { let b = document.createElement('button'); b.setAttribute('aria-label', 'Chapter ' + (i + 1)); b.onclick = () => go(i); steps.append(b); }); journey.addEventListener('scroll', () => update(Math.max(0, Math.min(scenes.length - 1, Math.round(journey.scrollTop / journey.clientHeight)))), { passive: true }); update(0); document.querySelector('#next').onclick = () => { if (index === scenes.length - 1) {
    document.querySelector('.finish').click();
}
else
    go(index + 1); }; document.querySelector('#prev').onclick = () => go(index - 1); document.querySelector('#brand').onclick = () => go(0); root.classList.toggle('quiet', quiet); document.querySelector('#hold').onclick = () => { paused = !paused; document.querySelector('#hold').textContent = paused ? 'Continue when ready' : 'Stay here'; }; document.addEventListener('keydown', e => { if (root.hidden || document.querySelector('#screen').open || /INPUT|BUTTON|TEXTAREA/.test(e.target.tagName))
    return; if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
    e.preventDefault();
    go(index + 1);
} if (['ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    go(index - 1);
} }); document.querySelectorAll('[data-archive]').forEach(b => b.onclick = () => { root.hidden = true; document.querySelector('#archive').hidden = false; if (audio) audio.suspend(); location.hash = b.dataset.archive; }); document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => window.dispatchEvent(new CustomEvent('mb:navigate', { detail: b.dataset.page }))); document.querySelector('#backCinema').onclick = () => { history.pushState(null, '', location.href.split('#')[0]); window.dispatchEvent(new Event('hashchange')); }; const films = { dominion: ['Dominion', 'Graphic animal abuse and slaughter.', 'https://www.dominionmovement.com/watch', ''], earth: ['Our planet', 'Environmental destruction and wildlife loss.', 'https://www.unep.org/', ''], human: ['Human conflict', 'Reporting may contain disturbing imagery.', 'https://www.icrc.org/en', ''] }; let chosen; const dialog = document.querySelector('#screen'), player = document.querySelector('#player'); document.querySelectorAll('[data-film]').forEach(b => b.onclick = () => { chosen = films[b.dataset.film]; document.querySelector('#filmTitle').textContent = chosen[0]; document.querySelector('#warning').textContent = chosen[1]; document.querySelector('#external').href = chosen[2]; document.querySelector('#playFilm').hidden = !chosen[3]; dialog.showModal(); }); document.querySelector('#playFilm').onclick = () => { let f = document.createElement('iframe'); f.src = chosen[3]; f.title = chosen[0]; f.allowFullscreen = true; f.allow = 'encrypted-media; picture-in-picture'; player.replaceChildren(f); }; document.querySelector('#closeFilm').onclick = () => dialog.close(); dialog.addEventListener('close', () => player.replaceChildren()); const c = document.querySelector('#field'), gl = c.getContext('webgl'); if (!gl)
    return; const shader = (type, src) => { let s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }; let program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r;uniform float t,k;void main(){vec2 p=(gl_FragCoord.xy-r*.5)/r.y;float a=atan(p.y,p.x),d=length(p);float wave=sin(24.*d-2.*t+3.*sin(a*5.+t*.3));float ring=exp(-18.*abs(d-.28-.04*sin(a*7.+t*.2)));float threads=pow(max(0.,sin(a*32.+d*18.+wave)),12.);vec3 cold=vec3(.10,.34,.29),warm=vec3(.48,.10,.07);vec3 col=mix(cold,warm,step(2.5,k)*(1.-step(4.5,k)));gl_FragColor=vec4(col*(ring*.8+threads*exp(-4.*d)*.22+wave*.035),1.);}`)); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    return; gl.useProgram(program); let buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); let loc = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); let R = gl.getUniformLocation(program, 'r'), T = gl.getUniformLocation(program, 't'), K = gl.getUniformLocation(program, 'k'); function draw(ms) { requestAnimationFrame(draw); if (root.hidden || document.hidden || index !== 5)
    return; let w = Math.min(1400, c.clientWidth), h = Math.min(1400, c.clientHeight); if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    gl.viewport(0, 0, w, h);
} gl.uniform2f(R, w, h); gl.uniform1f(T, quiet || paused ? 0 : ms * .001); gl.uniform1f(K, index); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } requestAnimationFrame(draw); } if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
else
    boot(); })();
;
(function () {
    function init() {
        const $ = id => document.getElementById(id), root = $('cinema');
        if (!root || root.dataset.filmReady)
            return;
        root.dataset.filmReady = '1';
        const journey = $('journey'), scenes = [...journey.children];
        let filmOn = !matchMedia('(prefers-reduced-motion: reduce)').matches, active = -1, witness = false, running = false, start = 0, raf = 0;
        const media = { "1": [["https://upload.wikimedia.org/wikipedia/commons/5/51/Red_fox_%28Vulpes_vulpes%29_kit.webm", "https://commons.wikimedia.org/wiki/File:Red_fox_%28Vulpes_vulpes%29_kit.webm", "Wild fox · Lubo Ondrasko · CC BY 3.0"], ["https://upload.wikimedia.org/wikipedia/commons/7/7c/Birds_living_in_their_natural_habitat.webm", "https://commons.wikimedia.org/wiki/File:Birds_living_in_their_natural_habitat.webm", "Birds in Ghana · Kwameghana · CC BY-SA 4.0"], ["https://upload.wikimedia.org/wikipedia/commons/7/74/Elephant.webm", "https://commons.wikimedia.org/wiki/File:Elephant.webm", "Mole National Park · OJjnr · CC0"], ["https://upload.wikimedia.org/wikipedia/commons/d/d5/Affectionate_lions.webm", "https://commons.wikimedia.org/wiki/File:Affectionate_lions.webm", "Affectionate lions · credits and license at source"], ["https://upload.wikimedia.org/wikipedia/commons/f/f8/010_Baby_African_bush_elephant_resting_its_head_at_Queen_Elizabeth_National_Park_Video_by_Giles_Laurent.webm", "https://commons.wikimedia.org/wiki/File:010_Baby_African_bush_elephant_resting_its_head_at_Queen_Elizabeth_National_Park_Video_by_Giles_Laurent.webm", "Baby elephant · Giles Laurent · credits and license at source"], ["https://upload.wikimedia.org/wikipedia/commons/c/c9/009_Olive_baboon_grooming_at_Queen_Elizabeth_National_Park_Video_by_Giles_Laurent.webm", "https://commons.wikimedia.org/wiki/File:009_Olive_baboon_grooming_at_Queen_Elizabeth_National_Park_Video_by_Giles_Laurent.webm", "Baboon grooming · Giles Laurent · credits and license at source"]], "2": [["https://upload.wikimedia.org/wikipedia/commons/9/97/12_November_2018_Israeli_shelling_of_Gaza_buildings.webm", "https://commons.wikimedia.org/wiki/File:12_November_2018_Israeli_shelling_of_Gaza_buildings.webm", "Gaza · Ahmad Alqurna · November 2018 · CC BY 3.0 · https://creativecommons.org/licenses/by/3.0/"]], "4": [["https://upload.wikimedia.org/wikipedia/commons/9/90/Plastic_Waste.webm", "https://commons.wikimedia.org/wiki/File:Plastic_Waste.webm", "Plastic waste in a gutter, Ghana · Amuzujoe · source credits"], ["https://upload.wikimedia.org/wikipedia/commons/7/7f/Scavenging_on_Solomon_Islands_Ranadi_Landfill_%281%29.webm", "https://commons.wikimedia.org/wiki/File:Scavenging_on_Solomon_Islands_Ranadi_Landfill_%281%29.webm", "Ranadi landfill, Solomon Islands · source credits"]], "6": [["https://d34w7g4gy10iej.cloudfront.net/video/1312/DOD_101055584/DOD_101055584-720x480-1992k.mp4", "https://commons.wikimedia.org/wiki/File:BirdRescue_%28314619%29.webm", "Rescuing sick birds · Shawn Eggert / US Coast Guard · public domain", 12, 30], ["https://upload.wikimedia.org/wikipedia/commons/7/78/BirdRescue_%28314619%29.webm", "https://commons.wikimedia.org/wiki/File:BirdRescue_%28314619%29.webm", "Rescuing sick birds · Shawn Eggert / US Coast Guard · public domain", 12, 30], ["https://upload.wikimedia.org/wikipedia/commons/f/f8/Volunteers_participate_in_a_beach_cleanup_on_Diego_Garcia_%28989717%29.webm", "https://commons.wikimedia.org/wiki/File:Volunteers_participate_in_a_beach_cleanup_on_Diego_Garcia_%28989717%29.webm", "Volunteers restoring wildlife habitat · Brian Sipe / US Navy"]], "7": [["https://upload.wikimedia.org/wikipedia/commons/2/22/Planting_Trees_in_West_Virginia.webm", "https://commons.wikimedia.org/wiki/File:Planting_Trees_in_West_Virginia.webm", "Restoring native forests · VOA / Zulima Palacio · source credits"], ["https://upload.wikimedia.org/wikipedia/commons/a/ac/People%27s_Garden_Volunteers_%2820220922-FPAC-LSC-0124%29.webm", "https://commons.wikimedia.org/wiki/File:People%27s_Garden_Volunteers_%2820220922-FPAC-LSC-0124%29.webm", "Community garden volunteers · USDAgov · source credits"], ["https://upload.wikimedia.org/wikipedia/commons/d/d6/People%27s_Garden_Volunteers_%2820220922-FPAC-LSC-0116%29.webm", "https://commons.wikimedia.org/wiki/File:People%27s_Garden_Volunteers_%2820220922-FPAC-LSC-0116%29.webm", "Community garden volunteers · USDAgov · source credits"]] };
        const direct = $('directFilm');
        let consent = false;
        const movie = 'https://archive.org/download/dominion-2018_202203/Dominion_2018_1080p.mp4';
        let context, master, channels = [], soundOn = false, manualPause = false;
        function audioSetup() { if (context)
            return; context = new (window.AudioContext || window.webkitAudioContext)(); master = context.createGain(); master.gain.value = .22; master.connect(context.destination); let buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate), a = buffer.getChannelData(0), last = 0; for (let i = 0; i < a.length; i++) {
            last = (last + Math.random() * .04 - .02) / 1.025;
            a[i] = last * 5;
        } for (let i = 0; i < 8; i++) {
            let g = context.createGain();
            g.gain.value = 0;
            g.connect(master);
            channels.push(g);
            if (i === 3)
                continue;
            let n = context.createBufferSource(), f = context.createBiquadFilter();
            n.buffer = buffer;
            n.loop = true;
            f.type = i === 2 ? 'bandpass' : 'lowpass';
            f.frequency.value = [1800, 800, 240, 0, 130, 450, 2300, 650][i];
            n.connect(f).connect(g);
            n.start();
            if (i !== 5) {
                let o = context.createOscillator(), og = context.createGain();
                o.type = i === 2 || i === 4 ? 'triangle' : 'sine';
                o.frequency.value = [196, 98, 48, 0, 41, 0, 220, 147][i];
                og.gain.value = .045;
                o.connect(og).connect(g);
                o.start();
            }
        } setInterval(() => { if (!soundOn || active !== 0 || root.hidden || document.hidden)
            return; let o = context.createOscillator(), g = context.createGain(), t = context.currentTime; o.frequency.setValueAtTime(1200 + Math.random() * 900, t); o.frequency.exponentialRampToValueAtTime(700 + Math.random() * 600, t + .18); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.025, t + .035); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g).connect(channels[active]); o.start(t); o.stop(t + .24); }, 850); }
        async function toggleSound(on) { soundOn = on; if (!on) {
            root.querySelectorAll('video').forEach(v => v.muted = true);
            if (master && context)
                master.gain.setValueAtTime(0, context.currentTime);
        } try {
            if (on) {
                try {
                    audioSetup();
                    context.resume().catch(() => { });
                }
                catch (e) { }
            }
            $('sound').textContent = on ? 'Sound on' : 'Sound off';
            sync();
        }
        catch (e) {
            $('sound').textContent = 'Sound unavailable';
        } }
        $('sound').onclick = () => toggleSound(!soundOn);
        window.addEventListener('pointerdown', () => { if (soundOn && active === 2) {
            const v = scenes[2].querySelector('video');
            if (v && !v.paused && v.muted) {
                v.muted = false;
                v.play().catch(() => { v.muted = true; });
            }
        } });
        function loadClip(i, n) { let s = scenes[i], v = s.querySelector('video'), list = media[i]; n = (n + list.length) % list.length; v.dataset.clip = n; delete v.dataset.failed; delete v.dataset.pending; v.dataset.loadedAt = Date.now(); let clip = list[n]; v.muted = true; v.pause(); v.classList.remove('playing'); v.src = clip[0]; v.dataset.start = clip[3] || 0; v.dataset.end = clip[4] || 0; v.loop = !Number(v.dataset.start) && !Number(v.dataset.end); if (i === 4) {
            let file = clip[0].split('/').pop();
            v.poster = 'https://commons.wikimedia.org/wiki/Special:FilePath/Struggle_for_survival_in_the_landfill.jpg?width=1200';
        } s.querySelector('.clip-source').href = clip[1]; s.querySelector('.clip-source').textContent = clip[2]; s.querySelector('.clip-status').textContent = 'Loading film…'; v.load(); }
        Object.keys(media).forEach(key => { let i = Number(key), s = scenes[i], v = s.querySelector('video'); let advance = () => { loadClip(i, Number(v.dataset.clip || 0) + 1); sync(); }; s.querySelector('.clip-next').onclick = advance; const repeat = () => { if (active !== i || root.hidden || document.hidden || $('screen').open)
            return; v.currentTime = Number(v.dataset.start) || 0; sync(); }; v.addEventListener('ended', repeat); v.addEventListener('loadedmetadata', () => { let t = Number(v.dataset.start); if (t > 0 && t < v.duration)
            v.currentTime = t; }); v.addEventListener('timeupdate', () => { let end = Number(v.dataset.end); if (end > 0 && v.currentTime >= end && active === i)
            repeat(); }); v.addEventListener('loadeddata', () => { if (v.videoWidth > 0)
            v.classList.add('playing'); }); v.addEventListener('playing', () => { if (active !== i || root.hidden || document.hidden || $('screen').open) {
            v.muted = true;
            v.pause();
            return;
        } if (v.videoWidth > 0)
            v.classList.add('playing'); v.dataset.attempts = 0; delete v.dataset.pending; s.querySelector('.clip-status').textContent = ''; }); v.addEventListener('error', () => { v.dataset.failed = 1; v.classList.remove('playing'); s.querySelector('.clip-status').textContent = 'Film unavailable · trying alternative'; if (active === i && Number(v.dataset.attempts || 0) < media[i].length - 1) {
            v.dataset.attempts = Number(v.dataset.attempts || 0) + 1;
            setTimeout(() => { if (active === i && v.dataset.failed)
                advance(); }, 300);
        }
        else {
            s.querySelector('.clip-status').textContent = 'Film unavailable · open source or retry.';
        } }); });
        function stopWitness() { direct.pause(); direct.muted = true; }
        function sync() { let i = Math.max(0, Math.min(scenes.length - 1, Math.round(journey.scrollTop / Math.max(1, journey.clientHeight)))); if (i !== active) {
            if (active === 3)
                stopWitness();
            if (active === 5)
                stopBreath();
            active = i;
            manualPause = false;
            if (i === 5 && !root.classList.contains('quiet') && !running)
                $('breathStart').click();
        } let visible = !root.hidden && !document.hidden && !$('screen').open; const filmChapter = Boolean(media[i]) || i === 3; if (master && context) {
            master.gain.cancelScheduledValues(context.currentTime);
            master.gain.setValueAtTime(soundOn && visible && !filmChapter ? .22 : 0, context.currentTime);
        } channels.forEach((g, j) => { g.gain.cancelScheduledValues(context.currentTime); g.gain.setValueAtTime(soundOn && visible && !filmChapter && j === i ? 1 : 0, context.currentTime); }); root.querySelectorAll('video').forEach(v => { if (v.closest('.scene') !== scenes[i] && !scenes[i].contains(v) || !visible || !soundOn)
            v.muted = true; if (!scenes[i].contains(v) || !visible)
            v.pause(); }); scenes.forEach((s, j) => { let v = s.querySelector('video.cinematic-video'); if (!v)
            return; if (j === i && filmOn && visible && !root.classList.contains('quiet') && (j !== 2 || consent)) {
            if (!v.getAttribute('src'))
                loadClip(j, 0);
            v.muted = !soundOn;
            v.defaultMuted = false;
            v.volume = 1;
            if (v.paused && !v.dataset.failed && !v.dataset.pending) {
                v.dataset.pending = '1';
                const src = v.src;
                v.play().catch(async (err) => { if (!v.muted && err.name === 'NotAllowedError') {
                    v.muted = true;
                    try {
                        await v.play();
                        s.querySelector('.clip-status').textContent = 'Tap Sound to enable film audio';
                        return;
                    }
                    catch (e) { }
                } if (err.name !== 'AbortError' && v.src === src && active === j) {
                    v.dataset.failed = 1;
                    v.dispatchEvent(new Event('error'));
                } }).finally(() => { if (v.src === src)
                    delete v.dataset.pending; });
            }
        }
        else {
            v.muted = true;
            v.pause();
        } }); if (i === 3 && consent && filmOn && visible && !manualPause && !root.classList.contains('quiet')) {
            if (!direct.getAttribute('src')) {
                direct.src = movie + '#t=600';
            }
            direct.muted = !soundOn;
            if (direct.paused)
                direct.play().catch(() => { direct.muted = true; direct.play().catch(() => { }); });
        }
        else
            stopWitness();  }
        
        $('enterJourney').onclick = () => { consent = true; toggleSound(true); $('next').click(); };
        $('silentEntry').onclick = () => { consent = true; toggleSound(false); $('next').click(); };
        $('witnessToggle').onclick = () => { if (!consent) {
            consent = confirm('This film contains graphic animal suffering and slaughter. Continue?');
            if (!consent)
                return;
        } manualPause = direct.paused ? false : true; $('witnessToggle').textContent = manualPause ? 'Resume documentary' : 'Pause documentary'; sync(); };
        $('screen').addEventListener('close', sync);
        new MutationObserver(sync).observe($('screen'), { attributes: true, attributeFilter: ['open'] });
        direct.addEventListener('ended', () => { if (active === 3 && !manualPause && !root.hidden && !document.hidden) {
            direct.currentTime = 600;
            sync();
        } });
        direct.addEventListener('error', () => { $('witnessStatus').textContent = 'Video unavailable. Use the documentary source link.'; });
        function stopBreath() { running = false; cancelAnimationFrame(raf); $('breathCue').textContent = 'Be here.'; $('breathCount').textContent = 'A moment for yourself'; $('breathStart').textContent = 'Begin breathing'; $('livingOrb').style.transform = 'scale(.72)'; $('breathFill').style.width = '0%'; }
        function tick(now) { if (!running)
            return; let t = (now - start) / 1000; if (t >= 60) {
            stopBreath();
            $('breathCue').textContent = 'Carry this peace.';
            return;
        } let phase = t % 10, inhale = phase < 4, p = inhale ? phase / 4 : (phase - 4) / 6; let smooth = (1 - Math.cos(Math.PI * p)) / 2; let scale = .72 + .55 * (inhale ? smooth : 1 - smooth); $('livingOrb').style.transform = 'scale(' + scale + ')'; $('breathCue').textContent = inhale ? 'Breathe in.' : 'Breathe out.'; $('breathCount').textContent = Math.ceil((inhale ? 4 : 10) - phase) + ' seconds'; $('breathFill').style.width = t / 60 * 100 + '%'; raf = requestAnimationFrame(tick); }
        $('breathStart').onclick = () => { if (running) {
            stopBreath();
            return;
        } running = true; start = performance.now(); $('breathStart').textContent = 'End breathing'; raf = requestAnimationFrame(tick); };
        journey.addEventListener('scroll', sync, { passive: true });
        document.addEventListener('visibilitychange', () => { if (document.hidden) {
            stopWitness();
            stopBreath();
        } sync(); });
        new MutationObserver(() => { if (root.hidden || root.classList.contains('quiet')) {
            stopWitness();
            stopBreath();
        } sync(); }).observe(root, { attributes: true, attributeFilter: ['hidden', 'class'] });
        sync();
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init);
    else
        init();
})();
;
(() => { const update = () => document.querySelectorAll('#journey .chapter-panel').forEach(panel => { const scene = panel.closest('.scene'); scene.style.setProperty('--film-height', Math.max(0, scene.clientHeight - panel.offsetHeight) + 'px'); }); const init = () => { if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(update);
    document.querySelectorAll('#journey .chapter-panel,#journey').forEach(el => observer.observe(el));
} window.addEventListener('resize', update); update(); }; if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init);
else
    init(); })();


// The original hash routes remain native browser links.
function renderRoute() {
  const archive = document.getElementById('archive');
  const cinema = document.getElementById('cinema');
  const show = ['#nav', '#bio', '#free', '#interviews', '#store'].includes(location.hash);
  archive.hidden = !show;
  cinema.hidden = show;
}
window.addEventListener('hashchange', renderRoute);
window.addEventListener('popstate', renderRoute);
document.addEventListener('DOMContentLoaded', renderRoute);

window.addEventListener('DOMContentLoaded', () => {
  if (window.Alpine) return;
  const archive = document.getElementById('archive');
  const host = archive.querySelector('[x-data="App()"]');
  const original = host.innerHTML;
  const model = window.App();
  let requested = false;
  const evaluate = (expr, scope) => {
    try { return Function('scope', 'with(scope){return (' + expr + ')}')(scope); } catch { return undefined; }
  };
  function expand(parent, scope) {
    for (const el of Array.from(parent.children)) {
      if (el.tagName === 'TEMPLATE') {
        const loop = el.getAttribute('x-for');
        const condition = el.getAttribute('x-if');
        const match = loop && loop.match(/^(\w+) in (.+)$/);
        const items = match ? evaluate(match[2], scope) || [] : condition && evaluate(condition, scope) ? [null] : [];
        for (const item of items) {
          const child = match ? Object.assign(Object.create(scope), {[match[1]]: item}) : scope;
          const fragment = el.content.cloneNode(true);
          expand(fragment, child);
          el.before(fragment);
        }
        el.remove();
        continue;
      }
      const data = el.getAttribute('x-data');
      if (data && data.startsWith('{')) scope = Object.assign(Object.create(scope), evaluate(data, scope));
      for (const attr of Array.from(el.attributes)) {
        if (!attr.name.startsWith('x-') && !attr.name.startsWith(':')) continue;
        if (['x-data','x-init','x-model'].includes(attr.name)) continue;
        const value = evaluate(attr.value, scope);
        if (attr.name === 'x-text') el.textContent = value ?? '';
        if (attr.name === 'x-html') el.innerHTML = value ?? '';
        if (attr.name === 'x-show') el.hidden = !value;
        if (attr.name === ':class') {
          if (typeof value === 'string') el.classList.add(...value.split(/\s+/).filter(Boolean));
          else if (Array.isArray(value)) el.classList.add(...value.flatMap(v => String(v).split(/\s+/)).filter(Boolean));
          else if (value) for (const [k,v] of Object.entries(value)) if(v) el.classList.add(...k.split(/\s+/));
        } else if (attr.name.startsWith(':') && attr.name !== ':key') {
          if (value === true) el.setAttribute(attr.name.slice(1), '');
          else if (value != null && value !== false) el.setAttribute(attr.name.slice(1), String(value));
        }
      }
      const click = el.getAttribute('@click');
      if (click === 'dark = !dark') el.onclick = () => { model.dark = !model.dark; localStorage.setItem('michaelsboost-darkTheme', JSON.stringify(model.dark)); render(); };
      if (click === 'activeCategory = category') el.onclick = () => { model.activeCategory = scope.category; render(); };
      if (click === 'loadProjects()') el.onclick = async () => { await model.loadProjects(); render(); };
      if (el.getAttribute('x-model') === 'projectQuery') { el.value = model.projectQuery; el.onchange = () => { model.projectQuery = el.value; render(); }; }
      expand(el, scope);
    }
  }
  function render() {
    model.view = location.hash;
    model.theme();
    host.innerHTML = original;
    host.classList.toggle("dark:bg-black", model.dark);
    host.classList.toggle("dark:text-white", model.dark);
    expand(host, model);
    if (location.hash === '#free' && !requested) { requested = true; model.loadProjects().then(render); }
  }
  window.addEventListener('hashchange', render);
  render();
});


/* Self-contained opening chapter animation; no network dependency. */
(() => {
  function initHero() {
    const scene = document.querySelector('#cinema .s0');
    if (!scene || scene.querySelector('.hero-world')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-world'; canvas.setAttribute('aria-hidden','true');
    scene.insertBefore(canvas, scene.querySelector('.copy'));
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const hint = document.createElement('span'); hint.className = 'hero-hint'; hint.textContent = 'ONE LIVING WORLD / TOUCH TO EXPLORE'; scene.append(hint);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const points = Array.from({length: 620}, (_,i) => {
      const y = 1 - 2*(i+.5)/620, r = Math.sqrt(1-y*y), a = i*2.39996323;
      return [r*Math.cos(a),y,r*Math.sin(a)];
    });
    let w=0,h=0, yaw=0, pitch=0, targetX=0,targetY=0, frame=0,last=0, visible=false;
    function resize() { w=scene.clientWidth; h=scene.clientHeight; const d=Math.min(devicePixelRatio||1,1.5); canvas.width=Math.max(1,w*d); canvas.height=Math.max(1,h*d); ctx.setTransform(d,0,0,d,0,0); }
    function paint(ms) {
      frame=0; if (!visible || document.hidden || scene.closest('#cinema').hidden) return;
      if (!w || !h) resize();
      const dt=last?Math.min(40,ms-last):16; last=ms;
      if (!reduced.matches) { yaw+=dt*.00024; pitch+=(targetY-pitch)*.055; }
      ctx.clearRect(0,0,w,h);
      const mobile=w<600, cx=w*(mobile?.62:.76), cy=h*(mobile?.27:.43), radius=Math.min(w*(mobile?.39:.26),h*.30);
      const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.55); glow.addColorStop(0,'rgba(72,155,122,.23)'); glow.addColorStop(1,'rgba(12,35,28,0)'); ctx.fillStyle=glow; ctx.fillRect(0,0,w,h);
      const a=yaw+targetX*.65, b=pitch*.55, ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      const projected=points.map(([x,y,z])=>{const xx=x*ca+z*sa, zz=z*ca-x*sa, yy=y*cb-zz*sb, depth=y*sb+zz*cb, scale=2.8/(2.8-depth);return [cx+xx*radius*scale,cy+yy*radius*scale,depth,scale];}).sort((a,b)=>a[2]-b[2]);
      ctx.strokeStyle='rgba(151,219,183,.19)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,radius*1.28,radius*.42,-.38,0,Math.PI*2);ctx.stroke();
      for(const [x,y,z,s] of projected){ctx.fillStyle=`rgba(178,235,200,${.15+(z+1)*.37})`;ctx.beginPath();ctx.arc(x,y,Math.max(.65,s*1.25),0,Math.PI*2);ctx.fill();}
      if (!reduced.matches) frame=requestAnimationFrame(paint);
    }
    function start(){if(!frame && visible && !document.hidden && !scene.closest('#cinema').hidden){last=0;frame=requestAnimationFrame(paint);}}
    function stop(){cancelAnimationFrame(frame);frame=0;}
    scene.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=scene.getBoundingClientRect();targetX=(e.clientX-r.left)/Math.max(1,r.width)*2-1;targetY=(e.clientY-r.top)/Math.max(1,r.height)*2-1;},{passive:true});
    scene.addEventListener('pointerleave',()=>{targetX=targetY=0;});
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){resize();start();}else stop();},{threshold:.15}).observe(scene);
    new ResizeObserver(()=>{resize();start();}).observe(scene);
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    new MutationObserver(()=>scene.closest('#cinema').hidden?stop():start()).observe(scene.closest('#cinema'),{attributes:true,attributeFilter:['hidden','class']});
    reduced.addEventListener('change',()=>{stop();start();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initHero);else initHero();
})();
