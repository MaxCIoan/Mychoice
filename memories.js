// The recap and the project panels share their headline figures.
const highlights = {
  requests: "2,152", unityGames: "1", trainingMonths: "6", featuredAreas: "7", certified: "2026"
};

// One slide per navigation button. Each trio is in left, center, right order.
const slides = [
  {
    name: "  I made a Browser Game", achievement: true, label: "FlyGuessr", hint: "Built with AI",
    cards: [
      {
        name: "Humble begining",
        panel: {
          title: "Flight map", icon: "flight",
          rows: [
            ["Time spent", "2 weeks"], [" Iterations ", " 100+ "],
            [" Created ", "Jun 9 at 10:07 PM "], [" Last Update ", " Dec 16 at 4: 56 PM "], ["  I chose this instance of my project because it is a reminder of where the project began before taking a different path. "]
          ],
          note: ""
        },
        caption: "I built FlyGuessr with AI. This screenshot captures a moment of the first itteration of the game. ",
        media: "image", src: "assets/Screenshot 2026-12-16 171823 - Copy (2).png",
        width: 2559, height: 1086, alt: "FlyGuessr project screenshot"
      },
      {
        name: " See more ",
        panel: {
          title: "Flag Hunter", icon: "flag",
          rows: [
            ["Time spent", "2 Months"], ["Iterrations ", "250 +"],

          ],
          note: "Pick the country that matches the flag. A faster correct answer earns more points."
        },
        caption: " Not just a Map game but also added and expanded adding a flag game and more",
        media: "video", mp3Audio: "assets/fluguessr-mp3.mp4",
        sources: ["assets/fluguessr.mp4", "assets/fluguessr.webm", "fluguessr.mp4"]
      },
      {
        name: " See more ",
        panel: {
          title: "Today", icon: "flight",
          rows: [
            ["Time spent", "6 months"], [" Iterrations ", " 0ver 1000"],
            ["Reward", " Multi disciplinary"]
          ],
          note: "Follow the route across the map and watch the countdown as the plane enters the target."
        },
        caption: " My idea Flourished and became this ",
        media: "video", silent: true,
        sources: ["assets/project-18.mp4", "assets/project-18.webm", "assets/Video Project 18.mp4"]
      }
    ]
  },
  {
    name: "Echo", label: "Unity", hint: "Game development",
    panel: {
      title: "My Unity Journey",
      icon: "unity",
      rows: [
        ["Scenes developed ", " 2 ----> 6"],
        ["Creative tools ", " 4+ "],
        ["Game development ", " Solo"],
        ["Milestone", "Building an interactive world"]
      ],
      note: "From a simple prototype to an interconnected game world."
    },
    cards: [
      {
        name:  " See more",
        panel: {
          title: "Unity", icon: "unity",
          rows: [
            ["Learning goal", "C++"], ["Resources", "Ready-made assets"],
            ["Perspective", "First person"], ["Milestone", "Playable build"]
          ],
          note: "I could walk through the scene, aim and see my health drop when an enemy reached me."
        },
        story: "I chose Unity because ready-made assets and animations allowed me to focus on learning, experimenting and developing gameplay mechanics. Although I eventually discontinued the project, I chose to preserve it as a memory of 2026 because I was impressed by how much I had expanded my abilities.",
        outline: "M8 106L90 67L172 106L90 147ZM28 96L110 137M49 86L131 127M70 77L151 116M28 116L110 77M49 127L131 86M70 137L151 96",
        detail: "M90 14L131 35V80L90 101L49 80V35ZM49 35L90 56L131 35M90 56V101M25 51V67M17 59H33M150 14V36M139 25H161"
      },
      {
        name: "See more",
        panel: {
          title: "Early Stage", icon: "play",
          rows: [
            ["Time invested", "165 hours"], ["Idea", " A horror shooter game"],

          ],
          note: "Watch the enemy close in. Open the still for a closer look just before the encounter ends."
        },
        media: "video", mp3Audio: "assets/project-15-mp3.mp4",
        sources: ["assets/project-15.mp4", "assets/project-15.webm", "assets/Video Project 15.mp4"],
        still: {
          src: "assets/project-15-still.jpg", width: 1280, height: 720,
          alt: "An enemy up close on the checkered floor in my Unity game, from Project 15"
        }
      },
      {
        name: "See more",
        panel: {
          title: "", icon: "play",
          rows: [
            ["", "Flashlight"], ["On screen", "Ammo counter"],
            ["Duration", "17.40 s"], ["Recording", "1080p · 30 fps"]
          ],
          note: "Follow the beam across the room. Watch the ammo counter change with each shot."
        },
        caption: " Milstone was achieved, ammo reload, and sound plus animation",
        media: "video", mp3Audio: "assets/project-16-mp3.mp4",
        sources: ["assets/project-16.mp4", "assets/project-16.webm", "assets/Video Project 16.mp4"]
      }
    ]
  },
  {
    name: "Orbit", label: "BeCode", hint: "Cybersecurity",
    panel: {
      title: "BeCode", icon: "graduation",
      rows: [
        ["01", "The bootcamp"], ["02", "Lab work"], ["03", "Certification"]
      ],
      note: "My cybersecurity journey from the first lab to certification."
    },
    cards: [
      {
        name: "The bootcamp",
        panel: {
          title: "Bootcamp", icon: "graduation",
          rows: [
            ["Start", "February 2026"], ["End", "August 2026"],
            ["Duration", highlights.trainingMonths + " months"], ["Format", "Hybrid"]
          ],
          note: "In the labs, I followed traffic through networks and checked who could access each resource."
        },
        caption: "At BeCode, I studied the fundamentals of information technology and cybersecurity through a mix of online and in-person work.",
        alt: "BeCode hybrid IT and cybersecurity bootcamp, February–August 2026",
        outline: "M13 57L90 19L167 57L90 94ZM43 73V108Q90 148 137 108V73M43 99Q90 137 137 99",
        detail: "M90 57L154 68V112M150 132L154 111L158 132ZM85 57A5 5 0 1 0 95 57A5 5 0 1 0 85 57M90 30L132 51M90 30L48 51"
      },
      {
        name: "Lab work",
        panel: {
          title: "Lab work", icon: "investigate",
          intro: "Your technical projects became increasingly sophisticated throughout the year.",
          rows: [
            ["Python Port Scanner", "Concurrent TCP and UDP network scanning."],
            ["Packet Tracer", "Enterprise routing, redundancy, VLANs and firewalls."],
            ["Active Directory Lab", "Authentication, permissions and attack detection."],
            ["HIDS Project", "Host intrusion detection and security monitoring."],
            ["NIST · CIS · CIA", "Security frameworks and information protection."],
            ["Incident Investigations", "Kerberoasting, DCSync and broken access control."]
          ]
        },
        caption: "These are the multidisciplinary competences I acquired.",
        duration: 24000,
        alt: "Cybersecurity labs and investigations from the BeCode program",
        outline: "M88 108H23Q15 108 15 100V32Q15 24 23 24H143Q151 24 151 32V65M15 88H81M72 109L66 130H98M46 131H104M79 98H84M78 42H126M78 55H104M78 68H88",
        detail: "M29 56L40 67L62 43M88 92A29 29 0 1 1 146 92A29 29 0 1 1 88 92M138 113L164 139L157 146L131 120M100 92H108L113 81L120 103L126 92H134"
      },
      {
        name: "Certification",
        award: "BeCode Cybersecurity",
        panel: {
          title: "Certified", icon: "award",
          rows: [
            ["Awarded by", "BeCode"], ["Field", "Cybersecurity"], ["Year", highlights.certified]
          ],
          note: "My final milestone after six months of training and practical lab work."
        },
        caption: "I earned my BeCode Cybersecurity certification in 2026.",
        alt: "BeCode Cybersecurity certification, 2026",
        outline: "M98 122H17V23H163V94H157M93 112H27V33H153V85M47 48H133M41 64H139M41 76H97M40 100Q57 81 53 99Q74 91 79 99",
        detail: "M99 100A24 24 0 1 1 147 100A24 24 0 1 1 99 100M111 100L120 109L136 91M106 118L99 146L112 139L120 149L124 124M140 118L147 146L134 139L126 149L123 126"
      }
    ]
  }
];

// Keep each drawing as a fallback until the corresponding photo is available.
if (typeof orbitImages !== 'undefined') {
  const orbit = slides.find(slide => slide.name === 'Orbit');
  orbit.cards.forEach((card, index) => {
    if (orbitImages[index]) {
      card.media = "image";
      card.src = orbitImages[index];
    }
  });
}
