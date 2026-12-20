export const portfolioConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  profile: {
    name: 'Abhishek Gupta',
    title: 'Full-Stack Developer | Java Developer',
    tagline: 'Building digital experiences with engineering precision.',
    location: 'Bhopal, Madhya Pradesh, India',
    origin: 'Umaria, Madhya Pradesh, India',
    imagePath: import.meta.env.VITE_PROFILE_IMAGE_PATH || '/profile.jpg',
    resumePdfPath: import.meta.env.VITE_RESUME_PDF_PATH || '/resume.pdf',
    intro:
      'MCA student at Technocrats Institute of Technology (TIT), Bhopal, and Frontend Developer Intern at ACT T Connect Pvt. Ltd. Interested in building modern, responsive applications and growing as a full-stack and Java developer.',
    email: 'guptaabhishek7011@gmail.com',
    phone: '+91 8103686867'
  },
  socials: {
    github: 'https://github.com/abhishekgupta8103',
    linkedin: import.meta.env.VITE_LINKEDIN_URL || '',
    instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
    whatsappMessage:
      'Hello Abhishek, I reviewed your software engineering portfolio and would like to connect regarding an opportunity.'
  },
  skills: {
    Backend: ['Java 17', 'Spring Boot 3', 'Spring Security', 'JWT', 'REST APIs', 'Node.js', 'Express', 'PHP', 'Laravel'],
    Frontend: ['React.js', 'JavaScript (ES6+)', 'Three.js', 'Tailwind CSS', 'Bootstrap 5', 'HTML5', 'CSS3'],
    Databases: ['MySQL', 'MongoDB'],
    LanguagesAndTools: ['C', 'Git', 'GitHub', 'Postman'],
    SpokenLanguages: ['English', 'Hindi'],
    SoftSkills: ['Problem Solving', 'Communication', 'Leadership', 'Time Management', 'Teamwork', 'Adaptability']
  },
  education: [
    {
      degree: 'Master of Computer Applications (MCA)',
      institution: 'Technocrats Institute of Technology (TIT), Bhopal',
      period: '2026 – 2027 (Pursuing)',
      status: 'Current'
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'LNCT University, Bhopal',
      period: '2022 – 2025',
      status: 'Completed'
    },
    {
      degree: 'Class 12',
      institution: 'Govt. H.S. School, Saraswahi, Umaria',
      period: '2022',
      status: 'Completed'
    },
    {
      degree: 'Class 10',
      institution: 'Saraswati H.S. School, Saraswahi, Umaria',
      period: '2020',
      status: 'Completed'
    }
  ],
  experience: [
    {
      role: 'Frontend Developer Intern',
      company: 'ACT T Connect Pvt. Ltd.',
      period: 'May 2026 – Present',
      highlights: [
        'Assisting with responsive web page development and maintenance using HTML, CSS, JavaScript, and Tailwind CSS.',
        'Collaborating on user-facing features, team projects, and page performance improvements.',
        'Using Node.js, MongoDB, Tailwind CSS, Git, and GitHub in development workflows.'
      ]
    }
  ]
};
