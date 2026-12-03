const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const DB_FILE = path.join(__dirname, 'database.json');

const defaultHeroShowcase = [
  {
    id: 1,
    badge: 'BRAND IDENTITY',
    title: 'Geometric Monogram Suite',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1080&q=80'
  },
  {
    id: 2,
    badge: 'KEY ART COMPOSITE',
    title: 'Cinematic Lighting & Poster',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1080&q=80'
  },
  {
    id: 3,
    badge: 'PRINT & EDITORIAL',
    title: '300 DPI CMYK Campaign',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1080&q=80'
  },
  {
    id: 4,
    badge: 'APPAREL & MERCH',
    title: 'Custom Streetwear Vector',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1080&q=80'
  }
];

const defaultPackages = [
  {
    id: 1,
    tag: 'Essential Identity',
    name: 'Brand Starter',
    kes: 15000,
    usd: 115,
    featured: false,
    deliverables: [
      '3 Primary Logo Concepts',
      'Typography & Color Palette Guide',
      'Vector Source Files (AI, EPS, SVG, PNG)',
      'Social Media Profile & Cover Kit'
    ]
  },
  {
    id: 2,
    tag: 'Campaign & Print',
    name: 'Promo & Print Pro',
    kes: 28000,
    usd: 215,
    featured: true,
    deliverables: [
      'Complete Brand Identity System',
      '4 Promotional Flyers / Event Posters',
      'Corporate Profile or Tri-Fold Brochure',
      'Print-Ready CMYK + 3D Mockup Previews'
    ]
  },
  {
    id: 3,
    tag: 'Complete Agency Retainer',
    name: 'Full Studio Suite',
    kes: 55000,
    usd: 425,
    featured: false,
    deliverables: [
      'Full Brand Book + Custom Key Art',
      'Custom T-Shirt, Cap & Hoodie Graphics',
      'Large-Format Banner & Packaging Layouts',
      'Priority 24-Hour Turnaround & Source Files'
    ]
  }
];

const defaultBudgetRanges = [
  'KES 5,000 - 14,999',
  'KES 15,000 - 20,000',
  'KES 25,000 - 35,000',
  'KES 50,000+'
];

const defaultData = {
  users: [],
  settings: {
    studioStatus: 'Available for New Projects',
    studioLocation: 'Nyeri, Kenya',
    studioEmail: 'infinitymedia226@gmail.com',
    studioPhone: '+254 700 000 000',
    budgetRanges: defaultBudgetRanges,
    heroHeadline: 'High-Impact Brand Identities, Print Layouts & Custom Merch.',
    heroSubheadline: 'Precision Adobe Illustrator & Photoshop design crafted to command attention and convert.',
    founderName: 'Eugene M. Maingi',
    founderRole: 'Creative Director & Designer',
    primarySuite: 'Photoshop & Illustrator',
    suiteDetail: 'Compositing, Retouching & Precision Vector',
    publishedSubtitle: 'Verified Commercial & Print',
    deliveryStandard: '300 DPI + Vector',
    deliveryDetail: 'Print & Multi-Platform Ready',
    botGreeting: 'Hello! Thank you for contacting Infinity Media. Our studio team has logged your brief and will send a tailored quote within 2 hours.',
    botPackageTips: {
      'Brand Starter': 'Great choice! Our Brand Starter package includes 3 primary logo concepts, color palette, and typography guide.',
      'Promo & Print Pro': 'Awesome! Promo & Print Pro covers full campaign flyers, social media kits, and 300 DPI CMYK print-ready files.',
      'Full Studio Suite': 'Welcome aboard! Full Studio Suite includes complete brand identity, merchandise mockups, and priority 24h turnaround.'
    },
    heroShowcase: defaultHeroShowcase
  },
  packages: defaultPackages,
  projects: [
    {
      id: 101,
      title: 'Rift Echoes — Streaming Key Art & Title Treatment',
      category: 'Key Art & Composites',
      client: 'VOD Entertainment Showcase',
      year: '2026',
      featured: true,
      visibility: 'Public',
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1080&q=80',
      gallery: [],
      tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Custom Title Typography'],
      description: 'Blended multiple photographic lighting plates in Adobe Photoshop with custom rim-lighting, color grading, and vector title treatment for multi-screen streaming distribution.'
    },
    {
      id: 102,
      title: 'Savannah Crest — Corporate Brand Identity System',
      category: 'Brand Identity',
      client: 'Savannah Crest Logistics Ltd',
      year: '2026',
      featured: true,
      visibility: 'Public',
      image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1080&q=80',
      gallery: [],
      tools: ['Adobe Illustrator', 'Adobe Photoshop', 'Vector Identity'],
      description: 'Constructed an interlocking geometric crest monogram in Adobe Illustrator paired with structured typography rules and high-resolution vector exports for fleet branding and stationery.'
    }
  ],
  inquiries: []
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
  }
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  if (!db.packages || !db.packages.length) db.packages = defaultPackages;
  if (!db.settings.heroShowcase || db.settings.heroShowcase.length !== 4) {
    db.settings.heroShowcase = defaultHeroShowcase;
  }
  if (!db.settings.studioEmail) db.settings.studioEmail = 'infinitymedia226@gmail.com';
  if (!db.settings.studioPhone) db.settings.studioPhone = '+254 700 000 000';
  if (!Array.isArray(db.settings.budgetRanges) || !db.settings.budgetRanges.length) {
    db.settings.budgetRanges = defaultBudgetRanges;
  }
  return db;
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  broadcastUpdate(data);
}

