// Little people for the opponents, drawn by hand as SVG. The right one is picked with ifs.
// CSS (.avatar) cuts them into a circle.

function Stas() {
  // Staś (500): a kid in a red beanie who just learned the rules.
  return (
    <>
      <circle cx="50" cy="50" r="50" fill="#5aa9e6" />
      <path d="M16 100 C 18 79, 33 71, 50 71 C 67 71, 82 79, 84 100 Z" fill="#f6c177" />
      <path d="M40 72 L 50 80 L 60 72" fill="none" stroke="#e0a24f" strokeWidth="3" strokeLinejoin="round" />
      <rect x="43" y="60" width="14" height="13" rx="5" fill="#e3ad85" />
      <circle cx="30" cy="47" r="4.5" fill="#f1c29b" />
      <circle cx="70" cy="47" r="4.5" fill="#f1c29b" />
      <circle cx="50" cy="45" r="20" fill="#f1c29b" />
      <path d="M29 41 C 29 21, 71 21, 71 41 Z" fill="#e05a4f" />
      <rect x="27" y="36" width="46" height="8.5" rx="4.25" fill="#b83f35" />
      <circle cx="50" cy="20" r="5.5" fill="#ffffff" />
      <circle cx="43" cy="50" r="2.6" fill="#2b2926" />
      <circle cx="57" cy="50" r="2.6" fill="#2b2926" />
      <circle cx="38.5" cy="55" r="1.1" fill="#d08a63" />
      <circle cx="41" cy="57" r="1.1" fill="#d08a63" />
      <circle cx="61.5" cy="55" r="1.1" fill="#d08a63" />
      <circle cx="59" cy="57" r="1.1" fill="#d08a63" />
      <path d="M43 57 Q 50 64 57 57" fill="none" stroke="#2b2926" strokeWidth="2.4" strokeLinecap="round" />
    </>
  )
}

function Ola() {
  // Ola (1500): a strong club player with round glasses.
  return (
    <>
      <circle cx="50" cy="50" r="50" fill="#81b64c" />
      <path d="M27 47 C 25 20, 75 20, 73 47 L 75 76 C 66 81, 34 81, 25 76 Z" fill="#4a2f22" />
      <path d="M16 100 C 18 80, 33 72, 50 72 C 67 72, 82 80, 84 100 Z" fill="#3d6fb6" />
      <rect x="43.5" y="60" width="13" height="14" rx="5" fill="#b97f55" />
      <circle cx="50" cy="45" r="19" fill="#c98e62" />
      <path d="M31 44 C 31 25, 69 24, 69 44 C 61 35, 45 32, 31 44 Z" fill="#4a2f22" />
      <circle cx="43" cy="49" r="6.2" fill="none" stroke="#2b2926" strokeWidth="2.2" />
      <circle cx="57" cy="49" r="6.2" fill="none" stroke="#2b2926" strokeWidth="2.2" />
      <path d="M49 49 L 51 49" stroke="#2b2926" strokeWidth="2.2" />
      <circle cx="43" cy="49.5" r="2.2" fill="#2b2926" />
      <circle cx="57" cy="49.5" r="2.2" fill="#2b2926" />
      <path d="M45 57.5 Q 50 61.5 55 57.5" fill="none" stroke="#2b2926" strokeWidth="2.2" strokeLinecap="round" />
    </>
  )
}

