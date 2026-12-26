export function Blueprint() {
  return (
    <svg aria-hidden className="blueprint" viewBox="0 0 260 170" fill="none">
      <defs>
        <linearGradient id="blue" x2="1" y2="1">
          <stop stopColor="#95c5ff"/><stop offset="1" stopColor="#3654ea"/>
        </linearGradient>
        <linearGradient id="paper" x2=".85" y2="1">
          <stop stopColor="#fff"/><stop offset="1" stopColor="#dceaff"/>
        </linearGradient>
        <pattern id="dots" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#acbff4"/>
        </pattern>
        <path id="star" d="M0 -12 Q1 -1 11 0 Q1 1 0 12 Q-1 1 -11 0 Q-1 -1 0 -12"/>
      </defs>
      <rect x="10" y="19" width="240" height="136" fill="url(#dots)" opacity=".65"/>
      <path d="M2 105 148 21 254 81 108 165Z" stroke="#b2c7f9" strokeDasharray="4 5"/>
      {[47, 26, 5].map((y, i) => (
        <g key={y} transform={`matrix(.92 .51 -.92 .51 145 ${y})`}>
          <rect y="4" width="92" height="124" rx="9" fill={["#3153cf","#769ffa","#92abed"][i]}/>
          <rect width="92" height="124" rx="9" fill={["url(#blue)","#bbd5ff","url(#paper)"][i]} stroke={["#466bde","#749afa","#8caff8"][i]} strokeWidth="1.6"/>
          {i === 2 && <>
            <rect x="15" y="17" width="26" height="24" rx="4" fill="url(#blue)"/>
            <path d="M49 23h27M49 33h18M16 56h58" stroke="#436af0" strokeWidth="5" strokeLinecap="round"/>
            <path d="M16 69h58M16 80h58M16 91h58M16 102h36" stroke="#a5befb" strokeWidth="4" strokeLinecap="round"/>
          </>}
        </g>
      ))}
      <use href="#star" x="53" y="39" fill="#638af7"/>
      <use href="#star" x="223" y="107" fill="#365cf0"/>
      <use href="#star" transform="translate(236 93) scale(.55)" fill="#83a7fc"/>
    </svg>
  );
}
