// Each slide owns its three memories in their original front, left, right order.
// An illustration has a fixed outline and a highlighted detail drawn on reveal.
const worlds = [
  [
    {
      title: ["The","beginning."], label: "THE ARRIVAL", hint: "WATCH IT UNFOLD",
      subtitle: "A little world, waiting to unfold.",
      cards: [
        {
          name: "First round",
          caption: "A familiar flag fills the screen. Before the clock runs out, watch the first guess turn a blank map into a place with a name.",
          media: "video"
        },
        {
          name: "True north",
          caption: "The compass needle trembles before it finally settles. A little movement is enough to turn a handful of scattered clues into a direction worth following.",
          outline: "M90 13A67 67 0 1 1 89.9 13M90 23A57 57 0 1 0 90.1 23M90 3V31M90 129V157M13 80H41M139 80H167",
          detail: "M123 35L101 90L57 125L79 70ZM79 70L101 90M123 35L90 80L57 125"
        },
        {
          name: "Southern skies",
          caption: "Four bright stars hang above the distant ridge. Trace the longest arm of the cross and keep going until it points toward the southern horizon.",
          outline: "M8 135L45 104L60 118L88 91L139 130L155 117L172 136M34 136L84 111L99 118M65 35L106 89M57 69L120 41",
          detail: "M65 28V42M58 35H72M106 82V96M99 89H113M57 63V75M51 69H63M120 32V50M111 41H129M138 17V25M134 21H142"
        }
      ]
    },
    {
      title: ["A world","to discover."], label: "FLUGUESSR", hint: "OPEN THE MEMORY",
      subtitle: "Fluguessr turned a love of exploration into an interactive guessing game.",
      cards: [
        {
          name: "Run saved",
          caption: "The result screen was a milestone for Fluguessr. A player could finish a round, save the run, and look back at the places they found.",
          media: "image"
        },
        {
          name: "The flag",
          caption: "Look at the shape where the coloured stripes meet. Sometimes one small patch of colour gives away a country before you can remember its name.",
          outline: "M40 143V20M25 143H56M33 15A7 7 0 1 0 47 15A7 7 0 1 0 33 15M41 34C80 10 104 58 148 28V97C103 128 81 79 41 104Z",
          detail: "M42 46L86 67C104 69 124 83 148 60M42 91L86 67M42 58L64 68L42 80"
        },
        {
          name: "Against time",
          caption: "A last second feels surprisingly long when two answers look right. Pick one, let the clock stop, and see which detail you missed this time.",
          outline: "M49 18H131M49 142H131M58 18C58 64 87 70 87 80S58 97 58 142M122 18C122 64 93 70 93 80S122 97 122 142",
          detail: "M65 43Q90 50 115 43L90 75ZM90 84V106M65 134L90 113L115 134Z"
        }
      ]
    },
    {
      title: ["Into the","unknown."], label: "THE CROSSING", hint: "FOLLOW THE MOTION",
      subtitle: "There is more beyond the horizon.",
      cards: [
        {
          name: "The fork",
          caption: "At the fork, one path disappears behind the trees. The other climbs into clear air. Both start with the same small step across the stream.",
          outline: "M8 93L52 45L95 93M70 66L107 27L174 96M90 48L103 53L111 45L131 59M18 127Q71 109 155 127M37 139H148",
          detail: "M79 152Q99 119 89 108L56 80M92 152Q116 119 98 105L133 77M68 81L93 96L119 76"
        },
        {
          name: "Low tide",
          caption: "A strip of sand appears between two rocky islands. For the next hour you can walk where the boats were tied up earlier this morning.",
          outline: "M10 93L45 56L66 82M118 83L146 44L171 93M12 101Q42 91 74 101T166 101M23 118Q56 108 87 118T157 118M45 134H135",
          detail: "M72 55A18 18 0 1 0 108 55A18 18 0 1 0 72 55M90 21V29M58 30L65 37M122 30L115 37M55 55H63M117 55H125"
        },
        {
          name: "The crossing",
          caption: "The lights on the far bank slowly separate into windows. Halfway across the bridge, you can finally tell which one belongs to the train station.",
          outline: "M12 88H168M19 97H161M48 51V122M132 51V122M12 80L48 51Q90 97 132 51L168 80M30 66V88M66 66V88M90 74V88M114 66V88M150 66V88M32 135H148",
          detail: "M37 43L48 23L59 43ZM121 43L132 23L143 43ZM68 109H111M78 120H101"
        }
      ]
    }
  ],
  [
    {
      title: ["Follow","the feeling."], label: "THE ECHO", hint: "TOUCH TO TRANSFORM",
      subtitle: "A different rhythm, a different world.",
      cards: [
        {
          name: "First note",
          caption: "A single piano key sends a note across the empty room. Hold it down long enough and you can hear the walls add their voices.",
          outline: "M12 62H168M12 76H168M12 90H168M12 104H168M12 118H168",
          detail: "M64 101V35L124 21V87M64 49L124 35M64 101A13 9 -20 1 1 63 100M124 87A13 9 -20 1 1 123 86"
        },
        {
          name: "After sound",
          caption: "At the mouth of the tunnel, clap once and listen. Count the quiet beats before that little burst of sound comes running back to you.",
          outline: "M28 140V76A62 62 0 0 1 152 76V140M42 140V76A48 48 0 0 1 138 76V140M62 140V76A28 28 0 0 1 118 76V140M17 141H164",
          detail: "M76 90L82 81L88 103L95 70L100 95L105 90"
        },
        {
          name: "Resonance",
          caption: "Two guitar strings share a wooden box. Pluck one gently and watch the other quiver, answering a question that nobody had to ask out loud.",
          outline: "M35 21V77A55 55 0 0 0 145 77V21M47 21V77A43 43 0 0 0 133 77V21M35 21H47M133 21H145M90 132V149",
          detail: "M63 40Q44 66 63 94M117 40Q136 66 117 94M79 34Q60 66 79 98M101 34Q120 66 101 98"
        }
      ]
    },
    {
      title: ["A fleeting","moment."], label: "THE MEMORY", hint: "MOVE WITH IT",
      subtitle: "Some things stay with us.",
      cards: [
        {
          name: "The shutter",
          caption: "The camera caught a cyclist halfway through the frame. Years later, that streak of bright red is the first thing you notice about the photograph.",
          outline: "M21 53H54L65 34H115L126 53H159V133H21ZM35 43H48M131 66H147M54 91A36 36 0 1 1 126 91A36 36 0 1 1 54 91",
          detail: "M67 91A23 23 0 1 1 113 91A23 23 0 1 1 67 91M77 88Q80 78 90 78M143 15V37M132 26H154"
        },
        {
          name: "Postmarked",
          caption: "A postcard falls from a borrowed book. On the back, a faded stamp and five quick lines bring an entire summer afternoon back into focus.",
          outline: "M16 33H164V128H16ZM90 48V113M112 44H149V73H112ZM31 63H72M31 78H62M31 93H70M103 96H150M103 108H142",
          detail: "M103 67A19 19 0 1 1 141 67A19 19 0 1 1 103 67M100 58Q124 68 156 57M100 65Q124 75 156 64"
        },
        {
          name: "Falling light",
          caption: "For a few seconds the sun lands exactly between two buildings. Then the street goes blue, and the windows keep the last of the gold.",
          outline: "M12 129H168M20 129V44H63V129M116 129V27H160V129M31 59H51M31 75H51M31 91H51M128 46H149M128 62H149M128 78H149",
          detail: "M70 94A20 20 0 1 1 110 94A20 20 0 1 1 70 94M90 54V65M67 65L74 72M113 65L106 72M76 120H104"
        }
      ]
    },
    {
      title: ["Everything","returns."], label: "THE REFLECTION", hint: "LET IT UNFOLD",
      subtitle: "And every ending becomes an echo.",
      cards: [
        {
          name: "Still water",
          caption: "A single drop lands near the middle of the pond. Watch the rings grow wider until their edges touch the reeds on the opposite bank.",
          outline: "M15 110A75 21 0 1 0 165 110A75 21 0 1 0 15 110M36 110A54 13 0 1 0 144 110A54 13 0 1 0 36 110M67 110H113",
          detail: "M90 17C83 36 69 49 69 63A21 21 0 0 0 111 63C111 49 97 36 90 17ZM78 61Q78 73 90 74"
        },
        {
          name: "Return ticket",
          caption: "The conductor punches a tiny hole in the paper. On the journey home, the very same green fields pass your window in the opposite order.",
          outline: "M17 39H163V69A11 11 0 0 0 163 91V121H17V91A11 11 0 0 0 17 69ZM125 40V55M125 65V75M125 85V95M125 105V121",
          detail: "M40 69H100L88 56M100 92H40L52 105M141 66V94"
        },
        {
          name: "Full circle",
          caption: "A bicycle wheel leaves a thin track in the snow. Follow it past the silent houses and you arrive at your own front gate again.",
          outline: "M90 20A60 60 0 1 1 89.9 20M90 29A51 51 0 1 1 89.9 29M90 71A9 9 0 1 1 89.9 71",
          detail: "M90 29V71M90 89V131M39 80H81M99 80H141M54 44L84 74M96 86L126 116M126 44L96 74M84 86L54 116"
        }
      ]
    }
  ],
  [
    {
      title: ["A new","perspective."], label: "THE ORBIT", hint: "WATCH IT ROTATE",
      subtitle: "A different view is always in motion.",
      cards: [
        {
          name: "The telescope",
          caption: "Through a narrow brass tube, a bright dot becomes a planet. Look a little longer and four tiny moons appear beside it in a row.",
          outline: "M29 79L129 29L145 61L45 111ZM29 89L15 96L23 111L37 104M80 95L53 145M87 92L116 145M84 94V146M115 36L131 68",
          detail: "M134 20L156 64M142 16L164 60M58 16V40M46 28H70"
        },
        {
          name: "The rings",
          caption: "From here the rings look solid. Imagine drifting closer until the smooth bands break apart into countless pieces of ice, each following its own orbit.",
          outline: "M47 80A43 43 0 1 1 133 80A43 43 0 1 1 47 80M56 59Q68 86 109 40M77 119Q127 106 129 65",
          detail: "M48 81C-46 171 218 51 130 62M49 73C-58 182 229 47 129 54"
        },
        {
          name: "A blue dot",
          caption: "Somewhere on that little sphere a kettle whistles. From this distance every crowded street and every quiet kitchen fit behind the tip of your thumb.",
          outline: "M35 80A55 55 0 1 1 145 80A55 55 0 1 1 35 80M90 25C42 58 42 102 90 135C138 102 138 58 90 25M35 80H145M45 48Q90 66 135 48M45 112Q90 94 135 112",
          detail: "M90 25V135M146 17V43M133 30H159M21 112V128M13 120H29"
        }
      ]
    },
    {
      title: ["Between","worlds."], label: "THE DRIFT", hint: "TOUCH THE OBJECT",
      subtitle: "A small movement can change everything.",
      cards: [
        {
          name: "Paper flight",
          caption: "Fold the corners neatly and give the paper a gentle push. A current from the open window carries it farther than you meant it to.",
          outline: "M12 80L162 20L117 137L79 95ZM79 95L162 20L69 114L62 89M69 114L87 101",
          detail: "M19 97L42 87M22 116L52 100M39 130L57 118"
        },
        {
          name: "The balloon",
          caption: "The basket lifts clear of the field. Below, a line of hedges turns into stitching and the whole valley starts to look like a quilt.",
          outline: "M73 105C61 91 39 73 43 49C51 0 129 0 137 49C141 73 119 91 107 105ZM74 105L80 123H100L106 105M78 123H102L100 142H80Z",
          detail: "M90 13C59 29 66 73 85 105M90 13C121 29 114 73 95 105M90 13V105M45 64Q90 85 135 64"
        },
        {
          name: "Adrift",
          caption: "The sail goes slack. For a moment the only thing moving is a silver line of bubbles slipping past the wooden side of the boat.",
          outline: "M26 106H154L132 129H49ZM89 15V106M80 30L80 93H35ZM97 40L142 93H97Z",
          detail: "M12 136Q31 127 50 136T88 136T126 136T164 136M89 16L118 23L89 31"
        }
      ]
    },
    {
      title: ["Where to","next?"], label: "THE POSSIBILITY", hint: "KEEP EXPLORING",
      subtitle: "The journey is yours to shape.",
      cards: [
        {
          name: "The door",
          caption: "A line of light spills across the bare floorboards. Beyond the door you can hear somebody tuning a guitar and the scrape of a chair.",
          outline: "M36 140V21H136V140M18 140H162M54 140V37H119V140M111 126L141 151",
          detail: "M54 37L97 53V151L54 140ZM83 94A3 3 0 1 0 89 94A3 3 0 1 0 83 94M126 140L159 151"
        },
        {
          name: "Second draft",
          caption: "Open a clean page and draw the first line again. This time the hand remembers the curve, even if the new pencil takes another route.",
          outline: "M24 24H85L107 46V66M107 110V139H24ZM85 24V46H107M37 67H78M37 81H66M37 95H56",
          detail: "M72 119L81 93L144 30L161 47L98 110ZM81 93L98 110M131 43L148 60M72 119Q46 109 37 121"
        },
        {
          name: "The last light",
          caption: "One last light crosses the sky. Before it fades, make a wish for the next place you want to go, then tell someone about it.",
          outline: "M12 128Q90 92 168 128M32 137Q90 115 148 137M57 147H123M22 35V55M12 45H32M149 75V93M140 84H158",
          detail: "M120 16L127 39L150 46L127 53L120 76L113 53L90 46L113 39ZM94 60L34 106M103 69L64 98M84 54L50 77"
        }
      ]
    }
  ]
];
