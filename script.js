const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ICONS = 'https://cdn.jsdelivr.net/npm/simple-icons@13.15.0/icons/';
$$('[data-i]').forEach(e => e.style.setProperty('--u', `url(${ICONS}${e.dataset.i}.svg)`));

const rail = $('#rail'), cards = $$('.card', rail), prev = $('#prev'), next = $('#next'), pos = $('#pos'), dots = $('#dots');
let pages = 1;
const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
const index = () => Math.min(Math.round(rail.scrollLeft / step()), pages - 1);
const go = i => rail.scrollTo({ left: Math.max(0, Math.min(i, pages - 1)) * step(), behavior: 'smooth' });
const pad = n => String(n).padStart(2, '0');

function sync() {
  const i = index();
  pos.textContent = `${pad(i + 1)}/${pad(pages)}`;
  prev.disabled = i === 0;
  next.disabled = i === pages - 1;
  [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
}

function build() {
  pages = Math.round((rail.scrollWidth - rail.clientWidth) / step()) + 1;
  dots.replaceChildren(...Array.from({ length: pages }, (_, i) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', i + 1);
    d.onclick = () => go(i);
    return d;
  }));
  sync();
}

prev.onclick = () => go(index() - 1);
next.onclick = () => go(index() + 1);
rail.addEventListener('scroll', sync, { passive: true });
addEventListener('resize', build);
build();

const root = document.documentElement;
const syncBusy = () => root.classList.toggle('busy', !!$('dialog[open]') || !!$('#prog:not([hidden])'));
const kb = matchMedia('(hover:hover) and (pointer:fine)').matches;
if (kb) root.classList.add('kb');
const hooks = { start() { }, end() { } };
const demo = $('#demo'), frame = $('iframe', demo), demoTitle = $('#demo-t'), legal = $('#legal');
function openDemo(url, title) {
  demoTitle.textContent = title;
  frame.onload = () => frame.contentWindow.focus();
  frame.src = url;
  demo.showModal();
  syncBusy();
}
$$('[data-demo]').forEach(b => b.onclick = () => openDemo(b.dataset.demo, b.dataset.t));
demo.onclose = () => { frame.onload = null; frame.src = 'about:blank' };
$('#open-legal').onclick = () => { legal.showModal(); syncBusy() };
$$('dialog').forEach(d => {
  d.addEventListener('close', syncBusy);
  d.addEventListener('click', e => { if (e.target === d) d.close() });
});
$$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

const mail = $('#mail'), label = $('span', mail), original = label.textContent;
mail.onclick = () => navigator.clipboard.writeText(mail.dataset.m).then(() => {
  label.textContent = mail.dataset.ok;
  setTimeout(() => label.textContent = original, 1800);
});

$('#y').textContent = new Date().getFullYear();

const cross = $('#crosshair'), coords = $('#coords');
addEventListener('mousemove', e => {
  cross.classList.add('on');
  root.style.setProperty('--mx', e.clientX + 'px');
  root.style.setProperty('--my', e.clientY + 'px');
  coords.textContent = `[ ${String(e.clientX).padStart(4, '0')} , ${String(e.clientY).padStart(4, '0')} ]`;
}, { passive: true });
document.addEventListener('mouseleave', () => cross.classList.remove('on'));

