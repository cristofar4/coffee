/** The regular. Drawn for this site: headphones on, laptop open, one foot keeping time. */
export const Sitter = () => (
  <svg className="sitter" viewBox="0 0 330 400" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g stroke="#4a1a10" strokeWidth="6.500">
      {/* far leg */}
      <g className="sit-far">
        <path d="M128 262 226 250 238 338" strokeWidth="38" /><path d="M128 262 226 250 238 338" stroke="#fff" strokeWidth="25" />
        <path d="M222 340 254 334 256 344C268 348 280 352 281 362L282 368 224 372Z" fill="#fff" /><path d="M223 372 283 368" strokeWidth="9" />
      </g>
      {/* near leg, and the foot that taps */}
      <path d="M118 262 204 244 190 330" strokeWidth="42" /><path d="M118 262 204 244 190 330" stroke="#fff" strokeWidth="29" />
      <g className="sit-tap">
        <path d="M172 334 206 336 206 346C220 352 236 358 236 370L236 376 172 374Z" fill="#fff" /><path d="M171 377 237 379" strokeWidth="9" /><path d="M206 346 196 352M214 351 204 358" strokeWidth="4.500" />
      </g>
      {/* jumper */}
      <path d="M86 268C80 222 80 172 100 148 112 134 142 134 152 150 164 172 164 224 162 266 140 276 106 276 86 268Z" fill="#d2693c" />
      <path d="M88 254C110 262 140 262 162 252" strokeWidth="4.500" />
      {/* head */}
      <g className="sit-head">
        <path d="M118 108 117 148C126 159 146 158 151 147L148 112Z" fill="#a86c47" stroke="none" /><path d="M118 112 117 148C126 159 146 158 151 147L150 122" />
        <path d="M112 76C112 46 132 32 154 36 172 40 180 54 180 70L190 86 180 91C181 108 170 120 152 119 128 118 112 102 112 76Z" fill="#a86c47" />
        <path d="M167 77C170 80 175 80 178 77" strokeWidth="4.500" /><path d="M166 63 178 62" strokeWidth="4" /><path d="M165 104C170 106 175 103 177 99" strokeWidth="4.500" />
        <path d="M107 92C94 66 104 30 142 24 168 20 184 34 185 50 172 48 158 52 152 66L150 80 138 84C134 98 128 108 118 112 112 106 109 98 107 92Z" fill="#4a1a10" />
        <circle cx="96" cy="31" r="25" fill="#4a1a10" /><path d="M108 42 118 52" strokeWidth="13" stroke="#e9b949" />
        <path d="M135 72C131 50 136 32 148 20" strokeWidth="17" stroke="#fff" /><path d="M135 72C131 50 136 32 148 20" strokeWidth="9" stroke="#e9b949" />
        <ellipse cx="135" cy="86" rx="13" ry="17" fill="#e9b949" />
      </g>
      {/* laptop */}
      <path d="M176 226 250 224 280 158" fill="none" /><path d="M250 224 280 158C282 153 286 152 291 153L296 154C300 155 301 159 299 163L268 226C266 230 264 231 260 231L180 233C174 233 172 227 176 226Z" fill="#fff" />
      <circle cx="279" cy="190" r="4.500" fill="#d2693c" stroke="none" />
      {/* arm */}
      <g className="sit-arm">
        <path d="M122 170 130 222 190 214" strokeWidth="37" /><path d="M122 170 130 222 184 215" stroke="#d2693c" strokeWidth="24" />
        <path d="M184 204C196 200 212 206 216 214 218 220 208 224 200 223L186 226Z" fill="#a86c47" />
      </g>
    </g>
  </svg>
)