function Zenon() {
  // Zenon (2000): an old master with a big beard and a bow tie.
  return (
    <>
      <circle cx="50" cy="50" r="50" fill="#8e6cc4" />
      <path d="M16 100 C 18 80, 33 72, 50 72 C 67 72, 82 80, 84 100 Z" fill="#2b2926" />
      <path d="M42 72 L 50 90 L 58 72 Z" fill="#ffffff" />
      <path d="M50 78 L 42 74 L 42 82 Z" fill="#e05a4f" />
      <path d="M50 78 L 58 74 L 58 82 Z" fill="#e05a4f" />
      <circle cx="50" cy="78" r="2.2" fill="#b83f35" />
      <rect x="43.5" y="60" width="13" height="12" rx="5" fill="#e8c0a2" />
      <circle cx="50" cy="44" r="19.5" fill="#f3d1b5" />
      <path d="M30 46 C 28 36, 31 31, 35 30 L 35 46 Z" fill="#dcdcdc" />
      <path d="M70 46 C 72 36, 69 31, 65 30 L 65 46 Z" fill="#dcdcdc" />
      <path d="M33 49 C 33 73, 67 73, 67 49 C 61 57, 39 57, 33 49 Z" fill="#ececec" />
      <path d="M40 55 C 44 51, 49 53, 50 55 C 51 53, 56 51, 60 55 C 55 57, 45 57, 40 55 Z" fill="#d4d4d4" />
      <rect x="37" y="40" width="10" height="3.2" rx="1.6" fill="#bdbdbd" transform="rotate(-8 42 41.6)" />
      <rect x="53" y="40" width="10" height="3.2" rx="1.6" fill="#bdbdbd" transform="rotate(8 58 41.6)" />
      <path d="M39.5 47 Q 42.5 49.5 45.5 47" fill="none" stroke="#2b2926" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M54.5 47 Q 57.5 49.5 60.5 47" fill="none" stroke="#2b2926" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="57.5" cy="47.5" r="6" fill="none" stroke="#c9a227" strokeWidth="1.6" />
    </>
  )
}

function Friend() {
  // Two people sharing one screen.
  return (
    <>
      <circle cx="50" cy="50" r="50" fill="#f6c177" />
      <path d="M6 100 C 8 82, 18 75, 33 75 C 48 75, 58 82, 60 100 Z" fill="#81b64c" />
      <circle cx="33" cy="54" r="15" fill="#c98e62" />
      <path d="M18 52 C 18 35, 48 35, 48 52 C 42 45, 26 44, 18 52 Z" fill="#2b2926" />
      <circle cx="28" cy="56" r="2.2" fill="#2b2926" />
      <circle cx="38" cy="56" r="2.2" fill="#2b2926" />
      <path d="M28 62 Q 33 66.5 38 62" fill="none" stroke="#2b2926" strokeWidth="2" strokeLinecap="round" />
      <path d="M40 100 C 42 82, 52 75, 67 75 C 82 75, 92 82, 94 100 Z" fill="#3d6fb6" />
      <circle cx="67" cy="54" r="15" fill="#f1c29b" />
      <path d="M51 55 C 49 36, 85 34, 83 55 L 84 66 C 82 60, 80 48, 67 46 C 58 46, 53 52, 51 66 Z" fill="#c9772f" />
      <circle cx="62" cy="56" r="2.2" fill="#2b2926" />
      <circle cx="72" cy="56" r="2.2" fill="#2b2926" />
      <path d="M62 62 Q 67 66.5 72 62" fill="none" stroke="#2b2926" strokeWidth="2" strokeLinecap="round" />
    </>
  )
}

function Player({ shirt }) {
  // You (or the two players in a 1 v 1 game): a simple figure, no face to guess.
  return (
    <>
      <circle cx="50" cy="50" r="50" fill="#5d5a55" />
      <path d="M17 100 C 19 79, 33 70, 50 70 C 67 70, 81 79, 83 100 Z" fill={shirt} />
      <circle cx="50" cy="44" r="18" fill="#d8d4cc" />
    </>
  )
}

function Avatar({ who, label }) {
  let drawing = <Friend />
  if (who === 'you') {
    drawing = <Player shirt="#81b64c" />
  }
  if (who === 'white') {
    drawing = <Player shirt="#f0ece4" />
  }
  if (who === 'black') {
    drawing = <Player shirt="#1f1d1b" />
  }
  if (who === 'bot500') {
    drawing = <Stas />
  }
  if (who === 'bot1500') {
    drawing = <Ola />
  }
  if (who === 'bot2000') {
    drawing = <Zenon />
  }

  // Without a label the picture is decoration (the name is written next to it).
  if (label === '') {
    return (
      <span className="avatar" aria-hidden="true">
        <svg viewBox="0 0 100 100">{drawing}</svg>
      </span>
    )
  }
  return (
    <span className="avatar">
      <svg viewBox="0 0 100 100" role="img" aria-label={label}>
        {drawing}
      </svg>
    </span>
  )
}

export default Avatar