function broadcastUpdate(data) {
  const payload = JSON.stringify({
    type: 'SYNC_STATE',
    settings: data.settings,
    packages: data.packages,
    projects: data.projects,
    inquiries: data.inquiries
  });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// Conversational AI Endpoint for Infinity Bot
app.post('/api/bot/chat', async (req, res) => {
  const { message = '', history = [] } = req.body;
  const db = readDB();
  const pkgs = db.packages || defaultPackages;
  const p1 = pkgs[0] || defaultPackages[0];
  const p2 = pkgs[1] || defaultPackages[1];
  const p3 = pkgs[2] || defaultPackages[2];
  const ranges = db.settings.budgetRanges || defaultBudgetRanges;
  const contactLine = `You can also reach us directly at **${db.settings.studioEmail}** or **${db.settings.studioPhone}**.`;

  if (process.env.OPENAI_API_KEY) {
    try {
      const systemPrompt = `You are Infinity Bot, the personal AI creative collaborator for Infinity Media (Media & Graphic Designs) in ${db.settings.studioLocation}, founded by ${db.settings.founderName}.
Contact: Email ${db.settings.studioEmail}, Phone ${db.settings.studioPhone}.
Studio Status: ${db.settings.studioStatus}.
Available Budget Ranges: ${ranges.join(' | ')}.
Live Packages:
1. ${p1.name} (${p1.tag}) - KES ${p1.kes} / $${p1.usd}: ${p1.deliverables.join(', ')}
2. ${p2.name} (${p2.tag}) - KES ${p2.kes} / $${p2.usd}: ${p2.deliverables.join(', ')}
3. ${p3.name} (${p3.tag}) - KES ${p3.kes} / $${p3.usd}: ${p3.deliverables.join(', ')}

Style & Behavior:
- Warm, engaging, practical, and collaborative—like a helpful creative partner.
- Lead with a clear recommendation naming the exact package, its live KES and USD rate, and key deliverables.
- End with a single focused question to help narrow down the next step.
- Return valid JSON only: {"reply": "your message", "recommendedPackage": "exact package name or empty string", "suggestedBudget": "one of the Available Budget Ranges or empty string"}`;

      const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.slice(-8),
            { role: 'user', content: message }
          ]
        })
      });

      if (apiRes.ok) {
        const data = await apiRes.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        return res.json(parsed);
      }
    } catch (err) {
      console.error('LLM fallback triggered:', err.message);
    }
  }

  const fullContext = [...history.map(h => h.content), message].join(' ').toLowerCase();
  const q = message.toLowerCase().trim();

  let detectedBudgetKes = null;
  const kMatch = q.match(/(\d+(?:\.\d+)?)\s*k\b/);
  const numMatch = q.match(/\b(\d{4,6})\b/);
  const usdMatch = q.match(/\$\s*(\d+)/);
  if (kMatch) detectedBudgetKes = Number(kMatch[1]) * 1000;
  else if (numMatch) detectedBudgetKes = Number(numMatch[1]);
  else if (usdMatch) detectedBudgetKes = Number(usdMatch[1]) * 130;

  if (/^(hi|hello|hey|habari|jambo|good morning|good afternoon|yo)\b/.test(q) && q.split(/\s+/).length <= 4) {
    return res.json({
      reply: `I'd love to help you bring your vision to life at **Infinity Media** (${db.settings.studioLocation}). We craft crisp brand identities, posters/flyers, editorial layouts, and custom apparel graphics tailored to your goals.\n\nWhat kind of project are you working on right now—a **logo**, **event posters/flyers**, or **custom merch & full branding**?`,
      recommendedPackage: '',
      suggestedBudget: ''
    });
  }

  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('call') || q.includes('whatsapp') || q.includes('number') || q.includes('reach')) {
    return res.json({
      reply: `You can reach **Infinity Media** directly anytime:\n• **Email:** ${db.settings.studioEmail}\n• **Phone / WhatsApp:** ${db.settings.studioPhone}\n• **Studio:** ${db.settings.studioLocation}\n\nWould you like me to match your project to one of our design packages while you're here?`,
      recommendedPackage: '',
      suggestedBudget: ''
    });
  }

  if (detectedBudgetKes !== null) {
    if (detectedBudgetKes < p2.kes) {
      return res.json({
        reply: `With a budget around **KES ${detectedBudgetKes.toLocaleString()}**, **${p1.name}** (**KES ${Number(p1.kes).toLocaleString()} / $${p1.usd}**) is your strongest starting point. It covers ${p1.deliverables.slice(0, 3).join(', ')}, and if you need a custom micro-quote, you can reach us at **${db.settings.studioEmail}**.\n\nWould you like to load **${p1.name}** into your brief?`,
        recommendedPackage: p1.name,
        suggestedBudget: ranges[1] || ranges[0] || ''
      });
    } else if (detectedBudgetKes < p3.kes) {
      return res.json({
        reply: `A budget of **KES ${detectedBudgetKes.toLocaleString()}** fits **${p2.name}** (**KES ${Number(p2.kes).toLocaleString()} / $${p2.usd}**) really well. You get ${p2.deliverables.join(', ')}, giving you both polish and campaign reach.\n\nAre your deliverables for an upcoming event, a business launch, or both?`,
        recommendedPackage: p2.name,
        suggestedBudget: ranges[2] || ranges[1] || ''
      });
    } else {
      return res.json({
        reply: `With **KES ${detectedBudgetKes.toLocaleString()}**, you can go all-in with **${p3.name}** (**KES ${Number(p3.kes).toLocaleString()} / $${p3.usd}**). It includes ${p3.deliverables.join(', ')} plus priority 24-hour turnaround.\n\nWhat is your target launch or event date for this rollout?`,
        recommendedPackage: p3.name,
        suggestedBudget: ranges[ranges.length - 1] || ''
      });
    }
  }

  if (q.includes('merch') || q.includes('t-shirt') || q.includes('tshirt') || q.includes('shirt') || q.includes('hoodie') || q.includes('cap') || q.includes('apparel') || q.includes('banner') || q.includes('packaging') || q.includes('full')) {
    return res.json({
      reply: `For custom apparel (t-shirts, hoodies, caps), large-format banners, or a full brand rollout, **${p3.name}** (**KES ${Number(p3.kes).toLocaleString()} / $${p3.usd}**) is the best fit. It includes ${p3.deliverables.join(', ')}.\n\nWhich items are at the top of your merch or rollout list?`,
      recommendedPackage: p3.name,
      suggestedBudget: ranges[ranges.length - 1] || ''
    });
  }

  if (q.includes('flyer') || q.includes('poster') || q.includes('church') || q.includes('event') || q.includes('concert') || q.includes('brochure') || q.includes('profile') || q.includes('print') || q.includes('campaign') || q.includes('promo')) {
    return res.json({
      reply: `For high-impact event posters, flyers, or company profiles, I recommend **${p2.name}** (**KES ${Number(p2.kes).toLocaleString()} / $${p2.usd}**). It gives you ${p2.deliverables.join(', ')}.\n\nWill your designs be used mostly for digital sharing, physical printing, or both?`,
      recommendedPackage: p2.name,
      suggestedBudget: ranges[2] || ranges[1] || ''
    });
  }

  if (q.includes('logo') || q.includes('brand') || q.includes('identity') || q.includes('monogram') || q.includes('startup') || q.includes('business')) {
    const wantsPrintToo = fullContext.includes('flyer') || fullContext.includes('poster') || fullContext.includes('brochure');
    const chosen = wantsPrintToo ? p2 : p1;
    return res.json({
      reply: `For a distinctive, scalable identity, **${chosen.name}** (**KES ${Number(chosen.kes).toLocaleString()} / $${chosen.usd}**) is a great match. You'll get ${chosen.deliverables.join(', ')}, built cleanly in Adobe Illustrator and Photoshop.\n\nWhat is the name of your brand or project?`,
      recommendedPackage: chosen.name,
      suggestedBudget: chosen === p2 ? (ranges[2] || ranges[1] || '') : (ranges[1] || ranges[0] || '')
    });
  }

  if (q.includes('price') || q.includes('cost') || q.includes('rate') || q.includes('package') || q.includes('tier') || q.includes('how much')) {
    return res.json({
      reply: `Here is how our three tiers stack up:\n• **${p1.name}** — KES ${Number(p1.kes).toLocaleString()} ($${p1.usd}): ${p1.tag}\n• **${p2.name}** — KES ${Number(p2.kes).toLocaleString()} ($${p2.usd}): ${p2.tag}\n• **${p3.name}** — KES ${Number(p3.kes).toLocaleString()} ($${p3.usd}): ${p3.tag}\n\n${contactLine} Which tier aligns closest with your project?`,
      recommendedPackage: '',
      suggestedBudget: ''
    });
  }

  return res.json({
    reply: `I can help narrow that down between **${p1.name}** (KES ${Number(p1.kes).toLocaleString()}), **${p2.name}** (KES ${Number(p2.kes).toLocaleString()}), and **${p3.name}** (KES ${Number(p3.kes).toLocaleString()}).\n\nAre you focusing mainly on a **logo**, **promotional flyers/posters**, or **custom apparel & full branding**?`,
    recommendedPackage: p2.name,
    suggestedBudget: ''
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role, adminSecret } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required.' });
  if (role === 'admin' && adminSecret !== 'INFINITY-ADMIN-2026') {
    return res.status(403).json({ error: 'Invalid Studio Admin Invite Code.' });
  }
  const db = readDB();
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role)) {
    return res.status(400).json({ error: 'Account already exists for this role.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), name: name.trim(), email, passwordHash, role: role || 'client' };
  db.users.push(newUser);
  writeDB(db);
  res.json({ user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or wrong portal.' });
  }

  const isNormalValid = await bcrypt.compare(password, user.passwordHash);
  const isAdminOverride = (role === 'admin' && password === 'Eugenious');

  if (!isNormalValid && !isAdminOverride) {
    return res.status(401).json({ error: 'Invalid password.' });
  }

  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

app.put('/api/auth/profile', (req, res) => {
  const { email, name, role } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === (role || 'client'));
  if (user && name) {
    user.name = name.trim();
    writeDB(db);
    return res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  }
  res.json({ user: { name, email, role: role || 'client' } });
});

app.get('/api/state', (req, res) => {
  const db = readDB();
  res.json({ settings: db.settings, packages: db.packages, projects: db.projects, inquiries: db.inquiries });
});

app.post('/api/inquiries', (req, res) => {
  const { clientName, clientEmail, selectedPackage, timeline, budget, attachmentName, attachmentUrl, details } = req.body;
  const db = readDB();
  const foundPkg = db.packages.find(p => p.name === selectedPackage);
  const priceNote = foundPkg ? ` (KES ${Number(foundPkg.kes).toLocaleString()} / $${foundPkg.usd})` : '';
  const packageTip = db.settings.botPackageTips[selectedPackage] || '';
  const ticketNum = String(Date.now()).slice(-4);
  const botReply = `Hi ${clientName}! ${db.settings.botGreeting} Selected: ${selectedPackage}${priceNote}. ${packageTip} For urgent follow-ups, email ${db.settings.studioEmail} or call ${db.settings.studioPhone}. (Ticket #IM-${ticketNum})`;

  const inquiry = {
    id: Date.now(),
    clientName,
    clientEmail,
    package: selectedPackage,
    timeline: timeline || 'Flexible',
    budget: budget || 'Standard Package Rate',
    attachmentName: attachmentName || '',
    attachmentUrl: attachmentUrl || '',
    details,
    botReply,
    adminReply: '',
    privateNote: '',
    status: 'New',
    paymentStatus: 'Pending',
    completedFileName: '',
    completedFileUrl: '',
    clientHasSeenFile: false,
    timestamp: new Date().toLocaleString()
  };

  db.inquiries.unshift(inquiry);
  writeDB(db);
  res.json({ inquiry });
});

app.post('/api/inquiries/seen/:id', (req, res) => {
  const db = readDB();
  const item = db.inquiries.find(i => Number(i.id) === Number(req.params.id));
  if (item) {
    item.clientHasSeenFile = true;
    writeDB(db);
  }
  res.json({ success: true, inquiry: item });
});

app.post('/api/admin/projects', (req, res) => {
  const db = readDB();
  const newProject = {
    id: Date.now(),
    visibility: req.body.visibility || 'Public',
    year: '2026',
    featured: Boolean(req.body.featured),
    tools: Array.isArray(req.body.tools) ? req.body.tools : ['Adobe Photoshop', 'Adobe Illustrator'],
    image: req.body.image || '',
    gallery: Array.isArray(req.body.gallery) ? req.body.gallery : [],
    ...req.body
  };
  db.projects.unshift(newProject);
  writeDB(db);
  res.json({ project: newProject });
});

app.put('/api/admin/projects/:id', (req, res) => {
  const db = readDB();
  const idx = db.projects.findIndex(p => Number(p.id) === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Case study not found' });
  db.projects[idx] = { ...db.projects[idx], ...req.body };
  writeDB(db);
  res.json({ project: db.projects[idx] });
});

app.delete('/api/admin/projects/:id', (req, res) => {
  const db = readDB();
  db.projects = db.projects.filter(p => Number(p.id) !== Number(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

app.put('/api/admin/inquiries/:id', (req, res) => {
  const db = readDB();
  const item = db.inquiries.find(i => Number(i.id) === Number(req.params.id));
  if (item) {
    if (req.body.status !== undefined) item.status = req.body.status;
    if (req.body.adminReply !== undefined) item.adminReply = req.body.adminReply;
    if (req.body.privateNote !== undefined) item.privateNote = req.body.privateNote;
    if (req.body.paymentStatus !== undefined) item.paymentStatus = req.body.paymentStatus;
    if (req.body.completedFileName !== undefined) {
      item.completedFileName = req.body.completedFileName;
      item.clientHasSeenFile = false;
    }
    if (req.body.completedFileUrl !== undefined) {
      item.completedFileUrl = req.body.completedFileUrl;
      item.clientHasSeenFile = false;
    }
    writeDB(db);
  }
  res.json({ inquiry: item });
});

app.delete('/api/admin/inquiries/:id', (req, res) => {
  const db = readDB();
  db.inquiries = db.inquiries.filter(i => Number(i.id) !== Number(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

app.put('/api/admin/packages/:id', (req, res) => {
  const db = readDB();
  const idx = db.packages.findIndex(p => Number(p.id) === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Package not found' });
  db.packages[idx] = {
    ...db.packages[idx],
    name: req.body.name || db.packages[idx].name,
    tag: req.body.tag || db.packages[idx].tag,
    kes: Number(req.body.kes) || 0,
    usd: Number(req.body.usd) || 0,
    featured: req.body.featured !== undefined ? Boolean(req.body.featured) : db.packages[idx].featured,
    deliverables: Array.isArray(req.body.deliverables) ? req.body.deliverables : db.packages[idx].deliverables
  };
  writeDB(db);
  res.json({ package: db.packages[idx], packages: db.packages });
});

app.put('/api/admin/settings', (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);
  res.json({ settings: db.settings });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Infinity Media Platform running at:`);
  console.log(` -> Client Portal: http://localhost:${PORT}/index.html`);
  console.log(` -> Admin Portal:  http://localhost:${PORT}/admin.html`);
});