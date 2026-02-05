const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 360;
canvas.height = 600;

// Игрок
let hero = {
  x:80,
  y:400,
  r:15,
  vy:0,
  jump:-9
};

// Мир
let gravity = 0.5;
let ground = 520;

let obstacles = [];
let coins = [];

let score = 0;
let record = localStorage.getItem("oth_record") || 0;

let speed = 3;
let gameOver = false;

// UI
const scoreDiv = document.getElementById("score");
const recordDiv = document.getElementById("record");

recordDiv.innerText = "Рекорд: " + record;

// Управление
document.addEventListener("click", jump);
document.addEventListener("touchstart", jump);

function jump(){
  if(gameOver){
    restart();
    return;
  }
  hero.vy = hero.jump;
}

// Генерация
function spawnObstacle(){
  obstacles.push({
    x:canvas.width,
    y:ground-40,
    w:30,
    h:40
  });
}

function spawnCoin(){
  coins.push({
    x:canvas.width,
    y:200+Math.random()*200,
    r:8
  });
}

// Физика
function updateHero(){
  hero.vy += gravity;
  hero.y += hero.vy;

  if(hero.y > ground){
    hero.y = ground;
    hero.vy = 0;
  }
}

// Столкновения
function hit(a,b){
  return a.x < b.x+b.w &&
         a.x+a.r*2 > b.x &&
         a.y < b.y+b.h &&
         a.y+a.r*2 > b.y;
}

// Обновление
function update(){

  if(gameOver) return;

  updateHero();

  // Препятствия
  obstacles.forEach(o=>{
    o.x -= speed;

    if(hit(
      {x:hero.x,y:hero.y,r:hero.r},
      o
    )){
      endGame();
    }
  });

  // Монеты
  coins.forEach((c,i)=>{
    c.x -= speed;

    let dx = hero.x - c.x;
    let dy = hero.y - c.y;
    let d = Math.sqrt(dx*dx+dy*dy);

    if(d < hero.r + c.r){
      score += 5;
      coins.splice(i,1);
    }
  });

  // Очистка
  obstacles = obstacles.filter(o=>o.x>-50);
  coins = coins.filter(c=>c.x>-20);

  score++;
  speed += 0.0005;
}

// Рисование
function draw(){

  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Земля
  ctx.fillStyle="#444";
  ctx.fillRect(0,ground+15,canvas.width,80);

  // Герой
  ctx.fillStyle="#00ffcc";
  ctx.beginPath();
  ctx.arc(hero.x,hero.y,hero.r,0,Math.PI*2);
  ctx.fill();

  // Препятствия
  ctx.fillStyle="#ff4444";
  obstacles.forEach(o=>{
    ctx.fillRect(o.x,o.y,o.w,o.h);
  });

  // Монеты
  ctx.fillStyle="gold";
  coins.forEach(c=>{
    ctx.beginPath();
    ctx.arc(c.x,c.y,c.r,0,Math.PI*2);
    ctx.fill();
  });

  // Текст
  scoreDiv.innerText = "Очки: " + score;

  if(gameOver){
    ctx.fillStyle="white";
    ctx.font="28px Arial";
    ctx.fillText("GAME OVER",90,260);
    ctx.font="16px Arial";
    ctx.fillText("Тапни для рестарта",90,300);
  }
}

// Конец
function endGame(){

  gameOver = true;

  if(score > record){
    record = score;
    localStorage.setItem("oth_record",record);
    recordDiv.innerText = "Рекорд: " + record;
  }
}

// Перезапуск
function restart(){

  score = 0;
  speed = 3;
  hero.y = 400;
  hero.vy = 0;

  obstacles=[];
  coins=[];

  gameOver=false;
}

// Спавн
setInterval(spawnObstacle,1600);
setInterval(spawnCoin,1200);

// Цикл
function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
