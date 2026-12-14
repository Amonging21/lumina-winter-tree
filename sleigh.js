(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const { sin, cos, min, max, atan } = Math;
  const cream = '#fff6dc', brass = '#ecaa51', gold = '#ffdf94', berry = '#bd2637';
  const outlines = new Map();

  function paint(c, path, fill, stroke, width = 1) {
    if (!outlines.has(path)) outlines.set(path, new Path2D(path));
    const p = outlines.get(path);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }

  function bead(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  function halo(c, x, y, r, color) {
    const light = c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0, color);
    light.addColorStop(.55, 'rgba(255,181,93,.118)');
    light.addColorStop(1, 'rgba(255,168,79,0)');
    c.fillStyle = light;
    c.fillRect(x-r, y-r, r*2, r*2);
  }

  function spark(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size,size);
    paint(c, 'M0 -1 Q.04 -.08 .8 0 Q.04 .08 0 1 Q-.04 .08 -.8 0 Q-.04 -.08 0 -1', cream);
    c.restore();
  }

  // The shoulder and hip follow the body. Each lower leg folds separately in flight.
  function leg(c, front, near, phase) {
    const color = near ? '#61302a' : '#281626';
    const stretch = .5 + .5 * cos(phase);
    c.save();
    c.translate((front ? 10 : -13) + (near ? 0 : 4), 0);
    c.rotate(front ? -1.34 + .61*(1-stretch) : 1.14 - .97*(1-stretch));
    paint(c, front ? 'M-4 -1 Q-5 2 -1.65 11 Q0 15 1.8 11 L5 -2Z'
                   : 'M-6 -1 Q-6 5 -1.9 12 Q0 15 2 11 L6 0Z', color);
    paint(c,front ? 'M-4 0 Q-5 2 -1.65 11' : 'M-6 0 Q-6 5 -1.9 12',
      null,near ? '#e9ab72' : '#b77b5b',.75);
    c.translate(0,11.8);
    c.rotate(front ? .13 + 1.83*(1-stretch) : .33 + .69*(1-stretch));
    paint(c, 'M-1.7 -1 Q-1.3 10 -.7 13 L1.45 12 Q.6 8 1.6 -1Z',color);
    paint(c, 'M-.8 11 L1.4 11 L2.5 15.4 L-.7 15Z','#241325',brass,.55);
    paint(c, 'M-1.4 1 L-.8 11', null, near ? '#ecab70' : '#c4835b',.7);
    c.restore();
  }

  function deer(c, phase, lead) {
    leg(c, false, false, phase + 2.1);
    leg(c, true, false, phase + 2.56);
    // Two sets of branching antlers, with strands picked out in moonlight.
    paint(c,'M24 -21 Q19 -30 9 -33 L4 -39 M11 -33 L9 -39 M19 -28 L19 -36 L16 -40 M19 -33 L23 -38',
      null, '#b27040', 1.75);
    paint(c,'M22 -19 Q18 -28 11 -27 Q3 -26 -2 -34 M5 -28 L1 -37 M11 -27 Q7 -31 7 -36 M16 -26 L14 -34 L11 -37 M14 -32 L16 -37',
      null, gold, 1.45);
    paint(c,'M-16 -3 Q-25 -2 -26 -11 Q-16 -9 -15 -5',cream);
    const coat = c.createLinearGradient(0,-15,3,8);
    coat.addColorStop(0,'#bb7244');
    coat.addColorStop(.45,'#874128');
    coat.addColorStop(1,'#432132');
    paint(c,'M-20 -1 Q-20 -10 -7 -8 Q9 -6 14 -16 L18 -21 Q12 -20 11 -25 Q18 -26 20 -23 Q26 -27 29 -20 L35 -17 Q36 -12 31 -13 L25 -14 Q22 -14 21 -7 Q19 3 11 6 Q4 6 -4 4 Q-22 10 -20 -1Z',
      coat, '#ffda9b', .85);
    paint(c,'M25 -14 Q22 -11 21 -5 Q19 2 14 4 Q20 -7 18 -11Z', cream);
    leg(c, true, true, phase);
    leg(c, false, true, phase + .3);
    paint(c, 'M14 -14 Q16 -10 22 -9', null, berry, 4);
    paint(c, 'M13 -13 Q16 -9 22 -8', null, gold, 1);
    bead(c, 18,-9, 1.8, '#ffd470');
    bead(c, 17.6,-9.5,.68,cream);
    bead(c, 26,-19.5,1.15,'#261021');
    bead(c, 26.4,-19.8,.55,cream);
    if (lead) {
      halo(c,35,-17,14,'rgba(255,80,27,.99)');
      bead(c,35,-17,2.75,'#ff3e29');
      bead(c,35.3,-17.5,1.4,'#fffdd5');
    } else bead(c,35,-17,1.9,'#371322');
  }

  function santa(c, phase) {
    // Red lacquer, brass runners, a sack with two wrapped gifts and Santa in profile.
    paint(c,'M-29 12 Q-25 24 -19 26 M16 14 Q9 22 14 26 M-36 17 Q-18 20 -12 26 M30 14 Q19 17 19 26',
      null,brass,2.7);
    paint(c,'M-52 19 Q-50 26 -36 26 H28 C56 26 58 8 47 9 C40 9 42 16 46 15',
      null, gold,2.1);
    paint(c,'M-46 25 Q-33 28 22 27 Q43 27 48 21',null,cream,.9);
    paint(c,'M-40 1 Q-53 -13 -36 -30 L-42 -38 L-29 -37 L-30 -30 Q-12 -24 -14 -1Z',
      '#9f4f2c',gold,1);
    paint(c,'M-36 -29 Q-28 -29 -28 -32 M-33 -27 Q-40 -20 -38 -13',null,gold,1.8);
    paint(c,'M-27 -26 L-13 -31 L-7 -13 L-21 -8Z','#1e6159',gold,.9);
    paint(c,'M-20 -28 L-15 -10 M-26 -21 L-11 -26',null,gold,2);
    paint(c,'M-26 -14 L-13 -13 L-14 0 L-27 -1Z',berry,cream,.9);
    paint(c,'M-20 -14 L-20 0 M-26 -10 L-14 -9',null,brass,2.1);
    paint(c,'M-16 6 C-19 -8 -15 -27 1 -29 C13 -26 20 -10 20 0 L30 1 L34 10Z',
      '#d73137','#ffce86',1.2);
    paint(c,'M-16 -4 L17 -3',null,'#36182b',5.2);
    paint(c,'M11 -6 L17 -6 L17 -1 L11 -1Z','#50283b',gold,1.5);
    c.save();
    c.translate(0,sin(phase)*.65);
    bead(c,4,-33,10,'#ef955c');
    paint(c,'M-7 -38 Q-5 -52 -18 -46 Q-8 -60 4 -52 Q9 -49 11 -39Z',
      berry,'#ffd287',.9);
    bead(c,-18,-46,4.1,cream);
    paint(c,'M-8 -38 Q0 -43 11 -39',null,cream,5.8);
    paint(c,'M-5 -38 Q-11 -31 -6 -25 Q-9 -21 -3 -20 Q-5 -14 8 -15 L14 -12 Q20 -23 14 -30 Q10 -27 3 -30 Q-2 -32 -1 -38Z',cream);
    bead(c,12,-33,3.5,'#ff9f75');
    bead(c,8.4,-35.4,1.05,'#361622');
    paint(c,'M5 -30 Q10 -33 17 -28 Q11 -26 9 -29 Q7 -25 1 -27Z','#fff');
    c.restore();
    paint(c,'M-5 -16 Q4 -4 20 -12 L26 -14',null,'#802132',11);
    paint(c,'M-6 -18 Q3 -5 22 -14',null,'#e53539',8.6);
    paint(c,'M18 -17 L21 -9',null,cream,5);
    bead(c,26,-15,4.4,'#233244');
    paint(c,'M-51 -13 C-26 -12 -34 1 -8 1 H22 Q34 1 31 -8 C30 -15 44 -14 41 -4 Q39 15 23 18 H-21 Q-38 18 -41 -4Z',
      '#961d39',gold,2.3);
    paint(c,'M-41 -6 Q-28 5 -13 4 H24 Q28 4 35 1 L31 8 Q1 6 -32 11Z',berry);
    paint(c,'M-46 -11 Q-30 1 -28 12 M-26 14 H20 Q30 14 31 7 M-16 7 Q-9 14 -6 7 M16 7 Q9 14 6 7',
      null,brass,1.3);
    spark(c,.5,9,5.7);
    bead(c,36,-9,2.2,cream);
    halo(c,36,-9,12,'rgba(255,191,61,.65)');
    spark(c,-41,25,4+sin(phase));
  }

  // A fixed distribution keeps dust coherent when the frame rate changes.
  let seed = 3203;
  const random = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);
  const dust = Array.from({ length: 360 }, (_, i) => ({
    offset: random(), fall: (random()+random()+random()-1.5),
    size: .35+random()**3*1.6, phase: random()*TAU,
    tint: [cream,gold,'#ffa655','#ffdfc7'][i%4]
  }));

  window.drawSleigh = function drawSleigh(c, w, h, t) {
    if (!(t>0 && t<1)) return;
    const compact = min(w/1250,h/740);
    const scale = min(.97,max(.55,compact**.72))*(.96-.1*cos(t*TAU));
    const extent = scale*213;
    const x = (w+2*extent)*(t+.028*sin(TAU*t))-extent;
    const bend = min(h*.226, w*.446);
    const phase = TAU*t*10;
    const arc = a => h*.148 + bend*4*(a/w-.48)**2 + 4*scale*sin(phase*.48 + a/w*4);
    const tilt = a => atan(max(-.56,min(.47,bend*8*(a/w-.48)/w)));
    const startX = x - 117*scale;
    const sleighY = arc(startX);
    const angle = tilt(startX);
    const hitchX = startX+scale*(26*cos(angle)+15*sin(angle));
    const hitchY = sleighY+scale*(26*sin(angle)-15*cos(angle));
    const tailX = startX+scale*(-41*cos(angle)-25*sin(angle));
    const tailY = sleighY+scale*(-41*sin(angle)+25*cos(angle));
    const length = min(w*.51,525*scale);
    const fade = min(1,(1-t)*10);
    const tail = u => tailY+(arc(tailX-length*u)-arc(tailX))*(1-u*.5)+u*u*17*scale;

    c.save();
    c.lineCap = c.lineJoin = 'round';
    c.globalCompositeOperation = 'lighter';
    const streak = c.createLinearGradient(tailX,0,tailX-length,0);
    streak.addColorStop(0,'#fffbd9');
    streak.addColorStop(.3,'#fbbb6b');
    streak.addColorStop(1,'rgba(242,142,77,0)');
    c.strokeStyle = streak;
    for (let i=0; i<6; i++) {
      c.beginPath();
      for (let j=0; j<=42; j++) {
        const u = j/42, dy = i<2 ? 0 : 12*scale*u*sin(10*u+i*1.6+phase*.51);
        c.lineTo(tailX-length*u,tail(u)+dy);
      }
      c.lineWidth = [13,2.3,1,.7,.85,1.4][i]*scale;
      c.globalAlpha = [0.06,.74,.58,.47,.36,.25][i]*fade;
      c.stroke();
    }
    for (const p of dust) {
      const u = (p.offset+t*3.4)%1;
      const px = tailX-length*u;
      if (px<0 || px>w) continue;
      const py = tail(u)+scale*(p.fall*(7+57*u)+5*u*sin(p.phase+u*9));
      const twinkle = sin(phase*1.43 + p.phase);
      c.globalAlpha = (1-u)**.7*(.72+.26*twinkle)*fade;
      bead(c,px,py,p.size*scale,p.tint);
      if (p.size>1.66 && twinkle>.5) spark(c,px,py,scale*5.2*twinkle);
    }
    c.globalAlpha = fade;
    halo(c,tailX,tailY,42*scale,'rgba(255,179,74,.85)');
    c.globalCompositeOperation = 'source-over';

    let prevX = hitchX, prevY = hitchY;
    const team = [];
    for (let i=0; i<3; i++) {
      const px = x + (-14 + i*78)*scale;
      const beat = phase - i*1.92;
      const py = arc(px) + scale*(5-i*6+sin(beat)*3);
      const r = tilt(px) - .095 + .052*sin(beat-.7);
      const collarX = px+scale*(18*cos(r)+9*sin(r));
      const collarY = py+scale*(18*sin(r)-9*cos(r));
      for (let j=0; j<2; j++) {
        c.beginPath();
        c.moveTo(prevX,prevY);
        const sag = 12+5*j+2*sin(beat);
        c.quadraticCurveTo((prevX+collarX)/2,(prevY+collarY)/2+sag*scale,collarX,collarY);
        c.strokeStyle = j ? brass : '#ffe6af';
        c.lineWidth = (j ? .75 : 1.05) * scale;
        c.stroke();
      }
      team.push({px,py,beat,r});
      prevX = collarX; prevY = collarY;
    }
    c.save();
    c.translate(startX,sleighY);
    c.rotate(angle);
    c.scale(scale, scale);
    halo(c,0,-8,88,'rgba(255,182,108,.34)');
    santa(c,phase);
    c.restore();
    for (let i=0; i<3; i++) {
      const {px,py,beat,r} = team[i];
      c.save();
      c.translate(px,py);
      c.rotate(r);
      c.scale(scale,scale);
      halo(c,2,-3,56,'rgba(255,175,91,.28)');
      deer(c,beat,i===2);
      c.restore();
    }
    c.restore();
  };
})();
