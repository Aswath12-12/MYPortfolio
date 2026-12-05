import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { db } from './connection.js';
import { env } from '../config/env.js';
import { runMigrations } from './migrate.js';

export async function seedDatabase(): Promise<void> {
  await runMigrations();

  // 1. Admin User (never overwrite existing admins)
  const adminCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM admin_users'
  );
  if (Number(adminCountRes.rows[0]?.count || 0) === 0) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    await db.query(
      `INSERT INTO admin_users (username, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, 'super_admin', TRUE)`,
      [env.adminUsername, env.adminEmail, passwordHash]
    );
    console.log(`[DB] Seeded initial admin user (${env.adminUsername})`);
  }

  // 2. Profile (contact details intentionally empty until entered in Admin)
  const profileCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM profiles'
  );
  if (Number(profileCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO profiles (
        full_name, short_name, brand_name, institution, department,
        academic_status, leadership_position, headline, hero_title,
        hero_subtitle, hero_intro, hero_bio, about_journey, about_interests,
        about_philosophy, about_goals, currently_learning,
        profile_image_url, resume_url, email, phone, location, availability_status
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9,
        $10, $11, $12, $13, $14::jsonb,
        $15, $16, $17,
        NULL, NULL, '', '', '', $18
      )`,
      [
        'PK Haris Aswath',
        'Aswath',
        'ASWATH.DEV',
        "St. Xavier's Catholic College of Engineering, Nagercoil",
        'Information Technology',
        'Third Year',
        'Class Representative',
        'Information Technology Student | Aspiring Full-Stack Developer | AI Enthusiast | Technology Innovator | Game Development Enthusiast',
        'Building Ideas Into Intelligent Digital Experiences.',
        'Developer | AI Enthusiast | Innovator | Creative Thinker',
        'Exploring technology, developing meaningful applications, and transforming innovative ideas into reality.',
        "Hey, I'm Aswath. I enjoy turning ideas into practical digital solutions through software development, artificial intelligence, innovation, and creativity.\n\nFrom developing real-world college management applications to exploring AI-powered systems, participating in technical exhibitions, and creating mythological game concepts, I continuously explore new technologies and challenge myself to build something meaningful.",
        "I am PK Haris Aswath, a Third-Year Information Technology student at St. Xavier's Catholic College of Engineering, Nagercoil. My journey in technology spans full-stack web engineering, Java backend & authentication systems, AI integration, hardware-assisted innovation concepts, interactive computer-vision demos, and creative game direction.",
        JSON.stringify([
          'Full-stack development',
          'Artificial intelligence',
          'AI Agents',
          'Cybersecurity',
          'IoT',
          'Smart automation',
          'Game development',
          'Software engineering',
          'Creative technology',
        ]),
        'I believe in understanding the logic behind every line of code and asking "Why?" rather than simply copying implementations. Good software solves real problems reliably, securely, and thoughtfully.',
        'To build impactful full-stack and AI-powered systems, deepen my backend and security engineering foundation, contribute to real-world innovations, and bring ambitious interactive and creative technology concepts to life.',
        'AI Agents, System Architecture, Spring Security, Computer Vision, and Unreal Engine 5 workflows.',
        'Third-Year IT Student & Builder',
      ]
    );
    console.log('[DB] Seeded profile');
  }

  // 3. Website Settings
  const settingsCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM website_settings'
  );
  if (Number(settingsCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO website_settings (
        site_name, site_title, meta_description, default_theme,
        allow_theme_toggle, accent_color, hero_cta_primary, hero_cta_secondary,
        nav_items, footer_text, footer_tagline, show_resume_button, maintenance_mode
      ) VALUES (
        $1, $2, $3, 'dark', TRUE, 'electric-blue', $4, $5, $6::jsonb, $7, $8, TRUE, FALSE
      )`,
      [
        'ASWATH.DEV',
        'ASWATH.DEV | PK Haris Aswath — Developer, AI Enthusiast & Innovator',
        'Portfolio of PK Haris Aswath (Aswath) — Third-Year Information Technology student at St. Xavier\'s Catholic College of Engineering, Nagercoil. Full-Stack Developer, AI Enthusiast, Innovator, and Creative Thinker.',
        'Explore My Projects',
        'Know My Journey',
        JSON.stringify([
          { id: 'home', label: 'HOME', visible: true },
          { id: 'about', label: 'ABOUT', visible: true },
          { id: 'skills', label: 'SKILLS', visible: true },
          { id: 'projects', label: 'PROJECTS', visible: true },
          { id: 'experience', label: 'EXPERIENCE', visible: true },
          { id: 'achievements', label: 'ACHIEVEMENTS', visible: true },
          { id: 'events', label: 'HACKATHONS & EVENTS', visible: true },
          { id: 'leadership', label: 'LEADERSHIP', visible: true },
          { id: 'certifications', label: 'CERTIFICATIONS', visible: true },
          { id: 'contact', label: 'CONTACT', visible: true },
        ]),
        'PK Haris Aswath (ASWATH.DEV). All rights reserved.',
        'Building Ideas Into Intelligent Digital Experiences.',
      ]
    );
    console.log('[DB] Seeded website_settings');
  }

  // 4. Technical Skills (Honest proficiency levels)
  const skillsCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM skills'
  );
  if (Number(skillsCountRes.rows[0]?.count || 0) === 0) {
    const initialSkills: Array<[string, string, string, number]> = [
      // Programming
      ['Java', 'Programming', 'Intermediate', 1],
      ['Python', 'Programming', 'Intermediate', 2],
      ['JavaScript', 'Programming', 'Intermediate', 3],
      // Frontend
      ['HTML', 'Frontend', 'Advanced', 4],
      ['CSS', 'Frontend', 'Intermediate', 5],
      ['React', 'Frontend', 'Intermediate', 6],
      // Backend
      ['Node.js', 'Backend', 'Intermediate', 7],
      ['Express.js', 'Backend', 'Intermediate', 8],
      ['FastAPI', 'Backend', 'Currently Learning', 9],
      ['Java Spring', 'Backend', 'Intermediate', 10],
      // Security
      ['Spring Security', 'Security', 'Intermediate', 11],
      ['Authentication', 'Security', 'Intermediate', 12],
      ['Cybersecurity Fundamentals', 'Security', 'Beginner', 13],
      // Database
      ['MongoDB', 'Database', 'Intermediate', 14],
      ['MySQL', 'Database', 'Intermediate', 15],
      ['PostgreSQL', 'Database', 'Intermediate', 16],
      ['Supabase', 'Database', 'Currently Learning', 17],
      // Tools
      ['Git', 'Tools', 'Intermediate', 18],
      ['GitHub', 'Tools', 'Intermediate', 19],
      ['VS Code', 'Tools', 'Advanced', 20],
      ['Docker', 'Tools', 'Beginner', 21],
      ['Flutter', 'Tools', 'Beginner', 22],
      ['Canva', 'Tools', 'Intermediate', 23],
      // AI
      ['AI API Integration', 'AI', 'Intermediate', 24],
      ['AI Assistants', 'AI', 'Intermediate', 25],
      ['AI Agents', 'AI', 'Currently Learning', 26],
      // Creative Technologies
      ['Unreal Engine 5', 'Creative Technologies', 'Currently Learning', 27],
      ['Blender', 'Creative Technologies', 'Beginner', 28],
      ['Computer Vision', 'Creative Technologies', 'Intermediate', 29],
      ['Gesture Recognition', 'Creative Technologies', 'Intermediate', 30],
    ];

    for (const [name, category, proficiency, order] of initialSkills) {
      await db.query(
        `INSERT INTO skills (name, category, proficiency, display_order, publish_status)
         VALUES ($1, $2, $3, $4, 'published')`,
        [name, category, proficiency, order]
      );
    }
    console.log(`[DB] Seeded ${initialSkills.length} skills`);
  }

  // 5. Projects (All 7 projects)
  const projectCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM projects'
  );
  if (Number(projectCountRes.rows[0]?.count || 0) === 0) {
    const initialProjects = [
      {
        slug: 'ecoclub-management-system',
        title: 'ECOCLUB MANAGEMENT SYSTEM',
        tagline: 'Digital student, house, activity, and performance management platform for college EcoClub.',
        category: 'Full-Stack Web Application',
        organization: "EcoClub, St. Xavier's Catholic College of Engineering",
        role: 'Developer',
        status: 'Developed – Preparing for Official Launch',
        expected_launch: 'Sixth Semester',
        description:
          'Developed a digital management system for my college EcoClub to simplify student management, house administration, participation tracking, activities, and performance reporting.',
        problem_statement:
          'Managing EcoClub student records, four-house allocations, weekly participation marks, and performance reporting manually makes tracking and ranking time-consuming.',
        vision:
          'Provide a unified digital platform for EcoClub coordinators and students with transparent house rankings and structured activity management.',
        objectives: [
          'Centralize student records and four-house administration',
          'Track weekly participation marks and EcoClub activities',
          'Automate house rankings and performance reports',
          'Enable fast onboarding through Excel/CSV bulk upload',
        ],
        architecture:
          'MERN stack architecture with dedicated Admin and Student dashboards, role-based authentication, RESTful Express APIs, and MongoDB data persistence.',
        future_scope:
          'Official college launch targeted for the Sixth Semester with continuous operational refinements.',
        features: [
          'Admin dashboard',
          'Student dashboard',
          'Four-house management',
          'Student records',
          'House allocation',
          'Activity management',
          'Weekly participation marks',
          'House ranking',
          'Performance reports',
          'Excel/CSV bulk upload',
          'Student and admin authentication',
        ],
        tech_stack: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
        is_featured: true,
        display_order: 1,
      },
      {
        slug: 'agri-twin',
        title: 'AGRI TWIN',
        tagline: 'Exploring an agriculture digital twin concept for modern agricultural systems.',
        category: 'Final-Year Academic Project',
        organization: "St. Xavier's Catholic College of Engineering",
        role: 'Developer',
        status: 'In Progress',
        expected_launch: 'Academic Project Cycle',
        description:
          'AGRI TWIN is my ongoing final-year academic project exploring an agriculture digital twin concept and the application of digital technologies to agricultural systems.',
        problem_statement:
          'Agricultural systems involve interconnected environmental and operational factors where digital representation can help analyze and support structured decision-making.',
        vision:
          'Explore how digital twin concepts and digital technologies can be meaningfully applied to agricultural systems.',
        objectives: [
          'Define a practical digital twin model for agricultural systems',
          'Design a structured architecture connecting system inputs and visualization',
          'Validate core technical components iteratively during final-year development',
        ],
        architecture:
          'Under active academic design and development — architecture and system components are being refined as project milestones progress.',
        future_scope:
          'Continued prototyping, documentation, screenshots, and system validation throughout the academic project phase.',
        features: [
          'Agriculture digital twin exploration',
          'Digital system modeling',
          'Ongoing academic prototype',
        ],
        tech_stack: ['Digital Twin Concepts', 'Full-Stack Web', 'AI / Data Systems'],
        is_featured: true,
        display_order: 2,
      },
      {
        slug: 'personal-ai-assistant',
        title: 'PERSONAL AI ASSISTANT',
        tagline: 'Custom web-based AI assistant powered by external AI APIs.',
        category: 'Artificial Intelligence / Web Development',
        organization: 'Personal Project',
        role: 'Developer',
        status: 'Initial Chatbot Ready – Further Updates In Progress',
        expected_launch: 'Iterative Releases',
        description:
          'Designed and developed my own personal AI assistant website using external AI APIs, featuring an interactive chatbot interface and conversational workflows while keeping all API credentials strictly secured.',
        problem_statement:
          'Building a tailored personal AI assistant interface that can evolve alongside new workflows and capabilities without relying solely on generic tools.',
        vision:
          'Create an extensible personal AI companion web platform with clean UX and secure server-side API integration.',
        objectives: [
          'Build a responsive AI chatbot web interface',
          'Integrate external AI APIs securely without exposing API keys',
          'Iterate toward expanded personal assistant capabilities',
        ],
        architecture:
          'Frontend chat interface communicating with backend/API integration layer to keep external AI API keys private.',
        future_scope:
          'Further capabilities, memory/context enhancements, and assistant improvements are under active development.',
        features: [
          'AI chatbot interface',
          'API integration',
          'Interactive conversation functionality',
          'Secure handling of external API credentials',
        ],
        tech_stack: ['React', 'JavaScript', 'AI API Integration', 'Web Development'],
        is_featured: true,
        display_order: 3,
      },
      {
        slug: 'codename-harvest-zero',
        title: 'CODENAME HARVEST ZERO',
        tagline: 'Post-harvest loss prevention and agricultural distribution optimization concept.',
        category: 'Agriculture Technology / Innovation',
        organization: 'Innovation Concept',
        role: 'Innovator & System Designer',
        status: 'Innovation Concept',
        expected_launch: '',
        description:
          'An intelligent post-harvest loss prevention and distribution optimization concept designed to connect farmers, storage facilities, transport operators, and buyers.',
        problem_statement:
          'Significant agricultural produce is lost after harvest due to fragmented coordination between farmers, storage facilities, transport operators, and market buyers, as well as insufficient perishability-aware routing.',
        vision:
          'Minimize post-harvest food loss by intelligently connecting supply chain stakeholders and aligning storage and distribution with produce perishability.',
        objectives: [
          'Connect farmers, storage facilities, transport operators, and buyers',
          'Provide storage recommendations based on crop requirements',
          'Account for perishability in distribution optimization',
          'Reduce post-harvest food loss across the supply chain',
        ],
        architecture:
          'Stakeholder-connected coordination concept integrating perishability factors, storage matching, and distribution routing.',
        future_scope:
          'Further validation and prototype development around supply chain coordination and optimization logic.',
        features: [
          'Agricultural supply chain coordination',
          'Storage recommendations',
          'Perishability-aware planning',
          'Distribution optimization',
          'Food loss prevention focus',
        ],
        tech_stack: ['AgriTech', 'Supply Chain Optimization', 'AI Concepts'],
        is_featured: false,
        display_order: 4,
      },
      {
        slug: 'offline-disaster-mesh-network',
        title: 'OFFLINE DISASTER MESH NETWORK',
        tagline: 'Decentralized emergency communication via Wi-Fi mesh and drone-assisted aerial nodes.',
        category: 'SIH 2026 / Emerging Technology',
        organization: 'Smart India Hackathon 2026 (Shortlisted)',
        role: 'Innovator',
        status: 'Shortlisted – SIH 2026',
        expected_launch: '',
        description:
          'A Decentralized Offline Disaster Mesh Network with Drone-Assisted Aerial Nodes — an innovation concept exploring decentralized emergency communication through Wi-Fi mesh networking and drone-assisted aerial communication nodes.',
        problem_statement:
          'During natural disasters, conventional cellular and internet infrastructure often fails, leaving affected areas isolated and complicating emergency rescue coordination.',
        vision:
          'Enable resilient, decentralized offline communication in disaster-affected zones using low-cost mesh nodes and aerial relay support.',
        objectives: [
          'Establish offline peer-to-peer Wi-Fi mesh communication without cellular towers',
          'Extend coverage over obstructed terrain using drone-assisted aerial nodes',
          'Support emergency coordination during communication blackouts',
        ],
        architecture:
          'Decentralized ESP8266/ESP32 Wi-Fi mesh network topology augmented by drone-mounted aerial relay nodes for wide-area offline message hopping.',
        future_scope:
          'Hardware prototyping and range/reliability experimentation.',
        features: [
          'ESP8266 & ESP32 mesh networking concepts',
          'Decentralized offline communication',
          'Drone-assisted aerial relay nodes',
          'Emergency coordination support',
        ],
        tech_stack: ['ESP8266', 'ESP32', 'Wi-Fi Mesh', 'IoT', 'Emergency Tech'],
        is_featured: true,
        display_order: 5,
      },
      {
        slug: 'lord-murugan-vadham-of-tharkasur',
        title: 'LORD MURUGAN – VADHAM OF THARKASUR',
        tagline: 'Mythological action-narrative game concept inspired by ancient lore.',
        category: 'Game Development / Mythological Storytelling',
        organization: 'Creative Game Concept',
        role: 'Game Director & Story Writer',
        status: 'Concept & Narrative Development',
        expected_launch: '',
        description:
          'An ambitious mythological game concept inspired by the ancient story of Lord Murugan and the Vadham of Tharkasur, blending cultural research with cinematic game direction.',
        problem_statement:
          'Bringing rich ancient mythological narratives to interactive 3D experiences requires deep research, authentic lore building, and cohesive cinematic direction.',
        vision:
          'Craft an immersive, respectful, and visually compelling mythological game experience rooted in ancient storytelling.',
        objectives: [
          'Conduct thorough mythological research',
          'Write original narrative arcs, dialogues, and character profiles',
          'Design ancient-world lore and mission concepts',
          'Explore Unreal Engine 5 and Blender pipelines for 3D cinematic storytelling',
        ],
        architecture:
          'Creative direction pipeline combining narrative design documentation, 3D asset planning in Blender, and real-time cinematic exploration in Unreal Engine 5.',
        future_scope:
          'Progressive 3D asset experimentation, concept art expansion, and playable vertical-slice exploration.',
        features: [
          'Mythological research',
          'Story writing & narrative development',
          'Character development & ancient-world lore',
          'Mission concepts & creative direction',
          'Cinematic storytelling',
        ],
        tech_stack: ['Unreal Engine 5', 'Blender', '3D Assets', 'Game Direction'],
        is_featured: false,
        display_order: 6,
      },
      {
        slug: 'the-danzing-rose',
        title: 'THE DANZING ROSE',
        tagline: 'E-commerce storefront and admin management platform for a hair accessories brand.',
        category: 'E-Commerce / Web Development',
        organization: 'The Danzing Rose',
        role: 'Full-Stack Developer',
        status: 'Active Project',
        expected_launch: '',
        description:
          'An e-commerce website project for a hair accessories brand, featuring a curated customer storefront alongside streamlined admin product and bulk inventory management.',
        problem_statement:
          'Boutique accessory brands need an inviting online storefront paired with fast catalog management so large product inventories can be updated effortlessly.',
        vision:
          'Deliver a smooth customer shopping experience backed by practical admin tools including bulk Excel/CSV product uploads.',
        objectives: [
          'Design a clean, brand-aligned online storefront and product catalog',
          'Build admin management for product uploads and catalog updates',
          'Support bulk Excel/CSV uploads for efficient inventory scaling',
        ],
        architecture:
          'Full-stack e-commerce web architecture separating public storefront browsing from protected admin catalog and bulk import workflows.',
        future_scope:
          'Ongoing feature enhancements and storefront refinements manageable directly via CMS.',
        features: [
          'Online storefront',
          'Product catalog',
          'Admin management',
          'Product uploads',
          'Bulk Excel/CSV upload',
          'Customer experience',
        ],
        tech_stack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Excel/CSV Processing'],
        is_featured: false,
        display_order: 7,
      },
    ];

    for (const p of initialProjects) {
      await db.query(
        `INSERT INTO projects (
          slug, title, tagline, category, organization, role, status, expected_launch,
          description, problem_statement, vision, objectives, architecture, future_scope,
          features, tech_stack, is_featured, display_order, publish_status
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12::jsonb, $13, $14,
          $15::jsonb, $16::jsonb, $17, $18, 'published'
        )`,
        [
          p.slug,
          p.title,
          p.tagline,
          p.category,
          p.organization,
          p.role,
          p.status,
          p.expected_launch,
          p.description,
          p.problem_statement,
          p.vision,
          JSON.stringify(p.objectives),
          p.architecture,
          p.future_scope,
          JSON.stringify(p.features),
          JSON.stringify(p.tech_stack),
          p.is_featured,
          p.display_order,
        ]
      );
    }
    console.log(`[DB] Seeded ${initialProjects.length} projects`);
  }

  // 6. Achievements (Accurate, no exaggerated claims)
  const achCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM achievements'
  );
  if (Number(achCountRes.rows[0]?.count || 0) === 0) {
    const initialAchievements = [
      {
        title: 'District-Level Winner – Dream 2 Reality',
        subtitle: 'Kanyakumari District, Tamil Nadu, India',
        category: 'Competition Winner',
        organization: 'Dream 2 Reality',
        location: 'Kanyakumari District, Tamil Nadu, India',
        recognition: 'District-Level Winner',
        innovation: '',
        course_name: '',
        completion_date: '',
        certificate_code: '',
        description:
          'Recognized as District-Level Winner at Dream 2 Reality in Kanyakumari District, Tamil Nadu, India.',
        is_featured: true,
        display_order: 1,
      },
      {
        title: 'Shortlisted – Smart India Hackathon 2026',
        subtitle: 'A Decentralized Offline Disaster Mesh Network with Drone-Assisted Aerial Nodes',
        category: 'National Hackathon Shortlist',
        organization: 'Smart India Hackathon 2026',
        location: 'India',
        recognition: 'Shortlisted – SIH 2026',
        innovation:
          'A Decentralized Offline Disaster Mesh Network with Drone-Assisted Aerial Nodes',
        course_name: '',
        completion_date: '2026',
        certificate_code: '',
        description:
          'Shortlisted for Smart India Hackathon 2026 with the innovation concept: A Decentralized Offline Disaster Mesh Network with Drone-Assisted Aerial Nodes.',
        is_featured: true,
        display_order: 2,
      },
      {
        title: 'AI Agents for Beginners',
        subtitle: 'Certificate Code: 10722746',
        category: 'Certification & Course Achievement',
        organization: 'AI Agents Course',
        location: '',
        recognition: 'Completed',
        innovation: '',
        course_name: 'AI Agents for Beginners',
        completion_date: '11 September 2026',
        certificate_code: '10722746',
        description:
          'Completed the AI Agents for Beginners course on 11 September 2026 (Certificate Code: 10722746).',
        is_featured: false,
        display_order: 3,
      },
    ];

    for (const a of initialAchievements) {
      await db.query(
        `INSERT INTO achievements (
          title, subtitle, category, organization, location, recognition,
          innovation, course_name, completion_date, certificate_code,
          description, is_featured, display_order, publish_status
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10,
          $11, $12, $13, 'published'
        )`,
        [
          a.title,
          a.subtitle,
          a.category,
          a.organization,
          a.location,
          a.recognition,
          a.innovation,
          a.course_name,
          a.completion_date,
          a.certificate_code,
          a.description,
          a.is_featured,
          a.display_order,
        ]
      );
    }
    console.log('[DB] Seeded achievements');
  }

  // 7. Certifications
  const certCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM certifications'
  );
  if (Number(certCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO certifications (
        title, issuing_organization, issue_date, credential_id,
        verification_url, category, file_url, file_type, description,
        display_order, publish_status
      ) VALUES ($1, $2, $3, $4, '', $5, '', 'image', $6, 1, 'published')`,
      [
        'AI Agents for Beginners',
        'Course Certification',
        '11 September 2026',
        '10722746',
        'Artificial Intelligence',
        'Completed AI Agents for Beginners covering foundational concepts in AI agents and autonomous workflows. Certificate file can be uploaded via Admin Dashboard.',
      ]
    );
    console.log('[DB] Seeded certifications');
  }

  // 8. Hackathons & Technical Events
  const eventCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM events'
  );
  if (Number(eventCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO events (
        title, event_type, role, year, event_date, location, project_name,
        description, highlights, showcase_items, participation_details,
        is_featured, display_order, publish_status
      ) VALUES
      (
        $1, 'hackathon', 'Participant', '', '', '', '',
        $2, $3::jsonb, '[]'::jsonb, $4,
        FALSE, 1, 'published'
      ),
      (
        $5, 'expo', $6, '2026', '2026', $7, $8,
        $9, $10::jsonb, $11::jsonb, $12,
        TRUE, 2, 'published'
      )`,
      [
        'YUKTHI 2.0',
        'Participated in YUKTHI 2.0.',
        JSON.stringify([
          'Participated in technical innovation showcase YUKTHI 2.0',
          'Event photographs, project details, and certificate manageable via Admin',
        ]),
        'Participated in YUKTHI 2.0. Additional event year, project name, photographs, and certificate can be uploaded through the Admin Dashboard.',
        'PROJECT EXPO 2K26 & INTELLITECH 2026',
        'Interactive Game Developer & Department Exhibitor',
        "St. Xavier's Catholic College of Engineering",
        'IntelliTech 2026 FunZone – Science & Tech Expo',
        'Participated as an interactive game developer and department exhibitor at IntelliTech 2026 FunZone – Science & Tech Expo, showcasing gesture-controlled gaming, computer vision, and interactive technology experiences.',
        JSON.stringify([
          'Interactive Game Developer & Department Exhibitor',
          'Showcased 4 live interactive gesture & computer-vision experiences',
          'Combined custom hardware setups with real-time computer vision',
        ]),
        JSON.stringify([
          'Gesture-controlled Fruit Ninja',
          'Gesture-controlled Hill Climb car game',
          'Computer-vision Invisible Cloak',
          'Cardboard steering-wheel racing setup',
        ]),
        'Interactive FunZone exhibition featuring live gesture recognition and computer-vision installations.',
      ]
    );
    console.log('[DB] Seeded events');
  }

  // 9. Internship (One professional internship entry)
  const internCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM internships'
  );
  if (Number(internCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO internships (
        organization, position, technical_role, title, year, duration,
        training_structure, description, technical_experience,
        cybersecurity_exposure, mentor_name, mentor_note, takeaways,
        display_order, publish_status
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9::jsonb,
        $10::jsonb, $11, $12, $13,
        1, 'published'
      )`,
      [
        'Ethical Intelligent Technologies LLP (EIT LLP)',
        'Full Stack Development Intern',
        'Java Backend & Authentication Developer',
        'Java, Spring & Spring Security',
        '2026',
        '30 Days',
        '15 Days Onsite + 15 Days Online',
        'Completed a 30-day internship at Ethical Intelligent Technologies LLP, gaining practical experience in Java backend development, Java Spring, Spring Security, backend authentication, and end-to-end client-to-database web engineering.',
        JSON.stringify([
          'Java',
          'Java Spring',
          'Spring Security',
          'Backend authentication',
          'Client-to-server workflows',
          'Request/response lifecycles',
          'Database integration',
          'Secure application design',
        ]),
        JSON.stringify([
          'Malware concepts',
          'Man-in-the-middle (MITM) attacks',
          'Proxy servers',
          'Web security fundamentals',
        ]),
        'CEO Mr. Rafiq Ahamed',
        'Mentored by CEO Mr. Rafiq Ahamed.',
        'The internship emphasized understanding the logic behind every line of code and asking "Why?" rather than simply copying code.',
      ]
    );
    console.log('[DB] Seeded internship');
  }

  // 10. Leadership Roles
  const leadCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM leadership_roles'
  );
  if (Number(leadCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO leadership_roles (
        position, academic_level, department, institution,
        start_date, end_date, description, responsibilities,
        display_order, publish_status
      ) VALUES (
        $1, $2, $3, $4,
        'Third Year', 'Present', $5, $6::jsonb,
        1, 'published'
      )`,
      [
        'Class Representative',
        'Third Year',
        'Information Technology',
        "St. Xavier's Catholic College of Engineering, Nagercoil",
        'Serving as the third-year Class Representative, coordinating class communication, sharing academic information, communicating between students and faculty, and supporting class activities.',
        JSON.stringify([
          'Coordinating class-wide academic communication',
          'Sharing timely academic schedules, updates, and circulars',
          'Serving as a bridge between students and department faculty',
          'Supporting departmental and class-level technical and co-curricular activities',
        ]),
      ]
    );
    console.log('[DB] Seeded leadership_roles');
  }

  // 11. Education (No invented GPA or academic rankings)
  const eduCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM education'
  );
  if (Number(eduCountRes.rows[0]?.count || 0) === 0) {
    await db.query(
      `INSERT INTO education (
        institution, department, degree, current_level,
        start_year, end_year, description, courses, milestones,
        display_order, publish_status
      ) VALUES (
        $1, $2, $3, $4,
        '', '', $5, $6::jsonb, $7::jsonb,
        1, 'published'
      )`,
      [
        "St. Xavier's Catholic College of Engineering, Nagercoil",
        'Information Technology',
        'B.Tech / Undergraduate Engineering — Information Technology',
        'Third Year',
        "Pursuing undergraduate studies in Information Technology at St. Xavier's Catholic College of Engineering, Nagercoil, actively building full-stack projects, participating in technical expos and hackathons, and serving as Third-Year Class Representative.",
        JSON.stringify([
          'Data Structures & Algorithms',
          'Object-Oriented Programming (Java)',
          'Database Management Systems',
          'Web Technologies & Full-Stack Engineering',
          'Computer Networks & Security Fundamentals',
          'Artificial Intelligence & Machine Learning Foundations',
        ]),
        JSON.stringify([
          'Third-Year Class Representative — Department of Information Technology',
          'Developed EcoClub Management System for college EcoClub',
          'Department Exhibitor at Project Expo 2K26 & IntelliTech 2026',
          'Shortlisted for Smart India Hackathon 2026',
        ]),
      ]
    );
    console.log('[DB] Seeded education');
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  seedDatabase()
    .then(async () => {
      console.log('[DB] Seed complete');
      await db.close();
    })
    .catch(async (err) => {
      console.error('[DB] Seed failed:', err);
      await db.close();
      process.exit(1);
    });
}