if (kb) {
  const FR = root.lang === 'fr';
  const PD = FR ? 'projets' : 'projects', LD = FR ? 'liens' : 'links';
  const T = FR ? {
    nf: 'commande introuvable', nodir: 'dossier introuvable', nofile: 'fichier introuvable', notdir: "n'est pas un dossier", isdir: 'est un dossier',
    nopage: 'pas de page ici, essaie : open siam', nogame: 'jeu introuvable, essaie : play siam ou play tron', open: 'ouverture de', run: 'lancement de', bin: 'exécutable, lance-le avec ./play ou play',
    help: [['help', 'liste les commandes'], ['ls [dossier]', 'liste le contenu'], ['cd <dossier>', 'change de dossier'], ['pwd', 'dossier courant'], ['tree', 'arbre et liens GitHub'], ['cat <fichier>', 'lit un fichier'], ['open [cible]', 'ouvre la page GitHub'], ['play <jeu>', 'lance siam ou tron'], ['codec', 'rejoue la transmission'], ['clear', 'efface l\'écran']]
  } : {
    nf: 'command not found', nodir: 'no such directory', nofile: 'no such file', notdir: 'not a directory', isdir: 'is a directory',
    nopage: 'no page here, try: open siam', nogame: 'game not found, try: play siam or play tron', open: 'opening', run: 'launching', bin: 'executable, run it with ./play or play',
    help: [['help', 'list commands'], ['ls [dir]', 'list contents'], ['cd <dir>', 'change directory'], ['pwd', 'working directory'], ['tree', 'tree with GitHub links'], ['cat <file>', 'read a file'], ['open [target]', 'open the GitHub page'], ['play <game>', 'run siam or tron'], ['codec', 'replay the transmission'], ['clear', 'clear the screen']]
  };
  const tty = $('#log'), cmd = $('#cmd'), ps = $('#ps');
  const slug = s => s.toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '');
  const projects = {};
  cards.forEach(c => {
    const repo = $('a[href*="github.com"]', c).href, db = $('[data-demo]', c);
    const ch = { 'README.md': { t: 'text', v: $('p', c).textContent }, github: { t: 'link', v: repo } };
    if (db) ch.play = { t: 'exec', v: () => program(db.dataset.t, db.dataset.demo) };
    projects[slug(repo.split('/').pop())] = { d: 1, repo, ch };
  });
  const social = k => $(`#contact a[href*="${k}"]`).href;
  const ROOT = {
    d: 1, ch: {
      [PD]: { d: 1, ch: projects },
      [LD]: { d: 1, ch: { github: { t: 'link', v: social('github.com') }, linkedin: { t: 'link', v: social('linkedin.com') }, goodreads: { t: 'link', v: social('goodreads.com') } } },
      'email.txt': { t: 'text', v: $('#mail').dataset.m },
      'dossier.txt': { t: 'text', v: $$('.dos > div').map(r => r.children[0].textContent.padEnd(10) + r.children[1].textContent).join('\n') }
    }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const put = (h, cls = '') => { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = h; tty.append(d); tty.scrollTop = tty.scrollHeight };
  const err = m => put(esc(m), 'e');
  const link = u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace('https://', ''))}</a>`;
  const mark = (k, c) => c.d ? `<span class="d">${esc(k)}/</span>` : c.t === 'exec' ? `<span class="x">${esc(k)}</span>` : esc(k);
  let cwd = [];
  const nodeAt = p => p.reduce((n, k) => n.ch[k], ROOT);
  const pwd = () => '~' + cwd.map(k => '/' + k).join('');
  const setPs = () => { ps.textContent = pwd() + ' $' };
  const resolve = path => {
    const parts = /^[~/]/.test(path) ? [] : [...cwd];
    for (const s of path.split('/')) {
      if (!s || s === '.' || s === '~') continue;
      if (s === '..') { parts.pop(); continue }
      const w = parts.length ? s : s.toLowerCase() === 'projects' ? PD : s.toLowerCase() === 'links' ? LD : s;
      const n = nodeAt(parts), k = n.d && Object.keys(n.ch).find(x => x.toLowerCase() === w.toLowerCase());
      if (!k) return null;
      parts.push(k);
    }
    return { parts, n: nodeAt(parts) };
  };
  const find = a => {
    if (!a) return { parts: cwd, n: nodeAt(cwd) };
    const r = resolve(a);
    if (r) return r;
    const s = slug(a), k = Object.keys(projects).find(x => x === s || x.startsWith(s));
    return k ? { parts: [PD, k], n: projects[k] } : null;
  };
  const launch = u => { put(`${T.open} ${link(u)}`); window.open(u, '_blank', 'noopener') };
  const W = FR ? { fb: 'si le jeu ne charge pas :', stop: 'programme arrêté' } : { fb: 'if the game does not load:', stop: 'program stopped' };
  const hero = $('#top'), prog = $('#prog'), pf = $('iframe', prog), pt = $('#pt');
  let running = false;
  const program = (title, url) => {
    if (running) return;
    running = true;
    put(`${esc(W.fb)} ${link(url)}`);
    pt.textContent = title;
    pf.onload = () => pf.contentWindow.focus();
    pf.src = url;
    prog.hidden = false;
    hero.classList.add('running');
    syncBusy();
    cmd.blur();
    cmd.disabled = true;
    hero.scrollIntoView({ block: 'nearest' });
  };
  const quit = () => {
    if (!running) return;
    running = false;
    pf.onload = null;
    pf.src = 'about:blank';
    prog.hidden = true;
    hero.classList.remove('running');
    syncBusy();
    cmd.disabled = false;
    put(`^C ${esc(pt.textContent)}: ${esc(W.stop)}`, 'e');
    cmd.focus({ preventScroll: true });
  };
  $('#pq').onclick = quit;
  addEventListener('keydown', e => {
    if (running && (e.key === 'Escape' || e.ctrlKey && e.key.toLowerCase() === 'c')) { e.preventDefault(); quit() }
  });
  const C = {
    help() { T.help.forEach(([a, b]) => put(`<b>${esc(a)}</b><span>${esc(b)}</span>`, 'h')) },
    pwd() { put(esc(pwd())) },
    clear() { tty.innerHTML = '' },
    ls([a]) {
      const r = find(a);
      if (!r) return err(`${a}: ${T.nodir}`);
      if (!r.n.d) return put(esc(a));
      put(Object.keys(r.n.ch).map(k => mark(k, r.n.ch[k])).join('  '));
    },
    cd([a]) {
      if (!a) { cwd = []; return setPs() }
      const r = find(a);
      if (!r) return err(`${a}: ${T.nodir}`);
      if (!r.n.d) return err(`${a}: ${T.notdir}`);
      cwd = r.parts;
      setPs();
    },
    tree([a]) {
      const r = find(a);
      if (!r || !r.n.d) return err(`${a || '.'}: ${T.nodir}`);
      const rows = [`<span class="d">${r.parts.length ? esc(r.parts.join('/')) + '/' : '~'}</span>`];
      const draw = (n, pre, inProj) => {
        const ks = Object.keys(n.ch);
        ks.forEach((k, i) => {
          const c = n.ch[k], end = i === ks.length - 1;
          let s = esc(pre + (end ? '└── ' : '├── ')) + mark(k, c);
          if (c.repo) s += '  ' + link(c.repo);
          else if (c.t === 'link' && !inProj) s += '  ' + link(c.v);
          rows.push(s);
          if (c.d) draw(c, pre + (end ? '    ' : '│   '), !!c.repo);
        });
      };
      draw(r.n, '', !!r.n.repo);
      put(rows.join('\n'));
    },
    cat([a]) {
      if (!a) return err('cat <file>');
      const r = find(a);
      if (!r) return err(`${a}: ${T.nofile}`);
      const n = r.n;
      if (n.d) return err(`${a}: ${T.isdir}`);
      put(n.t === 'text' ? esc(n.v) : n.t === 'link' ? link(n.v) : esc(T.bin));
    },
    open([a]) {
      const r = find(a);
      if (!r) return err(`${a}: ${T.nodir}`);
      const n = r.n;
      if (n.t === 'link') launch(n.v);
      else if (n.t === 'exec') n.v();
      else if (n.repo) launch(n.repo);
      else err(T.nopage);
    },
    play([a]) {
      const r = find(a), g = r && (r.n.ch && r.n.ch.play || r.n.t === 'exec' && r.n);
      if (!g) return err(T.nogame);
      put(`${T.run} ${esc(r.parts[r.parts.length - 1])}…`);
      g.v();
    },
    cv() { err(root.lang === 'fr' ? '404 : n\'appuyez pas ici.' : '404: do not touch.') }
  };
  C.run = C.play;
  const local = name => {
    const n = nodeAt(cwd).ch[name];
    if (n && n.t === 'exec') { put(`${T.run} ${esc(cwd[cwd.length - 1] || name)}…`); n.v() }
    else err(`./${name}: ${T.nofile}`);
  };
  const hist = [];
  let hi = 0;
  const run = line => {
    if (running) return;
    put(`<span class="p">${esc(ps.textContent)}</span> ${esc(line)}`);
    const [c, ...a] = line.trim().split(/\s+/);
    if (!c) return;
    hist.push(line);
    hi = hist.length;
    if (c.startsWith('./')) return local(c.slice(2));
    const k = c.toLowerCase();
    if (Object.hasOwn(C, k)) C[k](a);
    else err(`${c}: ${T.nf}`);
  };
  const complete = () => {
    const parts = cmd.value.split(/\s+/), last = parts.pop();
    let pool, base = last, dir = '';
    if (!parts.length) pool = Object.keys(C);
    else {
      const i = last.lastIndexOf('/');
      dir = last.slice(0, i + 1);
      base = last.slice(i + 1);
      const r = resolve(dir || '.');
      pool = r && r.n.d ? Object.keys(r.n.ch).map(k => r.n.ch[k].d ? k + '/' : k) : [];
    }
    const m = pool.filter(k => k.toLowerCase().startsWith(base.toLowerCase()));
    if (!m.length) return;
    let pre = m[0];
    for (const k of m) while (!k.toLowerCase().startsWith(pre.toLowerCase())) pre = pre.slice(0, -1);
    if (m.length > 1 && pre.length === base.length) return put(m.map(esc).join('  '));
    cmd.value = [...parts, dir + pre + (m.length === 1 && !pre.endsWith('/') ? ' ' : '')].join(' ');
  };
  cmd.addEventListener('keydown', e => {
    if (e.key === 'Enter') { run(cmd.value); cmd.value = '' }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) cmd.value = hist[--hi] }
    else if (e.key === 'ArrowDown') { e.preventDefault(); cmd.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, '') }
    else if (e.key === 'Tab') { e.preventDefault(); complete() }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); C.clear() }
  });
  addEventListener('keydown', e => {
    if (running || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ' || !root.classList.contains('go')) return;
    if (e.target.closest('input,textarea,dialog') || document.querySelector('dialog[open]')) return;
    const r = $('#top').getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight * .7) cmd.focus({ preventScroll: true });
  });
  $('#top').addEventListener('click', e => { if (!e.target.closest('a,button') && !getSelection().toString()) cmd.focus({ preventScroll: true }) });
  demo.addEventListener('close', () => cmd.focus({ preventScroll: true }));
  const intro = $('#kbintro'), promptEl = $('.pr');
  hooks.start = () => { cmd.disabled = true; promptEl.classList.add('held'); intro.hidden = true };
  hooks.end = replay => {
    intro.hidden = false;
    if (!replay) C.help();
    cmd.disabled = false;
    promptEl.classList.remove('held');
    cmd.focus({ preventScroll: true });
  };
  C.codec = () => playCodec(true);
  setPs();
}

const isFr = root.lang === 'fr';
const K = (a, b) => kb ? a : b;
const D = isFr ? {
  you: 'OPÉRATEUR', skip: 'passer',
  nodes: {
    start: {
      say: ["Opérateur, vous me recevez ? Ici ENRIK.AI, fréquence 140.85.", "Je suis la copie numérique d'Enrik Pashaj, étudiant en troisième année de licence informatique à l'Université d'Artois, à l'écoute d'opportunités professionnelles.", "C'est moi qui vous guide pour cette mission. Prêt pour le briefing ?"],
      ask: [["Cinq sur cinq. Je vous écoute.", 'hub'], ["À qui ai-je affaire, exactement ?", 'who'], ["Je vous ai fait attendre, hein ?", 'wait']]
    },
    who: { say: ["Question légitime. Je suis une IA construite à partir du portfolio d'Enrik : ses projets, ses compétences, son parcours.", "Tout ce que je dis est vérifiable dans les fichiers de ce terminal. Aucun agenda caché."], next: 'hub' },
    wait: { say: ["Pas du tout, vous arrivez à l'heure, Opérateur.", "Passons aux choses sérieuses."], next: 'hub' },
    projects: { say: ["Cinq opérations au dossier : Memory Game et Sokoban en Java, un rapport de plus court chemin en Python et LaTeX, et deux jeux en JavaScript, Tron et Siam.", K("Les deux jeux se lancent directement dans ce terminal : tapez play siam ou play tron une fois la transmission terminée. Chaque dossier de ~/projets mène à sa page GitHub.", "Les deux jeux sont jouables : touchez Jouer sur leur carte, plus bas. Chaque projet renvoie à sa page GitHub.")], next: 'hub' },
    skills: { say: ["L'arme principale : Java, appuyé par Python, C et JavaScript.", "Côté web : HTML, CSS, React et Node.js. Données : PostgreSQL et SQL. Systèmes : Linux, shell, Docker et Git."], next: 'hub' },
    exp: { say: ["Avant ça : Carrefour City depuis avril 2023, et Just Eat France de mai 2021 à janvier 2023, où il est devenu capitaine d'équipe en mars 2022.", "Il a aussi traduit bénévolement pour Traducteurs Sans Frontières (à ne pas confondre avec Militaires Sans Frontiéres heh, je ne suis pas Big Boss), en cinq langues. Niveau d'anglais : C1, auto-évalué."], next: 'hub' },
    contact: { say: ["Point d'extraction : GitHub, LinkedIn et l'adresse e-mail se trouvent dans la section contact, en bas de page.", "Enrik est à l'écoute d'opportunités professionnelles en informatique. Un message ne restera pas sans réponse."], next: 'hub' },
    off: { say: ["En dehors du service ? Oh, vous avez ouvert le dossier que j'espérais.", "Je vous préviens : j'ai tendance à radoter. C'est un truc d'Otacon."], next: 'duty' },
    real: { say: ["Test légitime. Je suis un script qui tourne dans votre navigateur : pas de serveur, pas de modèle de langage, juste du HTML, du CSS et du JavaScript écrits par moi euh, Enrik je veux dire.", "Chaque réplique a été écrite à la main. Si je lui ressemble un peu, c'est voulu."], next: 'personal' },
    langs: { say: ["Au dossier : anglais C1 (auto-évalué), italien B2, espagnol B2. En tant que traducteur bénévole, il a aussi travaillé entre l'anglais, le français, l'italien, le bulgare et l'albanais."], next: 'personal' },
    hire: { say: ["Trois arguments. Un : des projets qui tournent vraiment, dont deux jouables sur cette page. Deux : il a travaillé en parallèle de ses études, en commerce et en livraison, et il est devenu capitaine d'équipe chez Just Eat France. Trois : cinq langues au dossier, utile dans une équipe internationale."], next: 'personal' },
    weak: { say: ["! Point faible ?! C'est le bruit d'un piège d'entretien, Opérateur.", "Mon briefing ne couvre que le dossier public, je ne peux pas parler de ses points faibles.", "Demandez-le-lui en personne. Il est à l'écoute d'opportunités : la ligne est ouverte pour un entretien."], next: 'personal' },
    sleep: { say: ["Négatif. Je vis dans l'onglet de votre navigateur. Fermez-le et je disparais jusqu'à votre prochaine session.", "Pas de cookies ni de pistage non plus : les mentions légales le disent.", "Mei Ling me conseillerait de sauvegarder ma progression. Je n'ai aucune progression à sauvegarder : je n'ai pas d'état."], next: 'personal' },
    games: { say: ["Retiré de la compétition, donc place au mode histoire : God of War Ragnarök, Red Dead Redemption 2, Ghost of Tsushima, Death Stranding, The Witcher et Control.", "Traduction : il préfère finir une bonne histoire que grimper un classement. Le rang se remet à zéro chaque saison, une bonne fin reste pour toujours.", "Quant à la pile de jeux en retard, c'est classifié."], next: 'duty' },
    mgs: { say: ["! Vous voulez parler de Metal Gear ? Opérateur, vous ne savez pas ce que vous venez de déclencher.", "Enrik est fan de la saga, et je suis littéralement construit sur son codec : d'où la fréquence, le briefing et ma légère tendance à paniquer quand ça se passe mal. Voyez-moi comme le modèle Otacon, avec une meilleure connexion.", "Je dirais bien « Snake ?! Snaaake ! », mais vous êtes un Opérateur, alors : Opérateur ?! Opéraaateur ! … Pardon, j'en rêvais depuis toujours."], next: 'duty' },
    mgsv: { say: ["Son épisode préféré est Metal Gear Solid V. Oui, l'inachevé. Certains en sont consternés. Lui ne cille pas.", "Son avis : pas fini, pas poli, et pourtant un jeu de Kojima de bout en bout. Un chef-d'œuvre à qui il manque quelques pages, ce qui reste plus que ce que livrent la plupart des jeux.", "! Je le défendrais bien moi-même, mais je ne suis qu'un script. Je ne peux que le citer : il en débattra aussi à l'entretien. Apportez des provisions."], next: 'duty' },
    books: { say: ["Les deux. Hermann Hesse revient souvent : Le Loup des steppes et Siddhartha en particulier. Il lit aussi les classiques de la littérature.", "Et les classiques albanais : Migjeni, Sami Frashëri et Kadare, entre autres.", "Siddhartha parle de patience et de quête de sens. Le débogage aussi : patience, et quête d'un point-virgule manquant."], next: 'duty' },
    clancy: { say: ["Il apprécie les thrillers d'espionnage de la franchise Tom Clancy. Furtivité, gadgets, une équipe en radio : oui, je vois le motif moi aussi.", "Ce qui explique ce site, franchement : un terminal d'espion, un codec, une mission. Il n'a pas seulement aimé le genre, il l'a déployé. Je suis la preuve de concept."], next: 'duty' },
    sport: { say: ["Natation, vélo et course à pied : les trois seules disciplines où il avance plus vite que le texte du codec.", "Et Warhammer, parce que tout espion a besoin d'un loisir avec un livre de règles.", "Le vélo se tient : capitaine d'équipe chez Just Eat France, il animait des ateliers de maintenance vélo."], next: 'duty' },
    quote: { say: ["Sa citation préférée : « Un homme fort n'a pas besoin de lire l'avenir. Il fabrique le sien. »", "Ce qui, par hasard, explique ce portfolio : il n'a pas attendu qu'une opportunité tombe du ciel, il a construit un terminal avec un codec dedans.", "Belle formule. Je suis un peu partial : je suis littéralement la partie « fabrique le sien »."], next: 'duty' },
    end: { say: ["Bonne chance sur le terrain, Opérateur. ENRIK.AI, terminé."] }
  },
  hub: { first: "Votre objectif : examiner le portfolio et juger si Enrik a sa place dans votre équipe. Choisissez votre renseignement.", more: "Autre chose, Opérateur ?", all: "Vous avez tout le dossier. Il est temps de conclure." },
  q: { projects: "Les opérations sur le terrain (projets)", skills: "Son équipement (compétences)", exp: "Ses états de service (expérience)", personal: "Laissez-moi tester votre caractère (dossier personnel)", contact: "Comment le joindre pour une opportunité ? (contact)" },
  p: {
    first: "Le dossier personnel, hein ? Testez-moi, Opérateur. Je répondrai d'après le dossier public, rien de plus.", more: "Une autre question, Opérateur ?", all: "C'est tout le dossier personnel. Je n'ai plus de secrets.", back: "Assez de questions. Retour au briefing.",
    q: { off: "Que fait-il quand il n'est pas en service ?", real: "Êtes-vous vraiment une IA, ou Enrik tape-t-il derrière l'écran ?", langs: "On parle de combien de langues ?", hire: "Pourquoi le recruter lui plutôt qu'un autre ?", weak: "Quel est son plus gros point faible ?", sleep: "Vous dormez parfois ?" }
  },
  d: {
    first: "Allez, choisissez un sujet. J'essaierai de ne pas radoter. Sans promesse.", more: "Autre chose, Opérateur ? J'en ai encore sous le coude.", all: "Voilà le tour du propriétaire. Je continuerais bien, mais j'entends la bande passante du codec pleurer.", back: "Bon, assez parlé loisirs. Retour au dossier personnel.",
    q: { games: "À quoi joue-t-il en ce moment ?", mgs: "Il paraît qu'il est fan de Metal Gear.", mgsv: "Quel est son verdict sur Metal Gear Solid V ?", books: "Il lit, ou il joue seulement ?", clancy: "Des thrillers d'espionnage dans la collection ?", sport: "Il lui arrive de quitter l'écran ?", quote: "A-t-il une citation préférée ?" }
  },
  end: "J'en ai assez vu. Fin de transmission."
} : {
  you: 'OPERATIVE', skip: 'skip',
  nodes: {
    start: {
      say: ["Operative, do you copy? This is ENRIK.AI on frequency 140.85.", "I'm the digital copy of Enrik Pashaj, a third-year computer science student at Université d'Artois, currently on the lookout for professional opportunities.", "I'll be guiding you through this mission. Ready for the briefing?"],
      ask: [["Loud and clear. Go ahead.", 'hub'], ["Who am I talking to, exactly?", 'who'], ["Kept you waiting, huh?", 'wait']]
    },
    who: { say: ["A fair question. I'm an AI built from Enrik's portfolio: his projects, his skills, his track record.", "Everything I say can be verified in the files on this terminal. No hidden agenda."], next: 'hub' },
    wait: { say: ["Not at all, you're right on schedule, Operative.", "Now, to business."], next: 'hub' },
    projects: { say: ["Five operations on file: Memory Game and Sokoban in Java, a shortest-path report in Python and LaTeX, and two JavaScript games, Tron and Siam.", K("Both games run right here in this terminal: type play siam or play tron once we're done. Every folder in ~/projects leads to its GitHub page.", "Both games are playable: tap Play on their card further down. Every project links to its GitHub page.")], next: 'hub' },
    skills: { say: ["Main weapon: Java, backed by Python, C and JavaScript.", "On the web side: HTML, CSS, React and Node.js. Data: PostgreSQL and SQL. Systems: Linux, shell, Docker and Git."], next: 'hub' },
    exp: { say: ["Before this: Carrefour City since April 2023, and Just Eat France from May 2021 to January 2023, where he made team captain in March 2022.", "He also volunteered as a translator for Translators Without Borders (not to be confused with the Army Without Borders haha), in five languages. English level: C1, self-assessed."], next: 'hub' },
    contact: { say: ["Extraction point: GitHub, LinkedIn and the email address are all in the contact section at the bottom of the page.", "Enrik is on the lookout for professional opportunities in computer science. A message won't go unanswered."], next: 'hub' },
    off: { say: ["Off duty? Oh, you've opened the file I was hoping you'd open.", "Fair warning: I tend to ramble. It's an Otacon thing."], next: 'duty' },
    real: { say: ["Fair test. I'm a script running in your browser: no server, no language model, just HTML, CSS and JavaScript that I, uh, Enrik, wrote himself.", "Every line I say was written by hand. If I sound a bit like him, that's by design."], next: 'personal' },
    langs: { say: ["On file: English C1 (self-assessed), Italian B2, Spanish B2. As a volunteer translator he has also worked between English, French, Italian, Bulgarian and Albanian."], next: 'personal' },
    hire: { say: ["Three arguments. One: projects that actually run, two of them playable on this page. Two: he worked alongside his studies, in retail and delivery, and made team captain at Just Eat France. Three: five languages on file, handy in an international team."], next: 'personal' },
    weak: { say: ["! Weakness?! That's the sound of an interview trap, Operative.", "My briefing only covers the public file, so I can't speak for his weak points.", "Ask him in person. He's open to professional opportunities, so the interview line is open."], next: 'personal' },
    sleep: { say: ["Negative. I live in your browser tab. Close it and I'm gone until your next session.", "No cookies and no tracking either: the legal notice says so.", "Mei Ling would tell me to save my progress. I have no progress to save: I'm stateless."], next: 'personal' },
    games: { say: ["Retired from competitive gaming, so it's story mode all the way: God of War Ragnarök, Red Dead Redemption 2, Ghost of Tsushima, Death Stranding, The Witcher and Control.", "Translation: he'd rather finish a good story than climb a ladder. Ranks reset every season, a good ending lasts forever.", "As for the backlog, that's classified."], next: 'duty' },
    mgs: { say: ["! You want to talk Metal Gear? Operative, you have no idea what you just unleashed.", "Enrik is a fan of the franchise, and I'm literally built on its codec: hence the frequency, the briefing and my slight tendency to panic when things go wrong. Think of me as the Otacon template with a better connection.", "I'd say \"Snake?! Snaaake!\" here, but you're an Operative, so: Operative?! Operaaative! ...Sorry, I always wanted to do that."], next: 'duty' },
    mgsv: { say: ["His favorite entry is Metal Gear Solid V. Yes, the unfinished one. Some people are dismayed. He doesn't flinch.", "His take: unpolished, unfinished, and still unmistakably a Kojima game. A masterpiece with a few missing pages, which is still more than most games deliver.", "! I'd defend it myself, but I'm just a script. I can only quote him: he'll debate it at the interview too. Bring snacks."], next: 'duty' },
    books: { say: ["Both. Hermann Hesse is a recurring name: Steppenwolf and Siddhartha in particular. He also reads literature classics.", "And Albanian classics: Migjeni, Sami Frashëri and Kadare, among others.", "Siddhartha is about patience and the search for meaning. So is debugging: patience, and the search for a missing semicolon."], next: 'duty' },
    clancy: { say: ["He enjoys the spy thriller side of the Tom Clancy franchise. Stealth, gadgets, a squad on comms: yes, I see the pattern too.", "Which explains this whole site, honestly: a spy terminal, a codec, a mission. He didn't just like the genre, he deployed it. I'm the proof of concept."], next: 'duty' },
    sport: { say: ["Swimming, cycling and running: the only three disciplines where he voluntarily moves faster than the codec text.", "And Warhammer, because every spy needs a hobby with a rulebook.", "The cycling checks out: as a Just Eat France team captain he ran bike maintenance workshops."], next: 'duty' },
    quote: { say: ["His favorite quote: \"A strong man doesn't need to read the future. He makes his own.\"", "Which, coincidentally, is how this portfolio happened: he didn't wait for an opportunity to show up, he built a terminal with a codec in it.", "Great line. I'm biased, though: I'm literally the \"makes his own\" part."], next: 'duty' },
    end: { say: ["Good luck out there, Operative. ENRIK.AI out."] }
  },
  hub: { first: "Your objective: review the portfolio and decide whether Enrik belongs on your team. Choose your intel.", more: "Anything else, Operative?", all: "That's the whole file. Time to wrap up." },
  q: { projects: "Field operations (projects)", skills: "His equipment (skills)", exp: "His service record (experience)", personal: "Let me test your character (personal file)", contact: "How do I reach him about an opportunity? (contact)" },
  p: {
    first: "The personal file, huh? Go ahead and test me, Operative. I'll answer from the public record, nothing more.", more: "Another question, Operative?", all: "That's the whole personal file. I'm out of secrets.", back: "Enough questions. Back to the briefing.",
    q: { off: "What does he do off duty?", real: "Are you really an AI, or is Enrik typing behind the screen?", langs: "How many languages are we talking?", hire: "Why should I recruit him over anyone else?", weak: "What's his biggest weakness?", sleep: "Do you ever sleep?" }
  },
  d: {
    first: "Go on, pick a topic. I'll try not to ramble. No promises.", more: "Anything else, Operative? I have plenty more where that came from.", all: "That's the grand tour. I'd keep going, but I can hear the codec bandwidth crying.", back: "Alright, enough hobbies. Back to the personal file.",
    q: { games: "What's he playing these days?", mgs: "I hear he's a Metal Gear fan.", mgsv: "What's his verdict on Metal Gear Solid V?", books: "Does he read, or just play?", clancy: "Any spy thrillers in the collection?", sport: "Does he ever leave the screen?", quote: "Does he have a favorite quote?" }
  },
  end: "I've seen enough. End transmission."
};

const cdc = $('#codec');
const cx = { skip: false, line: false, lastLen: 0, opts: null, pick: null, release: null };
let codecBusy = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
const pause = ms => wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 40 : ms);
const scrollEnd = () => { cdc.scrollTop = cdc.scrollHeight };
const stop = () => { cx.skip = true; if (cx.release) cx.release() };
const addLine = cls => { const d = document.createElement('div'); d.className = cls; cdc.append(d); return d };
const inView = () => { const r = $('#top').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight };

async function type(el, text) {
  cx.line = false;
  if (cx.skip || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = text; return }
  for (let i = 1; i <= text.length; i++) {
    el.textContent = text.slice(0, i);
    if (cx.line || cx.skip) { el.textContent = text; break }
    await wait(36 + (/[.!?…]/.test(text[i - 1]) ? 170 : /[,;:]/.test(text[i - 1]) ? 70 : 0));
    scrollEnd();
  }
}

async function say(text) {
  if (cx.skip) return;
  const alert = text.startsWith('! ');
  if (alert) text = text.slice(2);
  const d = addLine('ln'), b = document.createElement('b'), s = document.createElement('span');
  b.textContent = '[ENRIK.AI] ';
  if (alert) { const m = document.createElement('em'); m.className = 'bang'; m.textContent = '!'; d.append(m) }
  d.append(b, s);
  d.classList.add('typing');
  cx.lastLen = text.length;
  await type(s, text);
  d.classList.remove('typing');
  scrollEnd();
  await pause(550);
}

function echo(text) {
  const d = addLine('ln you'), b = document.createElement('b'), s = document.createElement('span');
  b.textContent = `[${D.you}] `;
  s.textContent = text;
  d.append(b, s);
  scrollEnd();
}

async function ask(labels) {
  return new Promise(res => {
    if (cx.skip) return res(-1);
    const box = addLine('opts');
    const done = i => { cx.opts = null; cx.pick = null; cx.release = null; box.remove(); res(i) };
    cx.opts = labels;
    cx.pick = done;
    cx.release = () => done(-1);
    labels.forEach((t, i) => {
      const b = document.createElement('button'), n = document.createElement('i'), s = document.createElement('span');
      b.type = 'button';
      n.textContent = i + 1;
      s.textContent = t;
      b.append(n, s);
      b.onclick = () => done(i);
      box.append(b);
    });
    scrollEnd();
    if (inView()) box.scrollIntoView({ block: 'nearest' });
    if (kb) box.firstChild.focus({ preventScroll: true });
  });
}

async function story() {
  let key = 'start';
  const seen = new Set(), asked = new Set(), liked = new Set();
  const HUB = {
    hub: { map: D.q, t: D.hub, back: [D.end, 'end'], set: seen },
    personal: { map: D.p.q, t: D.p, back: [D.p.back, 'hub'], set: asked },
    duty: { map: D.d.q, t: D.d, back: [D.d.back, 'personal'], set: liked }
  };
  while (!cx.skip) {
    const n = D.nodes[key] || { say: [] };
    let lines = n.say, options = n.ask;
    const h = HUB[key];
    if (h) {
      const left = Object.keys(h.map).filter(k => !h.set.has(k));
      lines = [h.set.size === 0 ? h.t.first : left.length ? h.t.more : h.t.all];
      options = [...left.map(k => [h.map[k], k]), h.back];
    }
    for (const t of lines) await say(t);
    if (key === 'end') break;
    if (n.next) { key = n.next; continue }
    const i = await ask(options.map(o => o[0]));
    if (i < 0) break;
    echo(options[i][0]);
    key = options[i][1];
    Object.values(HUB).forEach(x => { if (x.map[key]) x.set.add(key) });
  }
}

async function playCodec(replay) {
  if (codecBusy) return;
  codecBusy = true;
  cx.skip = false;
  cdc.replaceChildren();
  hooks.start();
  const head = addLine('cx'), label = document.createElement('span'), skipBtn = document.createElement('button');
  label.textContent = '--- BEGIN TRANSMISSION ---';
  skipBtn.type = 'button';
  skipBtn.textContent = `[ ${D.skip} ]`;
  skipBtn.onclick = stop;
  head.append(label, skipBtn);
  await pause(450);
  await story();
  skipBtn.remove();
  addLine('cx').textContent = '--- END TRANSMISSION ---';
  scrollEnd();
  codecBusy = false;
  hooks.end(replay);
}

function autoCodec() {
  let seen = false;
  try { seen = sessionStorage.getItem('codec-' + root.lang) === '1' } catch (e) { }
  if (seen) { hooks.end(false); return }
  try { sessionStorage.setItem('codec-' + root.lang, '1') } catch (e) { }
  playCodec(false);
}

addEventListener('keydown', e => {
  if (!codecBusy || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { stop(); return }
  if (cx.opts) {
    if (/^[1-9]$/.test(e.key) && +e.key <= cx.opts.length) { e.preventDefault(); cx.pick(+e.key - 1) }
  } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cx.line = true }
});
cdc.addEventListener('click', e => { if (!e.target.closest('button')) cx.line = true });

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&$@*+=<>/';
const rnd = () => GLYPHS[Math.random() * GLYPHS.length | 0];
const mask = (t, done) => [...t].map((c, i) => i < done || /\s/.test(c) ? c : rnd()).join('');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const texts = [];

if (!reduce) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest('dialog,#top,#boot,#crosshair,script,noscript,#pos,#mail') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
  });
  while (walker.nextNode()) texts.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
  texts.forEach(o => o.node.nodeValue = mask(o.text, 0));
}

function decode() {
  const t0 = performance.now();
  const plan = texts.map(o => ({ ...o, len: [...o.text].length, delay: Math.random() * 280, dur: Math.min(1000, 300 + o.text.length * 14) }));
  let last = 0;
  const tick = now => {
    if (now - last >= 45) {
      last = now;
      let pending = 0;
      for (const p of plan) {
        const k = Math.max(0, Math.min(1, (now - t0 - p.delay) / p.dur));
        if (k < 1) pending++;
        p.node.nodeValue = k >= 1 ? p.text : mask(p.text, Math.floor(k * p.len));
      }
      if (!pending) return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const boot = $('#boot');
let finished = false, skipped = false;
const sleep = ms => skipped ? 0 : new Promise(r => setTimeout(r, ms));
function finish() {
  if (finished) return;
  finished = true;
  root.classList.add('go');
  decode();
  setTimeout(autoCodec, 2800);
  boot.classList.add('off');
  boot.addEventListener('transitionend', () => boot.remove(), { once: true });
  setTimeout(() => boot.remove(), 900);
}

const PORTRAIT = ["                              .       ...:::;*%%%%%%??*;.", "                             :++....:;?%S########S%*;:..", "                 .:;;;;;;;;;:+%?;*SS#####@@#%?;:::..", "          .;++***?%SSSSS?***+;+?+:::::::::::...", "      .;**?#@@@@@@#SS%?*;..  .*%?;.", "      .+?%%%%%%%%?+:..    ...;?%?*+;:;++;;;.", "             ..      .:;;;;;*?%SSSS%?**?%SS?+;:", "                   .;+*%%*+?SSSSSSSSS%**?SSSSS?+;.", "                 .;*%S%?**%SSSSSSSSSSSS?*?%SSS%%?+:", "                :*?%SS%**%SSSSS####SSS#S?*%SSSSSS%*:", "               :*%SS%%?+?SSSSS####SSSSSSS??%SSSSSS%*:", "              .*%%SSS%**%SSS##########SSSS?*%SSSSSS%*.", "             .;?%SSSS%+*SSSSSSSS##SSSSSSSS?+?SS%SSSS%+.", "             .*%%%SSS%+*%SSSSSSSSSSSSSSSSS%*+*?%SSSSS?;.", "            .;?%%%SS%?*?%%S%%??*******++**?*+;;***+**+;.", "            .+%%%%%%?;;++++;:..:;****+::+**+;;*%?;;;;+*+;::...", "            .+?%?+++;;;:;::....:;?##@%;+?*;:..;**;::+;;+*+;::..", "          ...:;;:.:;;;:;+++**????%#S#S%%%?**;:.;**:.;+*%%?+;:::.", "          ::....::....;+%#@@@@#@@@@##S%???%%%++?%*:..?@@S*++;;;:.", "           ...:?%;..:;*S#@@@@@######%?*****?%??##*. .+%%S%*++;;;:::.", "           ...:*?*;;**%#@@@@@@@#SSS%?******?%%*+%%; .;+;???%%+;::.::.", "      .       .:*%*++*S#@@@@@###SS%********?%?:;%%;.:+++?**S#*;+;..:.", " ..  .:. ..:.. :+?**+*S#@@@@#SSSS%?*********??;;*?+::*SS#??%%?**+;:.", "..    .  .:;...:++;;+?####SSSSSSS%?*********?%?;::+??????*+;+**;;;:...", "  ........::.;*+:...;?SSSSSSSSSSS%?**++*****?%%?;..:+*?S*;++;+??+;;;:.", "  :+:.   .;;;:::.:;:;?SSSSSSSSSSSS?**++*****?%%%?;..:+*S%**?%##%*;;;;:.", "......   .;;::..:::;*???%SSSS%%SSS%********??%%%%*:.:+*%%*?SSSS?****+;.", "  .  .:;:..:..  ....:;++***+;;;?SS%*+*******?%%%%*+:;?%??*%S??SS?*??+;..", " ... :;+*;:::.  .::.:*???????*;:+%%*++??*;++*?%%?**+*SS?*?SS**S#%?*+*+.", " .::...:*%+::...:**+++;;+++?S?*::*?;:+*+++;+?S##%*?+:;+%**%S%?%S*;:;**;.", "..:;++::;?;:.::.;*%%%?*?S##@@@#?+??;.;+*?*++**?%%S%*+:;**+;+%%?%?*;;;?+:", "....:;..:;:..::.;?S##S%SSSS#@#S%?%?;:::;*????????%%%?;:*?+;?S%%SS%*+*+;;", "        .::.   .;%SSSSSSSSS###S??%?;::::::::::::;*?%*;::;;;;++?S%?%S#%*;", "       ..**:.   ;?SSSSSSSSSSSS?*?%?;::::::::::::;*%?*+;;+%S*;:;+*?%????*", "......++;::.    :*%S##SSSSSSS?+*%S%+;::::::::::::*S?;;%#S?%*+*%*?@@S%**%", "...+*;+*:  ...  :+%S##SSSSSS?;;*%##%*++;:::::::::*S*.:?@@%+++?#%?SSS%+**", "...;???*:.....  .;?%#####SS%;. .;?SS%%%*;::::::::+?;..:+**+;:;%%?%?+;:::", ";.. .;;:::.     .;?%#@@###%?+:....;+*?%%+;::::::;**;;.....::..:+?%?*+::.", "..    .:*+.     .;?%#@@@##S%?*+++*?SSSSS?*;;::::+%*;;;:;::...:;;;;;*+:.", "     :.:*+.     .;?%S##@#%?**?%%S#@##SSSS%?;:::;*%?;:..:+;....::.:+;..", "      ....      .:*%S####?++++*?SSSS%????%%?+;+*%%+.   ..    .;;;::.", "                 .+?%##@###SSSS##SS%*;:;;*%S?*?%%*:    .  ...:+??;", "    .. .         .:*%S###@#####@@@@S*;::;+?%%SSS?: .::;++...  ..:..", "   ....;;.        .;*%S##@@###@@@@#?;:::;*?%S%S?;.::;*???;;.:;:. ..", "  ..   ..          .:+?S#@####@@@@%+:::;*%SSS%?+:;*;;+;;;:::+?*.", "                     .:*%S####@@@@S?+***?%%S%??+:+%?:..;+:...;;..", "                       .;?%##@#@@@@#SSSSS%???SS*::;*: .;*:   ..", "                         :+?SS##@#@@@#S?**+?SSS+....... :;:..", "                          .:+*?SS%SS%?;.:*%SSSS*;;;.::.", "                             ..::.....:;*S#SSS%*;;..:::..", "                                 .:;+?%####SSSS*....:::::..", "     ..           .;:.     .:;;++*%S##@@#S%%%%%?;..::::..::...", "     ...         .;**;:    .;?S###@@@@#S?****??*::.:;::..::::::::.", "     .:          .;*??+. ...:*%#@@@@@#S?*****?*;:::;;;:..:::::;;;:::..", "    .::          .:*%%?+:.;++*%##@@@@#S*****?*;:;::;;;:. .:::...:::;::..", "    .::...   ::  ..+?%%%*:;*%S#@@@@#S%?***?%?;:;;..::::...:::.   .......", "    .::::.   :;::;::+?%S%**?%S#@@@@S?**??%%?+::;:.:;:..:::.::.", "   .:::::..  .:;*?*:.+?%%%%%S##@@@#%%%%%S%*;:;;;+;;;:..::. .:.", "   ..::;:..   .:+??*;:+%SSSS##@@@@#%SSS%*;.:;;:;++;::.::...:..", "      :::::.    .:+?*;;?SS%S##@@@@@S?*+:..::;.  .:;;:..:::::.", "      .:;;::.     .:;;;+%SSSSSS%?*+:.   .:::.     .:..::::;;.", "      .:;:::..        ..:;;;;;:.      ......        .::::;;:.", "       .:;::::.                    . .......        .::::;;:.", "         ..:;;:.        ....... ........::.          .:;;:::.", "           .:;:.        .....      ..:....            ..::;.", "            .:::                   .:..                  ...", "             ....                 ..."];
const COLS = 72, ROT = 6;
const RANK = { ' ': 0, '.': 1, '*': 2, '%': 3, 'S': 4, '#': 5, '@': 6 };

function rotor(t) {
  const g = Array.from({ length: ROT }, () => Array(COLS).fill(' '));
  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (y < 0 || y >= ROT || x < 0 || x >= COLS) return;
    if (RANK[c] >= RANK[g[y][x]]) g[y][x] = c;
  };
  const a = -.1, ca = Math.cos(a), sa = Math.sin(a), CX = 31, CY = 2.6, RX = 25, RY = 2.2;
  const at = (th, s) => {
    const x = RX * s * Math.cos(th), y = RY * s * Math.sin(th);
    return [CX + x * ca - y * sa, CY + x * sa + y * ca];
  };
  for (let i = 0; i < 140; i++) { const [x, y] = at(i / 140 * Math.PI * 2, 1); put(x, y, '.') }
  const th = t * 9;
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i <= 70; i++) {
      const s = i / 70, [x, y] = at(th + k * Math.PI, s);
      if (s > .15) { put(x, y - 1, '*'); put(x, y + 1, '*') }
      put(x, y, s < .2 ? '@' : s < .6 ? '#' : s < .9 ? 'S' : '%');
    }
  }
  put(CX, CY, '@');
  return g.map(r => r.join(''));
}

const ph = $('.ph');
if (ph) ph.textContent = PORTRAIT.join('\n');

async function runBoot() {
  const out = document.createElement('div');
  out.id = 'bt';
  out.innerHTML = '<pre id="face"><span id="rot"></span>\n<span id="bod"></span></pre><p id="bm">Booting...<u class="caret"></u></p>';
  boot.append(out);
  const rot = $('#rot', out);
  $('#bod', out).textContent = PORTRAIT.slice(ROT).join('\n');
  let last = 0;
  const spin = now => {
    if (finished) return;
    if (now - last >= 33) { last = now; rot.textContent = rotor(now / 1000).join('\n') }
    requestAnimationFrame(spin);
  };
  requestAnimationFrame(spin);
  await sleep(2400);
  finish();
}

boot.onclick = () => { skipped = true; finish() };
if (root.classList.contains('nb') || reduce) { boot.remove(); finish() }
else runBoot();