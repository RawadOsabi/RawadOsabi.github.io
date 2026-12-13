/* ==========================================================
   EDIT THIS FILE TO MAKE THE PORTFOLIO YOURS.
   Everything on the page (and everything the "Ask about me"
   box can answer) comes from this one object.
   Anything left as "" is simply hidden on the page.
   Lines marked  TODO  still need your real information.
   ========================================================== */

const PORTFOLIO = {
  name: "Rawad Osabi",
  title: "Computer Scientist",   // the big line under your name on the home page
  role: "Computer Science student, Artificial Intelligence track",
  tagline:
    "Third-year Computer Science student at Effat University, specializing in Artificial Intelligence. I build practical AI and software solutions that turn ideas into real-world impact.",
  location: "Jeddah, Saudi Arabia",
  university: "Effat University",
  degree: "B.Sc. Computer Science, AI track",
  year: "Third year (started 2024)",
  email: "rawadosabi1@gmail.com",
  phone: "+966553360429",  // shown as Call and WhatsApp buttons; leave "" to hide them
  github: "https://github.com/RawadOsabi",
  linkedin: "",            // TODO: paste your LinkedIn URL; the LinkedIn buttons stay hidden until you do
  cv: "Rawad_Osabi_CV.pdf",              // the English CV in the my-portfolio folder
  cvArabic: "Rawad_Osabi_CV_Arabic.pdf",  // the Arabic CV; leave "" to hide its link
  photo: "images/profile.jpg", // a square photo; your initials show until it exists
  available: "Open to AI and software engineering internships.",

  about: [
    "I'm a third-year Computer Science student at Effat University, specializing in the Artificial Intelligence track.",
    "What drew me to tech is simple: I love creating things and solving real problems with technology. I'm always the first to try a new tool or framework, and I enjoy turning ideas into working solutions, from AI models to full applications.",
  ],

  // Scrolling strip under the hero. TODO: keep only tools you have used.
  stack: ["Python", "Machine Learning", "Data Analysis", "Bayesian networks", "Search & planning", "pandas", "scikit-learn", "JavaScript", "PHP", "MySQL", "HTML & CSS", "Java", "Git & GitHub", "VS Code"],

  // level: 1 = learning, 5 = use every day.  TODO: adjust the levels and remove anything you haven't used.
  skills: [
    { area: "AI & machine learning", items: [["Python", 4], ["Machine learning", 3], ["Bayesian networks", 3], ["Search (A*, minimax)", 3], ["scikit-learn", 3], ["Model evaluation", 3]] },
    { area: "Data", items: [["pandas", 3], ["NumPy", 3], ["Data cleaning", 4], ["Visualization", 3], ["SQL", 3]] },
    { area: "Software", items: [["Java", 3], ["JavaScript", 3], ["HTML & CSS", 4], ["PHP", 3], ["MySQL", 3]] },
    { area: "Tools & product", items: [["Requirements (SRS)", 3], ["UI/UX design", 3], ["Git & GitHub", 3], ["VS Code", 4], ["Jupyter / Colab", 3], ["Problem solving", 5]] },
  ],

  // The FIRST project is the featured (large) card. Each project also gets its own page: project.html?p=<slug>
  // image   = the card picture (leave it out to use a cover drawn in code)
  // gallery = screenshots shown on the project's page: { src, caption }
  // problem / approach / result are optional: empty ones are hidden.
  projects: [
    {
      slug: "water-agent",
      title: "Water leak & theft detective",
      color: "#1FA3D6",      // this project's colour on the site
      year: "2026",
      tags: ["ai"],
      image: "images/projects/water-ranking.jpg",
      status: "Completed",
      summary: "An AI agent that watches 20 districts of Jeddah's water network and tells a leaking pipe from stolen water, using only the meters. A 3D simulator you can play with, plus a narrated demo film. AI course project with Osama and Suhaib, linked to Saudi Vision 2030's National Water Strategy.",
      problem: "Jeddah loses around 40% of its water in the pipe network. A burst pipe and an illegal connection both make the same gap between water sent and water billed, so a simple threshold sees that something is wrong but not what. Thieves also tamper with meters, and sensors are noisy.",
      approach: "Forward-chaining rules turn each district's inflow, pressure, night flow and customer meters into facts. A Bayesian network then reasons over those facts, with tampering as a hidden cause and weekends as an explanation for low use, to give the probability of normal use, a leak or theft. The agent only names theft when it is at least 60% sure, explains every verdict in plain words, and ranks the 20 districts so crews go to the worst first. A mass-balance simulator that is independent of the network generates the test cases, and a 3D city in Three.js shows it all live.",
      result: "Tested on 500 cases with 5 seeds, it meets every target from our proposal: 93.8% correct labels (target 85%), 80.7% of thefts found (80%), 1.1% false theft accusations (under 10%), and the true district in the top 3 for 99.7% of cases. A fixed in-vs-out threshold scores 73.0% and names no thefts. Accuracy holds at 86.5% with three times the sensor noise.",
      stack: ["JavaScript", "Bayesian networks", "Rule-based reasoning", "Three.js", "Vite", "Simulation & evaluation"],
      code: "https://github.com/RawadOsabi/water-leak-theft-detective",
      demo: "water-agent/",
      video: { src: "videos/water-agent-demo.mp4", poster: "videos/water-agent-poster.jpg", caption: "Narrated demo, 1:50: the problem, how the agent reasons, five live scenarios and the results.",
        versions: [
          { label: "English", lang: "en", src: "videos/water-agent-demo.mp4", poster: "videos/water-agent-poster.jpg", caption: "Narrated demo, 1:50: the problem, how the agent reasons, five live scenarios and the results." },
          { label: "العربية", lang: "ar", src: "videos/water-agent-demo-ar.mp4", poster: "videos/water-agent-poster-ar.jpg", caption: "عرض مسرود، 1:50: المشكلة، وكيف يفكر الوكيل، وخمسة سيناريوهات حية، والنتائج." },
        ] },
      gallery: [
        { src: "images/projects/water-leak.jpg", caption: "Burst pipe in Al-Balad: the agent's verdict, its reasons and how sure it is." },
        { src: "images/projects/water-tamper.jpg", caption: "Tampered meters in Al-Salamah, with the Bayesian network that infers the hidden tampering." },
        { src: "images/projects/water-ranking.jpg", caption: "Three incidents at once: every district ranked, the true three at the top." },
        { src: "images/projects/water-weekend.jpg", caption: "A quiet weekend: meters read low, and nobody is accused." },
        { src: "images/projects/water-eval.jpg", caption: "The evaluation page: every target from the proposal, against three baselines." },
      ],
    },
    {
      slug: "careconnect",
      title: "CareConnect clinic booking system",
      color: "#8B5CF6",
      year: "2025",
      tags: ["web"],
      image: "images/projects/clinic-home.jpg",
      summary: "A full-stack web app where patients book visits with specialists and staff manage every appointment from a dashboard. Team of two, CS2111 Web Development.",
      problem: "Booking a clinic visit by phone is slow, and staff need one place to see, update and cancel appointments.",
      approach: "PHP and MySQL back end with four related tables (users, services, staff, appointments) and full create, read, update and delete. Prepared statements against SQL injection, hashed passwords and sessions for the staff login, and an admin-only dashboard. Vanilla JavaScript handles form validation, service selection, filtering appointments by staff and status updates, in a responsive custom-CSS design across 7 pages.",
      result: "A working, database-driven app that runs on desktop, tablet and phone, with no CSS or JavaScript frameworks.",
      stack: ["PHP", "MySQL", "JavaScript", "HTML & CSS"],
      code: "https://github.com/RawadOsabi/careconnect",
      demo: "",            // PHP + MySQL can't run on GitHub Pages; add a link here if you host it elsewhere
      gallery: [
        { src: "images/projects/clinic-home.jpg", caption: "Home: featured services and the reasons to book online." },
        { src: "images/projects/clinic-services.jpg", caption: "Services and specialists, loaded from the database." },
        { src: "images/projects/clinic-book.jpg", caption: "Booking form with client-side validation." },
        { src: "images/projects/clinic-dashboard.jpg", caption: "Admin dashboard: filter by staff, update status, delete bookings." },
        { src: "images/projects/clinic-login.jpg", caption: "Staff login with hashed passwords and sessions." },
        { src: "images/projects/clinic-mobile.jpg", caption: "The same app on a phone.", tall: true },
      ],
    },
    {
      slug: "souq-plus",
      title: "Souq+ verified marketplace",
      color: "#22A06B",
      year: "2026",
      tags: ["product", "web"],
      image: "images/projects/market-home.jpg",
      summary: "A Saudi second-hand marketplace built to beat Haraj on trust: ID-verified sellers, payments held until the item arrives, courier delivery, and an admin console. Team project: I was the software engineer for requirements and design, and a teammate wrote the code.",
      problem: "Classifieds apps like Haraj still depend on cash meetups with strangers, scams are a common complaint, and search and design feel dated.",
      approach: "Sellers pass a National ID / Iqama or CR check before they can list. Buyers pay with mada or STC Pay and the money is held until they confirm delivery, with doorstep courier delivery across Riyadh, Jeddah, Dammam, Makkah and Madinah. In-app chat hides phone numbers, new listings get a suggested price range, and an admin console handles the ID verification queue, reported listings, disputes, bans and an audit log. A demo role switcher shows each role: guest, buyer, verified and unverified seller, dealer and admin.",
      result: "A complete, live product on Vercel. My part: I wrote the Software Requirements Specification (SRS), designed the UI/UX and user flows, defined the business model and the trust features, and worked alongside my teammate, who wrote the code, through the build.",
      stack: ["Requirements (SRS)", "UI/UX design", "Business Model Canvas", "Role-based access", "Escrow payments", "React", "Vercel"],
      code: "",            // TODO: GitHub link
      demo: "https://souq-plus-sigma.vercel.app/",
      gallery: [
        { src: "images/projects/market-home.jpg", caption: "Home: verified sellers, protected payment and courier delivery up front." },
        { src: "images/projects/market-browse.jpg", caption: "Browse and search with filters, including verified sellers only." },
        { src: "images/projects/market-listing.jpg", caption: "Listing page with the seller's verification and a safe Buy button." },
        { src: "images/projects/market-chat.jpg", caption: "In-app chat that masks phone numbers to stop off-platform scams." },
        { src: "images/projects/market-checkout.jpg", caption: "Secure checkout: delivery, mada / STC Pay, money held until delivery." },
        { src: "images/projects/market-sell.jpg", caption: "Create a listing, with a suggested price range from similar items." },
        { src: "images/projects/market-admin.jpg", caption: "Admin console: ID verification queue, reports, disputes and audit log." },
        { src: "images/projects/market-mobile.jpg", caption: "Souq+ on a phone.", tall: true },
      ],
    },
  ],

  filters: [
    ["all", "All"],
    ["ai", "AI & data"],
    ["web", "Web"],
    ["product", "Product"],
  ],

  // Certificates, most relevant first. The section stays hidden while this list is empty.
  // image = a picture or scan of the certificate, e.g. "images/certificates/cisco-itn.jpg"
  // link  = where it can be checked (Credly, Coursera, the issuer's page), or "" for none
  // Example:
  // { title: "Introduction to Networks (ITN)", issuer: "Cisco Networking Academy", date: "2025", image: "images/certificates/cisco-itn.jpg", link: "" },
  // The first 6 show on the page; the rest appear when a visitor clicks "Show all".
  certificatesShown: 6,
  certificates: [
    { title: "Python Data Structures", issuer: "University of Michigan", date: "Dec 2024", image: "images/certificates/umich-python-data.jpg", link: "https://coursera.org/verify/5DL6R5K6WQX4" },
    { title: "Programming for Everybody (Getting Started with Python)", issuer: "University of Michigan", date: "Dec 2024", image: "images/certificates/umich-python-basics.jpg", link: "https://coursera.org/verify/ZQOPUFQM4WYC" },
    { title: "Introduction to DevOps", issuer: "IBM", date: "Mar 2026", image: "images/certificates/ibm-devops.jpg", link: "https://coursera.org/verify/XCUE1O64GKMB" },
    { title: "Digital Safety and Security", issuer: "Arizona State University", date: "Apr 2025", image: "images/certificates/asu-digital-safety.jpg", link: "https://coursera.org/verify/C2M9Z25OC66G" },
    { title: "Business Strategy: Business Model Canvas Analysis with Miro", issuer: "Coursera project", date: "Nov 2026", image: "images/certificates/bmc-miro.jpg", link: "https://coursera.org/verify/IY2QLUAL1GQO" },
    { title: "Intellectual Property as Competitive Advantage for Companies", issuer: "EDHEC Business School", date: "Nov 2026", image: "images/certificates/edhec-ip.jpg", link: "https://coursera.org/verify/VQFRMQ272R07" },
    { title: "Academic Information Seeking", issuer: "University of Copenhagen and DTU", date: "Apr 2025", image: "images/certificates/dtu-info-seeking.jpg", link: "https://coursera.org/verify/DK14H5QPBU83" },
    { title: "Successful Presentation", issuer: "University of Colorado Boulder", date: "Nov 2025", image: "images/certificates/boulder-presentation.jpg", link: "https://coursera.org/verify/1VB84U7EUJSX" },
    { title: "The Sustainable Development Goals: A Global, Transdisciplinary Vision for the Future", issuer: "University of Copenhagen", date: "Mar 2026", image: "images/certificates/copenhagen-sdg.jpg", link: "https://coursera.org/verify/V6EDX6SILBFG" },
    { title: "Cultural Intelligence: Become a Global Citizen", issuer: "Macquarie University", date: "Mar 2026", image: "images/certificates/macquarie-cq.jpg", link: "https://coursera.org/verify/XK57Q8H87YPS" },
    { title: "Design Brainstorming Diagrams for Businesses with Creately", issuer: "Coursera project", date: "Nov 2026", image: "images/certificates/creately-brainstorm.jpg", link: "https://coursera.org/verify/LF55AMP7YMR1" },
    { title: "Create a Business Mind Map with Coggle", issuer: "Coursera project", date: "Nov 2026", image: "images/certificates/coggle-mindmap.jpg", link: "https://coursera.org/verify/FQTZ2BGHEDPS" },
    { title: "Digital Communication and Emotion", issuer: "Arizona State University", date: "Nov 2025", image: "images/certificates/asu-digital-emotion.jpg", link: "https://coursera.org/verify/C93EKS1GSYY4" },
    { title: "Digital Tools and Well-Being", issuer: "Arizona State University", date: "Dec 2024", image: "images/certificates/asu-wellbeing.jpg", link: "https://coursera.org/verify/FLBB8ABBIOJF" },
    { title: "Personal Productivity, Time Management and Prioritization", issuer: "Starweaver", date: "Dec 2024", image: "images/certificates/starweaver-productivity.jpg", link: "https://coursera.org/verify/RY4YO179Y43H" },
  ],

  // Extra facts the "Ask about me" box can answer from. Plain sentences.
  facts: [
    "I'm a third-year computer science student on the artificial intelligence track at Effat University; I started in 2024.",
    "I got into tech because I love creating things and solving problems with technology, and I like trying new tools.",
    "I'm open to AI and software engineering internships, and I love working in teams that build with AI.",
    "I graduated in 2024 from Green Hills International School with an American High School Diploma and a final grade of 99%.",
    "My English level is IELTS 6.5, and Arabic is my native language.",
    "The best way to reach me is email at rawadosabi1@gmail.com, or by phone and WhatsApp at +966 55 336 0429.",
  ],
};
