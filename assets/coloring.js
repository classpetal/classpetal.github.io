"use strict";
/* ClassPetal Coloring Pages — original line art drawn for ClassPetal.
   Every design is hand-authored SVG shapes (no copied/traced artwork).
   class "r" = colourable region, "d" = detail line, "f" = solid dot,
   "x" = extra detail shown only in Detailed mode. */
var CP_DESIGNS = [
{id:"cat",name:"Cat",cat:"animals",svg:'<path class="r" d="M120 150 L105 70 L175 105 Z"/><path class="r" d="M280 150 L295 70 L225 105 Z"/><circle class="r" cx="200" cy="190" r="95"/><ellipse class="r" cx="200" cy="235" rx="48" ry="34"/><circle class="f" cx="165" cy="180" r="8"/><circle class="f" cx="235" cy="180" r="8"/><path class="r" d="M188 215 L212 215 L200 232 Z"/><path class="d" d="M200 232 Q200 248 182 248 M200 232 Q200 248 218 248"/><path class="d" d="M95 215 L45 205 M98 238 L50 245 M305 215 L355 205 M302 238 L350 245"/><path class="x d" d="M150 110 Q160 130 155 145 M200 98 L200 125 M250 110 Q240 130 245 145"/><circle class="x r" cx="130" cy="230" r="14"/><circle class="x r" cx="270" cy="230" r="14"/>'},
{id:"dog",name:"Dog",cat:"animals",svg:'<ellipse class="r" cx="105" cy="185" rx="38" ry="85"/><ellipse class="r" cx="295" cy="185" rx="38" ry="85"/><circle class="r" cx="200" cy="185" r="95"/><ellipse class="r" cx="200" cy="240" rx="52" ry="38"/><circle class="f" cx="162" cy="175" r="8"/><circle class="f" cx="238" cy="175" r="8"/><ellipse class="r" cx="200" cy="222" rx="20" ry="14"/><path class="d" d="M200 236 L200 252 M200 252 Q185 265 168 255 M200 252 Q215 265 232 255"/><path class="r" d="M148 262 Q200 288 252 262 L252 294 Q200 318 148 294 Z"/><circle class="x r" cx="200" cy="296" r="14"/><circle class="x r" cx="128" cy="150" r="16"/><path class="x d" d="M105 130 Q120 185 105 240 M295 130 Q280 185 295 240"/>'},
{id:"owl",name:"Owl",cat:"animals",svg:'<path class="r" d="M110 90 L150 130 L95 140 Z"/><path class="r" d="M290 90 L250 130 L305 140 Z"/><ellipse class="r" cx="200" cy="215" rx="105" ry="125"/><ellipse class="r" cx="105" cy="235" rx="30" ry="70"/><ellipse class="r" cx="295" cy="235" rx="30" ry="70"/><circle class="r" cx="160" cy="175" r="34"/><circle class="r" cx="240" cy="175" r="34"/><circle class="f" cx="160" cy="175" r="10"/><circle class="f" cx="240" cy="175" r="10"/><path class="r" d="M185 210 L215 210 L200 232 Z"/><ellipse class="r" cx="200" cy="285" rx="55" ry="48"/><path class="d" d="M165 350 L165 368 M150 368 L180 368 M235 350 L235 368 M220 368 L250 368"/><path class="x d" d="M170 265 Q185 280 200 265 Q215 280 230 265 M170 295 Q185 310 200 295 Q215 310 230 295"/>'},
{id:"fish",name:"Fish",cat:"animals",svg:'<path class="r" d="M300 200 L375 125 L375 275 Z"/><ellipse class="r" cx="185" cy="200" rx="130" ry="85"/><path class="r" d="M165 130 Q205 85 250 122 Q205 140 165 130 Z"/><path class="r" d="M180 275 Q215 320 255 282 Q215 262 180 275 Z"/><circle class="r" cx="115" cy="180" r="16"/><circle class="f" cx="115" cy="180" r="6"/><path class="d" d="M60 225 Q85 240 110 228"/><path class="d" d="M160 135 Q140 200 160 265"/><circle class="r" cx="70" cy="90" r="16"/><circle class="r" cx="110" cy="60" r="11"/><circle class="r" cx="45" cy="130" r="9"/><path class="x d" d="M195 160 Q215 180 195 200 Q215 220 195 240 M240 160 Q260 180 240 200 Q260 220 240 240"/>'},
{id:"butterfly",name:"Butterfly",cat:"animals",svg:'<ellipse class="r" cx="120" cy="150" rx="80" ry="62"/><ellipse class="r" cx="280" cy="150" rx="80" ry="62"/><ellipse class="r" cx="130" cy="265" rx="65" ry="52"/><ellipse class="r" cx="270" cy="265" rx="65" ry="52"/><ellipse class="r" cx="200" cy="215" rx="26" ry="95"/><circle class="r" cx="200" cy="105" r="30"/><circle class="f" cx="188" cy="100" r="5"/><circle class="f" cx="212" cy="100" r="5"/><path class="d" d="M185 82 Q150 40 118 48 M215 82 Q250 40 282 48"/><circle class="r" cx="112" cy="44" r="10"/><circle class="r" cx="288" cy="44" r="10"/><circle class="x r" cx="120" cy="150" r="26"/><circle class="x r" cx="280" cy="150" r="26"/><circle class="x r" cx="132" cy="265" r="18"/><circle class="x r" cx="268" cy="265" r="18"/><path class="x d" d="M178 170 L222 170 M176 215 L224 215 M180 260 L220 260"/>'},
{id:"elephant",name:"Elephant",cat:"animals",svg:'<ellipse class="r" cx="205" cy="215" rx="125" ry="95"/><circle class="r" cx="105" cy="185" r="68"/><ellipse class="r" cx="145" cy="195" rx="42" ry="58"/><path class="r" d="M52 210 Q30 285 62 330 Q82 355 108 338 Q82 300 92 235 Q70 215 52 210 Z"/><circle class="f" cx="95" cy="170" r="7"/><path class="r" d="M140 295 L140 355 L185 355 L185 300 Z"/><path class="r" d="M255 295 L255 355 L300 355 L300 300 Z"/><path class="d" d="M328 180 Q355 230 338 285"/><circle class="r" cx="338" cy="292" r="12"/><path class="x d" d="M215 150 Q235 215 215 280 M265 160 Q282 215 265 272"/><path class="x d" d="M140 340 L185 340 M255 340 L300 340"/>'},
{id:"turtle",name:"Turtle",cat:"animals",svg:'<path class="r" d="M55 260 Q70 140 200 135 Q330 140 345 260 Q200 292 55 260 Z"/><circle class="r" cx="348" cy="218" r="40"/><circle class="f" cx="358" cy="208" r="6"/><path class="d" d="M352 236 Q364 242 376 234"/><ellipse class="r" cx="195" cy="205" rx="58" ry="46"/><path class="r" d="M105 275 Q85 320 125 330 Q155 335 160 295 Z"/><path class="r" d="M255 295 Q265 335 300 328 Q330 320 305 278 Z"/><path class="x d" d="M110 175 Q140 205 138 245 M290 175 Q262 205 264 245 M200 140 L200 157 M200 253 L200 272"/><circle class="x r" cx="200" cy="205" r="20"/>'},
{id:"frog",name:"Frog",cat:"animals",svg:'<circle class="r" cx="130" cy="105" r="38"/><circle class="r" cx="270" cy="105" r="38"/><circle class="f" cx="130" cy="105" r="10"/><circle class="f" cx="270" cy="105" r="10"/><ellipse class="r" cx="200" cy="225" rx="125" ry="105"/><ellipse class="r" cx="200" cy="282" rx="62" ry="44"/><path class="d" d="M135 195 Q200 238 265 195"/><circle class="r" cx="118" cy="225" r="16"/><circle class="r" cx="282" cy="225" r="16"/><ellipse class="r" cx="85" cy="325" rx="48" ry="22"/><ellipse class="r" cx="315" cy="325" rx="48" ry="22"/><path class="x d" d="M60 320 L45 305 M85 318 L82 300 M340 320 L355 305 M315 318 L318 300"/><circle class="x r" cx="200" cy="160" r="12"/>'},
{id:"snowman",name:"Snowman",cat:"seasons",svg:'<circle class="r" cx="200" cy="300" r="78"/><circle class="r" cx="200" cy="185" r="58"/><circle class="r" cx="200" cy="95" r="42"/><path class="r" d="M150 68 L250 68 L250 88 L150 88 Z"/><path class="r" d="M168 68 L168 22 L232 22 L232 68 Z"/><circle class="f" cx="185" cy="92" r="5"/><circle class="f" cx="215" cy="92" r="5"/><path class="r" d="M200 100 L248 110 L200 118 Z"/><path class="d" d="M178 122 Q200 136 222 122"/><path class="r" d="M155 140 Q200 162 245 140 L245 168 Q200 188 155 168 Z"/><path class="r" d="M228 160 L262 160 L255 225 L222 218 Z"/><circle class="f" cx="200" cy="205" r="7"/><circle class="f" cx="200" cy="245" r="7"/><circle class="f" cx="200" cy="300" r="7"/><path class="d" d="M145 195 L70 150 M95 168 L82 132 M270 185 L340 135 M312 155 L330 118"/><path class="x d" d="M60 70 L60 95 M48 82 L72 82 M330 55 L330 80 M318 67 L342 67 M90 300 L90 322 M79 311 L101 311"/>'},
{id:"pumpkin",name:"Pumpkin",cat:"seasons",svg:'<path class="r" d="M185 95 Q190 55 225 48 Q240 75 222 100 Q200 112 185 95 Z"/><ellipse class="r" cx="200" cy="230" rx="135" ry="115"/><path class="d" d="M145 130 Q105 230 145 332 M255 130 Q295 230 255 332 M200 118 L200 345"/><path class="r" d="M120 205 L165 205 L142 245 Z"/><path class="r" d="M235 205 L280 205 L258 245 Z"/><path class="r" d="M118 285 Q160 325 200 292 Q240 325 282 285 L268 262 Q235 292 200 268 Q165 292 132 262 Z"/><path class="x r" d="M255 92 Q300 70 325 100 Q295 128 258 112 Z"/><path class="x d" d="M262 104 Q295 96 318 100"/>'},
{id:"flower",name:"Spring Flower",cat:"seasons",svg:'<circle class="r" cx="200" cy="72" r="42"/><circle class="r" cx="128" cy="118" r="42"/><circle class="r" cx="272" cy="118" r="42"/><circle class="r" cx="150" cy="195" r="42"/><circle class="r" cx="250" cy="195" r="42"/><circle class="r" cx="200" cy="140" r="40"/><circle class="f" cx="188" cy="132" r="5"/><circle class="f" cx="212" cy="132" r="5"/><path class="d" d="M182 152 Q200 166 218 152"/><path class="d" d="M200 225 Q195 300 200 372"/><path class="r" d="M198 300 Q130 270 105 320 Q155 350 198 322 Z"/><path class="r" d="M202 275 Q272 245 298 295 Q248 325 202 298 Z"/><path class="x d" d="M118 322 Q155 312 190 312 M282 297 Q248 288 212 288"/><path class="x d" d="M55 372 Q200 352 345 372"/>'},
{id:"sun",name:"Summer Sun",cat:"seasons",svg:'<path class="r" d="M200 28 L222 92 L178 92 Z"/><path class="r" d="M200 372 L222 308 L178 308 Z"/><path class="r" d="M28 200 L92 178 L92 222 Z"/><path class="r" d="M372 200 L308 222 L308 178 Z"/><path class="r" d="M78 78 L135 112 L105 142 Z"/><path class="r" d="M322 322 L265 288 L295 258 Z"/><path class="r" d="M322 78 L295 142 L265 112 Z"/><path class="r" d="M78 322 L105 258 L135 288 Z"/><circle class="r" cx="200" cy="200" r="92"/><circle class="f" cx="168" cy="185" r="8"/><circle class="f" cx="232" cy="185" r="8"/><path class="d" d="M155 222 Q200 262 245 222"/><circle class="r" cx="138" cy="218" r="15"/><circle class="r" cx="262" cy="218" r="15"/><path class="x d" d="M150 165 Q168 152 186 165 M214 165 Q232 152 250 165"/>'},
{id:"heart",name:"Valentine Heart",cat:"seasons",svg:'<path class="r" d="M200 345 Q55 240 55 145 Q55 70 128 70 Q175 70 200 112 Q225 70 272 70 Q345 70 345 145 Q345 240 200 345 Z"/><path class="x r" d="M200 300 Q105 225 105 155 Q105 108 150 108 Q185 108 200 140 Q215 108 250 108 Q295 108 295 155 Q295 225 200 300 Z"/><circle class="f" cx="168" cy="185" r="7"/><circle class="f" cx="232" cy="185" r="7"/><path class="d" d="M168 218 Q200 245 232 218"/><path class="x d" d="M70 320 Q55 300 40 320 Q55 345 70 320 M330 320 Q345 300 360 320 Q345 345 330 320"/>'},
{id:"egg",name:"Spring Egg",cat:"seasons",svg:'<ellipse class="r" cx="200" cy="205" rx="115" ry="150"/><path class="d" d="M92 150 Q130 125 165 150 Q200 175 235 150 Q270 125 308 150"/><path class="d" d="M88 235 Q125 210 160 235 Q200 260 240 235 Q275 210 312 235"/><circle class="r" cx="145" cy="195" r="17"/><circle class="r" cx="200" cy="195" r="17"/><circle class="r" cx="255" cy="195" r="17"/><path class="x d" d="M120 295 L145 270 L170 295 L195 270 L220 295 L245 270 L270 295"/><path class="x d" d="M60 365 Q200 345 340 365"/><circle class="x r" cx="85" cy="80" r="14"/><circle class="x r" cx="320" cy="70" r="11"/>'},
{id:"hundred",name:"100th Day Star",cat:"seasons",svg:'<path class="r" d="M200 35 L248 140 L362 152 L275 228 L300 340 L200 282 L100 340 L125 228 L38 152 L152 140 Z"/><text class="cp-num" x="200" y="222" text-anchor="middle">100</text><circle class="x r" cx="70" cy="70" r="12"/><circle class="x r" cx="335" cy="75" r="10"/><path class="x d" d="M55 300 L75 320 M75 300 L55 320 M330 300 L350 320 M350 300 L330 320"/><circle class="x f" cx="200" cy="105" r="6"/>'},
{id:"apple",name:"Apple for the Teacher",cat:"school",svg:'<path class="r" d="M200 130 Q215 85 255 70 Q262 112 228 132 Q208 142 200 130 Z"/><path class="d" d="M200 135 Q198 100 215 78"/><path class="r" d="M200 150 Q150 105 100 140 Q48 178 72 262 Q95 348 158 348 Q185 348 200 335 Q215 348 242 348 Q305 348 328 262 Q352 178 300 140 Q250 105 200 150 Z"/><circle class="f" cx="162" cy="225" r="7"/><circle class="f" cx="238" cy="225" r="7"/><path class="d" d="M165 258 Q200 285 235 258"/><circle class="x r" cx="128" cy="252" r="15"/><circle class="x r" cx="272" cy="252" r="15"/><path class="x d" d="M215 105 Q235 92 250 82"/>'},
{id:"pencil",name:"Pencil",cat:"school",svg:'<path class="r" d="M255 45 L355 145 L215 285 L115 185 Z"/><path class="r" d="M115 185 L215 285 L150 320 L82 252 Z"/><path class="r" d="M82 252 L150 320 L70 345 Q55 300 82 252 Z"/><circle class="f" cx="88" cy="322" r="7"/><path class="r" d="M255 45 L292 82 L192 222 L155 185 Z"/><path class="r" d="M318 108 L355 145 L330 170 L293 133 Z"/><path class="x d" d="M60 90 L60 118 M46 104 L74 104 M330 300 L330 328 M316 314 L344 314"/>'},
{id:"backpack",name:"Backpack",cat:"school",svg:'<path class="d" d="M160 78 Q200 35 240 78"/><rect class="r" x="95" y="78" width="210" height="285" rx="55"/><path class="r" d="M95 150 Q200 195 305 150 L305 120 Q305 78 255 78 L145 78 Q95 78 95 120 Z"/><rect class="r" x="140" y="235" width="120" height="95" rx="28"/><path class="d" d="M140 268 L260 268"/><circle class="r" cx="200" cy="300" r="15"/><rect class="r" x="62" y="215" width="36" height="95" rx="16"/><rect class="r" x="302" y="215" width="36" height="95" rx="16"/><path class="x r" d="M200 118 L212 142 L238 145 L219 162 L225 188 L200 174 L175 188 L181 162 L162 145 L188 142 Z"/>'},
{id:"bus",name:"School Bus",cat:"school",svg:'<rect class="r" x="45" y="105" width="310" height="175" rx="32"/><rect class="r" x="70" y="130" width="58" height="52" rx="10"/><rect class="r" x="142" y="130" width="58" height="52" rx="10"/><rect class="r" x="214" y="130" width="58" height="52" rx="10"/><rect class="r" x="286" y="130" width="48" height="52" rx="10"/><path class="d" d="M45 205 L355 205 M45 238 L355 238"/><circle class="r" cx="105" cy="292" r="36"/><circle class="r" cx="295" cy="292" r="36"/><circle class="r" cx="105" cy="292" r="15"/><circle class="r" cx="295" cy="292" r="15"/><circle class="r" cx="72" cy="222" r="11"/><circle class="r" cx="328" cy="222" r="11"/><path class="x d" d="M60 355 L340 355 M85 372 L150 372 M250 372 L315 372"/>'},
{id:"book",name:"Open Book",cat:"school",svg:'<path class="r" d="M200 105 Q140 70 62 88 L62 315 Q140 295 200 332 Z"/><path class="r" d="M200 105 Q260 70 338 88 L338 315 Q260 295 200 332 Z"/><path class="d" d="M200 105 L200 332"/><path class="d" d="M92 135 Q140 120 175 140 M92 180 Q140 165 175 185 M92 225 Q140 210 175 230"/><path class="d" d="M225 140 Q260 120 308 135 M225 185 Q260 165 308 180 M225 230 Q260 210 308 225"/><path class="x r" d="M200 45 L210 68 L235 70 L216 85 L222 110 L200 96 L178 110 L184 85 L165 70 L190 68 Z"/>'},
{id:"crayons",name:"Crayons",cat:"school",svg:'<path class="r" d="M95 60 L135 60 L135 330 L95 330 Z"/><path class="r" d="M95 60 L115 22 L135 60 Z"/><path class="r" d="M180 60 L220 60 L220 330 L180 330 Z"/><path class="r" d="M180 60 L200 22 L220 60 Z"/><path class="r" d="M265 60 L305 60 L305 330 L265 330 Z"/><path class="r" d="M265 60 L285 22 L305 60 Z"/><path class="d" d="M95 105 L135 105 M95 285 L135 285 M180 105 L220 105 M180 285 L220 285 M265 105 L305 105 M265 285 L305 285"/><circle class="x r" cx="115" cy="195" r="14"/><path class="x r" d="M200 172 L208 190 L227 192 L212 204 L217 223 L200 212 L183 223 L188 204 L173 192 L192 190 Z"/><path class="x r" d="M285 218 Q262 195 262 178 Q262 162 277 162 Q285 162 285 172 Q285 162 293 162 Q308 162 308 178 Q308 195 285 218 Z"/>'},
{id:"rainbow",name:"Rainbow and Cloud",cat:"nature",svg:'<path class="r" d="M55 300 Q55 105 200 105 Q345 105 345 300 L295 300 Q295 155 200 155 Q105 155 105 300 Z"/><path class="r" d="M105 300 Q105 155 200 155 Q295 155 295 300 L252 300 Q252 198 200 198 Q148 198 148 300 Z"/><path class="r" d="M148 300 Q148 198 200 198 Q252 198 252 300 Z"/><ellipse class="r" cx="82" cy="312" rx="62" ry="38"/><ellipse class="r" cx="318" cy="312" rx="62" ry="38"/><circle class="f" cx="300" cy="305" r="5"/><circle class="f" cx="335" cy="305" r="5"/><path class="d" d="M303 322 Q318 333 333 322"/><circle class="f" cx="65" cy="305" r="5"/><circle class="f" cx="100" cy="305" r="5"/><path class="d" d="M68 322 Q82 333 97 322"/><circle class="x r" cx="200" cy="62" r="26"/><path class="x d" d="M200 18 L200 30 M160 32 L168 42 M240 32 L232 42"/>'},
{id:"tree",name:"Tree and Birds",cat:"nature",svg:'<path class="r" d="M182 235 L175 365 L225 365 L218 235 Z"/><circle class="r" cx="200" cy="150" r="88"/><circle class="r" cx="118" cy="195" r="52"/><circle class="r" cx="282" cy="195" r="52"/><circle class="r" cx="158" cy="140" r="15"/><circle class="r" cx="238" cy="118" r="15"/><circle class="r" cx="215" cy="185" r="15"/><circle class="r" cx="130" cy="205" r="12"/><circle class="r" cx="272" cy="205" r="12"/><path class="d" d="M60 80 Q78 62 95 80 Q112 62 130 80 M275 55 Q290 40 305 55 Q320 40 335 55"/><path class="x d" d="M45 365 Q200 345 355 365"/><path class="x d" d="M95 348 Q100 330 112 342 M300 348 Q305 330 317 342"/>'},
{id:"rocket",name:"Rocket",cat:"nature",svg:'<path class="r" d="M200 25 Q268 95 262 215 L138 215 Q132 95 200 25 Z"/><circle class="r" cx="200" cy="135" r="36"/><circle class="r" cx="200" cy="135" r="20"/><path class="r" d="M140 195 Q82 240 78 315 L140 285 Z"/><path class="r" d="M260 195 Q318 240 322 315 L260 285 Z"/><path class="r" d="M165 215 L235 215 L228 258 L172 258 Z"/><path class="r" d="M200 372 Q168 325 182 268 Q200 292 218 268 Q232 325 200 372 Z"/><path class="x r" d="M85 80 L92 100 L112 102 L96 114 L101 134 L85 122 L69 134 L74 114 L58 102 L78 100 Z"/><path class="x r" d="M322 62 L328 78 L345 80 L332 90 L336 107 L322 97 L308 107 L312 90 L299 80 L316 78 Z"/><circle class="x r" cx="70" cy="190" r="10"/><circle class="x r" cx="338" cy="185" r="12"/>'},
{id:"car",name:"Car",cat:"nature",svg:'<path class="r" d="M105 215 Q125 135 200 130 Q275 135 300 215 Z"/><rect class="r" x="130" y="150" width="62" height="55" rx="12"/><rect class="r" x="208" y="150" width="62" height="55" rx="12"/><path class="r" d="M45 280 Q45 215 110 212 L305 212 Q360 218 360 268 L360 292 Q360 308 340 308 L62 308 Q45 308 45 280 Z"/><circle class="r" cx="115" cy="310" r="38"/><circle class="r" cx="290" cy="310" r="38"/><circle class="r" cx="115" cy="310" r="16"/><circle class="r" cx="290" cy="310" r="16"/><circle class="r" cx="68" cy="252" r="12"/><circle class="r" cx="338" cy="252" r="12"/><path class="d" d="M185 245 L225 245"/><path class="x d" d="M40 365 L360 365 M70 365 L70 350 M140 365 L140 350 M210 365 L210 350 M280 365 L280 350 M340 365 L340 350"/>'},
{id:"boat",name:"Sailboat",cat:"nature",svg:'<path class="d" d="M200 45 L200 262"/><path class="r" d="M212 58 L212 235 L318 235 Z"/><path class="r" d="M188 85 L188 235 L95 235 Z"/><path class="r" d="M200 45 L252 62 L200 82 Z"/><path class="r" d="M62 262 L338 262 L302 332 L98 332 Z"/><path class="d" d="M88 295 L315 295"/><circle class="r" cx="150" cy="278" r="10"/><circle class="r" cx="200" cy="278" r="10"/><circle class="r" cx="250" cy="278" r="10"/><path class="d" d="M35 362 Q70 342 105 362 Q140 382 175 362 Q210 342 245 362 Q280 382 315 362 Q345 345 368 360"/><circle class="x r" cx="72" cy="78" r="24"/><path class="x d" d="M300 105 Q315 90 330 105 Q345 90 360 105"/>'},
{id:"house",name:"House",cat:"nature",svg:'<path class="r" d="M200 55 L355 185 L318 185 L318 355 L82 355 L82 185 L45 185 Z"/><rect class="r" x="168" y="248" width="64" height="107" rx="8"/><circle class="f" cx="218" cy="305" r="6"/><rect class="r" x="105" y="215" width="48" height="48" rx="6"/><rect class="r" x="248" y="215" width="48" height="48" rx="6"/><path class="d" d="M129 215 L129 263 M105 239 L153 239 M272 215 L272 263 M248 239 L296 239"/><circle class="r" cx="200" cy="165" r="24"/><rect class="r" x="278" y="82" width="34" height="62"/><path class="x d" d="M295 62 Q278 42 295 28 Q312 42 295 62"/><path class="x d" d="M45 372 Q200 355 355 372"/><circle class="x r" cx="70" cy="330" r="13"/><circle class="x r" cx="332" cy="330" r="13"/>'},
{id:"raincloud",name:"Rain Cloud",cat:"nature",svg:'<path class="r" d="M105 225 Q45 225 45 168 Q45 118 100 112 Q118 58 185 58 Q252 58 272 112 Q345 108 352 168 Q358 225 295 225 Z"/><circle class="f" cx="165" cy="155" r="7"/><circle class="f" cx="235" cy="155" r="7"/><path class="d" d="M168 188 Q200 212 232 188"/><circle class="r" cx="125" cy="185" r="14"/><circle class="r" cx="275" cy="185" r="14"/><path class="r" d="M105 262 Q82 300 105 322 Q128 300 105 262 Z"/><path class="r" d="M200 262 Q177 300 200 322 Q223 300 200 262 Z"/><path class="r" d="M295 262 Q272 300 295 322 Q318 300 295 262 Z"/><path class="x d" d="M60 365 Q200 348 340 365"/>'}
];
var CP_CATS = {animals:"Animals",seasons:"Seasons & Holidays",school:"School",nature:"Nature & Fun"};
function cpById(id){for(var i=0;i<CP_DESIGNS.length;i++)if(CP_DESIGNS[i].id===id)return CP_DESIGNS[i];return CP_DESIGNS[0];}
function cpEsc(s){return String(s||"").replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
if(typeof module!=="undefined"&&module.exports){module.exports={DESIGNS:CP_DESIGNS,CATS:CP_CATS,byId:cpById,esc:cpEsc};}

if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",function(){
var $=function(id){return document.getElementById(id);};
var current=CP_DESIGNS[4], pack=[], colour="#f59e0b", detailed=true;
var grid=$("cpGrid"),stage=$("cpStage"),status=$("cpStatus");
function svgOf(d,cls){return '<svg class="cp-svg '+(cls||"")+'" viewBox="0 0 400 400" role="img" aria-label="'+cpEsc(d.name)+' coloring page outline">'+d.svg+"</svg>";}
function renderGrid(cat){
  grid.innerHTML="";
  CP_DESIGNS.filter(function(d){return cat==="all"||d.cat===cat;}).forEach(function(d){
    var card=document.createElement("div");card.className="cp-card"+(d.id===current.id?" sel":"");
    card.innerHTML='<button type="button" class="cp-thumb" aria-label="Choose '+cpEsc(d.name)+'">'+svgOf(d,"cp-mini")+'<span>'+cpEsc(d.name)+"</span></button>"+
      '<button type="button" class="cp-packbtn" aria-pressed="'+(pack.indexOf(d.id)>-1)+'">'+(pack.indexOf(d.id)>-1?"✓ In pack":"＋ Add to pack")+"</button>";
    card.querySelector(".cp-thumb").addEventListener("click",function(){select(d);});
    card.querySelector(".cp-packbtn").addEventListener("click",function(){
      var i=pack.indexOf(d.id); if(i>-1)pack.splice(i,1); else pack.push(d.id);
      renderGrid(cat); updatePack();
    });
    grid.appendChild(card);
  });
}
function sheetHTML(d){
  var name=$("cpName").value.trim(), title=$("cpTitle").value.trim();
  var head=title?'<div class="cp-sheet-title">'+cpEsc(title)+"</div>":"";
  var who=name?'<div class="cp-sheet-name">Name: '+cpEsc(name)+"</div>":'<div class="cp-sheet-name">Name: ____________________</div>';
  return '<div class="cp-sheet">'+head+who+svgOf(d,"cp-big")+'<div class="cp-sheet-foot">ClassPetal · classpetal.github.io</div></div>';
}
function select(d){
  current=d;
  stage.innerHTML=sheetHTML(d);
  applyStyle();
  stage.querySelectorAll(".r").forEach(function(el){
    el.addEventListener("click",function(){el.style.fill=colour;});
  });
  document.querySelectorAll(".cp-card").forEach(function(c){c.classList.remove("sel");});
  renderGrid(document.querySelector(".cp-filter[aria-pressed='true']").dataset.cat);
  status.textContent=d.name+" selected. Tap a part of the picture to colour it on screen, or print it blank.";
}
function applyStyle(){
  var lw=$("cpLines").value;
  stage.style.setProperty("--lw",lw);
  stage.classList.toggle("cp-simple",!detailed);
}
function updatePack(){
  $("cpPackCount").textContent=pack.length?pack.length+" page"+(pack.length>1?"s":"")+" in your print pack":"Print pack is empty — add pages with the ＋ button.";
}
document.querySelectorAll(".cp-filter").forEach(function(b){
  b.addEventListener("click",function(){
    document.querySelectorAll(".cp-filter").forEach(function(x){x.setAttribute("aria-pressed","false");});
    b.setAttribute("aria-pressed","true"); renderGrid(b.dataset.cat);
  });
});
document.querySelectorAll(".cp-swatch").forEach(function(b){
  b.addEventListener("click",function(){
    colour=b.dataset.colour;
    document.querySelectorAll(".cp-swatch").forEach(function(x){x.classList.remove("sel");});
    b.classList.add("sel");
  });
});
$("cpName").addEventListener("input",function(){var f=stage.querySelectorAll(".r");var fills=[].map.call(f,function(e){return e.style.fill;});stage.innerHTML=sheetHTML(current);applyStyle();stage.querySelectorAll(".r").forEach(function(el,i){el.style.fill=fills[i]||"";el.addEventListener("click",function(){el.style.fill=colour;});});});
$("cpTitle").addEventListener("input",function(){$("cpName").dispatchEvent(new Event("input"));});
$("cpLines").addEventListener("change",applyStyle);
$("cpDetail").addEventListener("change",function(){detailed=this.value==="detailed";applyStyle();});
$("cpClear").addEventListener("click",function(){stage.querySelectorAll(".r").forEach(function(e){e.style.fill="";});status.textContent="Colours cleared — back to a blank page.";});
$("cpSurprise").addEventListener("click",function(){var d;do{d=CP_DESIGNS[Math.floor(Math.random()*CP_DESIGNS.length)];}while(d.id===current.id);select(d);});
function printSheets(list){
  var area=$("cpPrintArea");
  area.innerHTML=list.map(sheetHTML).join("");
  area.style.setProperty("--lw",$("cpLines").value);
  area.classList.toggle("cp-simple",!detailed);
  document.body.classList.add("cp-printing");
  window.print();
  setTimeout(function(){document.body.classList.remove("cp-printing");},400);
}
$("cpPrintOne").addEventListener("click",function(){printSheets([current]);});
$("cpPrintPack").addEventListener("click",function(){
  if(!pack.length){status.textContent="Your print pack is empty — tap ＋ Add to pack on a few designs first, or use Print this page.";return;}
  printSheets(pack.map(cpById));
});
$("cpClearPack").addEventListener("click",function(){pack=[];renderGrid(document.querySelector(".cp-filter[aria-pressed='true']").dataset.cat);updatePack();});
function standaloneSVG(){
  var name=$("cpName").value.trim(),title=$("cpTitle").value.trim();
  var lw=$("cpLines").value;
  var style=".r{fill:#fff;stroke:#111;stroke-width:"+lw+";stroke-linejoin:round;stroke-linecap:round}.d{fill:none;stroke:#111;stroke-width:"+(lw*0.7)+";stroke-linecap:round;stroke-linejoin:round}.f{fill:#111}.cp-num{font-family:Arial,sans-serif;font-size:64px;font-weight:900;fill:#fff;stroke:#111;stroke-width:2}"+(detailed?"":".x{display:none}");
  var head=(title?'<text x="400" y="62" text-anchor="middle" font-family="Arial,sans-serif" font-size="40" font-weight="900" fill="#0b1e5b">'+cpEsc(title)+"</text>":"")+
    '<text x="60" y="'+(title?112:62)+'" font-family="Arial,sans-serif" font-size="30" fill="#111">Name: '+cpEsc(name||"____________________")+"</text>";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1010" width="800" height="1010"><rect width="800" height="1010" fill="#fff"/><style>'+style+"</style>"+head+
    '<g transform="translate(60,'+(title?135:85)+') scale(1.7)">'+current.svg+"</g>"+
    '<text x="400" y="985" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" fill="#666">ClassPetal · classpetal.github.io</text></svg>';
}
function download(blob,filename){
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
}
$("cpDownloadSvg").addEventListener("click",function(){
  download(new Blob([standaloneSVG()],{type:"image/svg+xml"}),"classpetal-"+current.id+"-coloring-page.svg");
  status.textContent="SVG downloaded — it stays sharp at any print size.";
});
$("cpDownloadPng").addEventListener("click",function(){
  var img=new Image();
  img.onload=function(){
    var c=document.createElement("canvas");c.width=1600;c.height=2020;
    var ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(img,0,0,c.width,c.height);
    c.toBlob(function(b){download(b,"classpetal-"+current.id+"-coloring-page.png");status.textContent="PNG downloaded (1600 × 2020).";},"image/png");
  };
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(standaloneSVG());
});
renderGrid("all"); select(current); updatePack();
});
}
