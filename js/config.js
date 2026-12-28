/* ============ НАЛАШТУВАННЯ БОЮ — числа можна міняти тут (скіли героїв — у js/chars/) ============ */
const CFG={
  maxPlayers:7,
  enemy:{name:'Тестовий противник',count:3,hp:100,perPlayer:0,dmg:10,speed:2.7,range:1.55,windup:.55,rest:.95}, // count: скільки ворогів (1–12); perPlayer: наскільки більше HP за кожного додаткового гравця (.5 = +50%)
  revive:{time:3,dist:1.9,hp:.5}, field:{x:13,z:7.6}
};
