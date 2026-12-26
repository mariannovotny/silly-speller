// Silly Speller — Configurable Level Style Packs
// Each style changes: board geometry (grid vs hex), cell shape, palette, mascot SVG,
// sound flavour, confetti particles, and hilarious quips!

window.SILLY_STYLES = [
  {
    id: "fridge",
    levelNum: 1,
    name: "Fridge Magnets",
    subtitle: "Level 1 • Kitchen Chaos",
    badge: "🧲",
    boardType: "grid",
    cellShape: "magnet",
    soundTheme: "boing",
    stickerId: "pigeon-boss",
    confetti: ["🧲", "🧀", "🍞", "🐦", "⭐", "🍪"],
    wrongIcon: "🐔",
    mascotName: "Sir Reginald",
    mascotRole: "Cool Fridge Pigeon",
    mascotSvg: `
      <svg viewBox="0 0 110 110" class="mascot-svg" aria-hidden="true">
        <ellipse cx="55" cy="72" rx="31" ry="27" fill="#7c93b0" stroke="#243042" stroke-width="4"/>
        <ellipse cx="55" cy="79" rx="20" ry="16" fill="#c7d8ec"/>
        <circle cx="55" cy="40" r="21" fill="#89a1bf" stroke="#243042" stroke-width="4"/>
        <!-- Wing -->
        <path d="M24 68 Q12 80 28 89 Q37 82 35 67 Z" fill="#5e7696" stroke="#243042" stroke-width="3.5"/>
        <path d="M86 68 Q98 80 82 89 Q73 82 75 67 Z" fill="#5e7696" stroke="#243042" stroke-width="3.5"/>
        <!-- Cool Sunglasses -->
        <rect x="34" y="31" width="18" height="12" rx="4" fill="#181b26" stroke="#ffbe0b" stroke-width="2.5"/>
        <rect x="58" y="31" width="18" height="12" rx="4" fill="#181b26" stroke="#ffbe0b" stroke-width="2.5"/>
        <line x1="52" y1="36" x2="58" y2="36" stroke="#ffbe0b" stroke-width="3"/>
        <line x1="38" y1="35" x2="44" y2="35" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
        <line x1="62" y1="35" x2="68" y2="35" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
        <!-- Beak -->
        <polygon points="55,44 48,53 62,53" fill="#ff9f1c" stroke="#243042" stroke-width="3" stroke-linejoin="round"/>
        <!-- Tiny tuft -->
        <path d="M51 19 Q55 8 61 18" fill="none" stroke="#243042" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Feet -->
        <path d="M44 97 L40 105 M44 97 L48 105 M66 97 L62 105 M66 97 L70 105" stroke="#ff6b6b" stroke-width="4" stroke-linecap="round"/>
      </svg>
    `,
    quips: {
      welcome: [
        "Right then, human! Let's slap some magnets on this fridge!",
        "I brought my coolest sunglasses for this spelling mission.",
        "Careful — the butter magnet is watching you."
      ],
      right: [
        "CLACK! Spot-on magnet placement!",
        "Magnificent! Even the cheddar cheese is impressed.",
        "Cooler than the freezer drawer!",
        "Ooh, crispy spelling! Have a crumb!"
      ],
      wrong: [
        "BONK! That letter slid straight behind the toaster!",
        "Bold spelling choice, chief... completely wrong, though!",
        "My sunglasses just fogged up looking at that letter.",
        "Pretty sure that's how a toaster spells it. Try again!"
      ],
      wordDone: [
        "BOOM! That word is stuck to the fridge forever!",
        "10/10! Deserves a gold star next to the shopping list!",
        "Brilliant British spelling! Even the teapot clapped!"
      ],
      sneeze: [
        "AH-CHOOO!! Oops, blew a letter straight onto the fridge!",
        "SNEEZE DELIVERY! Don't tell anyone it's slightly damp."
      ],
      win: [
        "LEGENDARY! You're officially the Boss of the Kitchen Fridge!"
      ]
    }
  },
  {
    id: "monster",
    levelNum: 2,
    name: "Monster Snacks",
    subtitle: "Level 2 • Squishy Bubbles",
    badge: "👾",
    boardType: "grid",
    cellShape: "bubble",
    soundTheme: "squish",
    stickerId: "snack-chef",
    confetti: ["👾", "🫧", "🍩", "🌮", "🍭", "🎉"],
    wrongIcon: "💨",
    mascotName: "Chompers",
    mascotRole: "Goofy Snack Monster",
    mascotSvg: `
      <svg viewBox="0 0 110 110" class="mascot-svg" aria-hidden="true">
        <!-- Horns -->
        <path d="M31 32 Q20 14 37 22" fill="#ffd166" stroke="#2d1447" stroke-width="3.5"/>
        <path d="M79 32 Q90 14 73 22" fill="#ffd166" stroke="#2d1447" stroke-width="3.5"/>
        <!-- Body -->
        <rect x="20" y="24" width="70" height="72" rx="34" fill="#9b5de5" stroke="#2d1447" stroke-width="4"/>
        <!-- Belly spots -->
        <circle cx="34" cy="78" r="5" fill="#c77dff" opacity="0.7"/>
        <circle cx="77" cy="73" r="6" fill="#c77dff" opacity="0.7"/>
        <!-- Googly eyes (mismatched sizes for comedy!) -->
        <circle cx="42" cy="48" r="12" fill="#ffffff" stroke="#2d1447" stroke-width="3.5"/>
        <circle cx="45" cy="49" r="5" fill="#1d1128"/>
        <circle cx="47" cy="47" r="2" fill="#ffffff"/>
        <circle cx="69" cy="46" r="9.5" fill="#ffffff" stroke="#2d1447" stroke-width="3.5"/>
        <circle cx="66" cy="45" r="4.5" fill="#1d1128"/>
        <circle cx="67.5" cy="43.5" r="1.8" fill="#ffffff"/>
        <!-- Big goofy grin + teeth -->
        <path d="M34 67 Q55 86 76 67 Z" fill="#2d1447"/>
        <polygon points="41,67 45,75 49,67" fill="#ffffff"/>
        <polygon points="61,67 65,75 69,67" fill="#ffffff"/>
        <ellipse cx="55" cy="77" rx="9" ry="4.5" fill="#ff5d8f"/>
      </svg>
    `,
    quips: {
      welcome: [
        "HEWWO! Feed me squishy bubble letters! I am STARVING!",
        "I promise I won't eat your homework... unless it's tasty!",
        "Pop the right letters into my bubble snacks!"
      ],
      right: [
        "OM NOM NOM! Delicious crunchy letter!",
        "SQUISH! Tastes like strawberry marshmallows!",
        "YUM! My tummy is doing a happy jig!",
        "GLORP! Best snack since yesterday's sock!"
      ],
      wrong: [
        "BLEEEH! *BURP!* That letter tastes like soggy broccoli!",
        "PTUI! Spat it right back out! Try a yummier letter!",
        "ACK! That one was spicy! My eyes went even googlier!",
        "NOPE! That letter feels like biting tinfoil!"
      ],
      wordDone: [
        "BURRRP! Excuse me! That whole word was DELICIOUS!",
        "CHOMP-TASTIC! Five monster stars for Chef Speller!",
        "WOOHOO! Belly full of brilliant spelling!"
      ],
      sneeze: [
        "ACHOO-BLORP! I sneezed a glowing bubble right into place!",
        "WHOOPS! A spare letter popped out of my ear!"
      ],
      win: [
        "MEGA-NOM! You fed the monster and saved the kitchen!"
      ]
    }
  },
  {
    id: "honeycomb",
    levelNum: 3,
    name: "Honeycomb Chaos",
    subtitle: "Level 3 • Hexagonal Hive",
    badge: "🐝",
    boardType: "hex",
    cellShape: "hex",
    soundTheme: "buzz",
    stickerId: "bee-hero",
    confetti: ["🐝", "🍯", "🌻", "✨", "💛", "👑"],
    wrongIcon: "💥",
    mascotName: "Barnaby",
    mascotRole: "Clumsy Safety Bee",
    mascotSvg: `
      <svg viewBox="0 0 110 110" class="mascot-svg" aria-hidden="true">
        <!-- Wings -->
        <ellipse cx="34" cy="36" rx="18" ry="11" transform="rotate(-28 34 36)" fill="#e0f7ff" stroke="#3b2609" stroke-width="3" opacity="0.92"/>
        <ellipse cx="76" cy="36" rx="18" ry="11" transform="rotate(28 76 36)" fill="#e0f7ff" stroke="#3b2609" stroke-width="3" opacity="0.92"/>
        <!-- Chubby body -->
        <ellipse cx="55" cy="64" rx="31" ry="26" fill="#ffd100" stroke="#3b2609" stroke-width="4"/>
        <!-- Stripes -->
        <path d="M27 58 Q55 66 83 58" fill="none" stroke="#3b2609" stroke-width="8"/>
        <path d="M28 73 Q55 81 82 73" fill="none" stroke="#3b2609" stroke-width="8"/>
        <!-- Tiny red safety helmet -->
        <path d="M35 45 Q55 21 75 45 Z" fill="#ef476f" stroke="#3b2609" stroke-width="3.5"/>
        <line x1="32" y1="45" x2="78" y2="45" stroke="#3b2609" stroke-width="4" stroke-linecap="round"/>
        <!-- Eyes + rosy cheeks -->
        <circle cx="44" cy="52" r="4" fill="#3b2609"/>
        <circle cx="66" cy="52" r="4" fill="#3b2609"/>
        <circle cx="36" cy="56" r="4" fill="#ff8fab" opacity="0.75"/>
        <circle cx="74" cy="56" r="4" fill="#ff8fab" opacity="0.75"/>
        <!-- Smile -->
        <path d="M49 55 Q55 61 61 55" fill="none" stroke="#3b2609" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
    quips: {
      welcome: [
        "BZZZ-BONK! Welcome to the Hexagon Hive! Words go →, ↘, or ↙!",
        "Put on your crash helmet — hex spelling gets wonderfully twisty!",
        "Let's make this hive buzz with brilliant words!"
      ],
      right: [
        "BZZZ-YES! Sweet as honey on crumpets!",
        "Un-BEE-lievable letter pick!",
        "Nailed that hexagon without crashing once!",
        "Buzzing brilliance! The Queen Bee approves!"
      ],
      wrong: [
        "BZZZ-BONK! Flew straight into the wrong honeycomb!",
        "OW! Good thing I'm wearing my safety helmet! Try again!",
        "Wrong cell! Even the flowers are giggling!",
        "Whoa, sticky situation — that letter doesn't belong there!"
      ],
      wordDone: [
        "HONEY-LICIOUS! That whole hex word is glowing!",
        "BEE-RILLIANT! You're the smartest bee in the garden!",
        "BZZZ-BOOM! Smooth flying, Captain!"
      ],
      sneeze: [
        "AH-BZZZ-CHOO! Pollen power popped a letter right in!",
        "SNEEZE-DROP! Special airmail from Barnaby!"
      ],
      win: [
        "QUEEN-LEVEL SPELLING! You conquered the Hexagon Hive!"
      ]
    }
  },
  {
    id: "sushi",
    levelNum: 4,
    name: "Sushi Train",
    subtitle: "Level 4 • Conveyor Kitchen",
    badge: "🍣",
    boardType: "grid",
    cellShape: "sushi",
    soundTheme: "pop",
    stickerId: "sushi-star",
    confetti: ["🍣", "🍙", "🍤", "🥢", "🍥", "⭐"],
    wrongIcon: "🌶️",
    mascotName: "Chef Mochi",
    mascotRole: "Dramatic Sushi Cat",
    mascotSvg: `
      <svg viewBox="0 0 110 110" class="mascot-svg" aria-hidden="true">
        <!-- Tall chef hat -->
        <path d="M35 35 C25 22 38 9 48 16 C53 6 65 8 67 17 C79 12 85 26 75 35 Z" fill="#ffffff" stroke="#2b2d42" stroke-width="3.5"/>
        <rect x="35" y="32" width="40" height="10" rx="3" fill="#ffffff" stroke="#2b2d42" stroke-width="3.5"/>
        <!-- Cat ears -->
        <polygon points="30,45 36,61 48,49" fill="#ffb703" stroke="#2b2d42" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="80,45 74,61 62,49" fill="#ffb703" stroke="#2b2d42" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Head -->
        <ellipse cx="55" cy="70" rx="30" ry="25" fill="#ffb703" stroke="#2b2d42" stroke-width="4"/>
        <!-- Cheek stripes -->
        <line x1="25" y1="68" x2="34" y2="70" stroke="#2b2d42" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="25" y1="75" x2="34" y2="75" stroke="#2b2d42" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="85" y1="68" x2="76" y2="70" stroke="#2b2d42" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="85" y1="75" x2="76" y2="75" stroke="#2b2d42" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Eyes -->
        <circle cx="43" cy="66" r="4.5" fill="#2b2d42"/>
        <circle cx="67" cy="66" r="4.5" fill="#2b2d42"/>
        <circle cx="44.5" cy="64.5" r="1.5" fill="#ffffff"/>
        <circle cx="68.5" cy="64.5" r="1.5" fill="#ffffff"/>
        <!-- Nose & dramatic cat mouth -->
        <polygon points="55,72 51,76 59,76" fill="#ff5d8f"/>
        <path d="M47 80 Q51 84 55 79 Q59 84 63 80" fill="none" stroke="#2b2d42" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Red neckerchief -->
        <path d="M35 91 Q55 101 75 91 L68 103 L55 97 L42 103 Z" fill="#e63946" stroke="#2b2d42" stroke-width="3"/>
      </svg>
    `,
    quips: {
      welcome: [
        "ORDER UP! The sushi conveyor is rolling — spell sharp!",
        "My tall chef hat is trembling with excitement!",
        "No wasabi accidents today, apprentice!"
      ],
      right: [
        "MAGNIFIQUE! Perfectly rolled letter!",
        "DING! Five-star gourmet spelling!",
        "Fresh off the conveyor belt — crisp and tasty!",
        "Bravo! Even the salmon roll applauded!"
      ],
      wrong: [
        "MY KITCHEN IS IN RUINS! That's way too spicy — try again!",
        "WHOA! Too much wasabi on that letter! *dramatic faint*",
        "Chef Mochi gasps in horror! Wrong ingredient!",
        "Abort! The chopsticks slipped! Pick another letter!"
      ],
      wordDone: [
        "ORDER COMPLETE! *CLANG!* Masterpiece on a plate!",
        "SO GOOD! I'm naming a rice ball after you!",
        "Purr-fect spelling! Tip of the chef hat!"
      ],
      sneeze: [
        "MEW-CHOOO! *poof of rice* One letter landed right on the plate!",
        "EMERGENCY CHOPSTICK DROP! You're welcome!"
      ],
      win: [
        "HEAD CHEF STATUS UNLOCKED! The restaurant is cheering!"
      ]
    }
  },
  {
    id: "wizard",
    levelNum: 5,
    name: "Wizard Cauldron",
    subtitle: "Level 5 • Potion Gems",
    badge: "🧙",
    boardType: "grid",
    cellShape: "gem",
    soundTheme: "magic",
    stickerId: "wizard-hat",
    confetti: ["✨", "🪄", "🔮", "🐸", "⭐", "🌙"],
    wrongIcon: "🐸",
    mascotName: "Prof. Whiskers",
    mascotRole: "Confused Wizard Cat",
    mascotSvg: `
      <svg viewBox="0 0 110 110" class="mascot-svg" aria-hidden="true">
        <!-- Crooked pointy wizard hat -->
        <path d="M22 46 Q55 34 88 46 L68 10 Q56 17 48 12 Z" fill="#480ca8" stroke="#16072b" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="55" cy="46" rx="37" ry="8" fill="#560bad" stroke="#16072b" stroke-width="3.5"/>
        <!-- Star on hat -->
        <polygon points="55,19 57.5,25 64,25.5 59,29.5 60.5,36 55,32.5 49.5,36 51,29.5 46,25.5 52.5,25" fill="#ffd166"/>
        <!-- Head -->
        <circle cx="55" cy="70" r="24" fill="#6c757d" stroke="#16072b" stroke-width="4"/>
        <!-- Big round glasses -->
        <circle cx="44" cy="68" r="9" fill="#e0fbfc" stroke="#ffd166" stroke-width="3"/>
        <circle cx="66" cy="68" r="9" fill="#e0fbfc" stroke="#ffd166" stroke-width="3"/>
        <line x1="53" y1="68" x2="57" y2="68" stroke="#ffd166" stroke-width="3"/>
        <circle cx="45" cy="68" r="3.5" fill="#16072b"/>
        <circle cx="65" cy="68" r="3.5" fill="#16072b"/>
        <!-- Fluffy wizard beard -->
        <path d="M38 82 Q55 106 72 82 Q55 88 38 82 Z" fill="#f8f9fa" stroke="#16072b" stroke-width="3"/>
        <polygon points="55,75 51,79 59,79" fill="#ff8fab"/>
      </svg>
    `,
    quips: {
      welcome: [
        "Abraca-spelling! Careful not to turn the sofa into a turnip!",
        "By my beard! Let's brew some sparkling potion words!",
        "My crystal ball says you're about to spell something epic!"
      ],
      right: [
        "SHAZAM! Pure sparkling spell-craft!",
        "By my whiskers, that rune is glowing!",
        "Abraca-BRILLIANT! No accidental frogs this time!",
        "Magical! The cauldron is bubbling purple!"
      ],
      wrong: [
        "POOF! Oops — you just turned my slipper into a frog!",
        "FIZZLE! Wrong potion letter! My beard went frizzy!",
        "Hocus-NOPUS! That letter bounced right off the crystal!",
        "Whoa! Almost summoned a giant turnip! Try again!"
      ],
      wordDone: [
        "GRAND SPELL COMPLETE! Fireworks in the wizard tower!",
        "WIZARD-LEVEL! You've mastered the Spell of Spelling!",
        "MYSTICAL! The floating broomsticks are doing a jig!"
      ],
      sneeze: [
        "ABRA-CHOOO!! Magical glitter sneezed a letter into place!",
        "WAND HICCUP! One free glowing letter for you!"
      ],
      win: [
        "ARCH-WIZARD OF SPELLING! Every frog has turned back into slippers!"
      ]
    }
  }
];
