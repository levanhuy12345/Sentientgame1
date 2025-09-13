const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const types  = ["red", "yellow", "blue", "green", "purple"];
const balls = []; // quả đã dính trên board
let isFlying = false;
let score = 0;
const scoreEl = document.getElementById("score");
const particles = [];

let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;
let gameOver = false;
let loseLineY = canvas.height - 100;
let currentBall = new Ball(canvas.width / 2, canvas.height - 30, randomType());

// Tạo màu random
function randomType() {
  return types[Math.floor(Math.random() * types.length)];
}


// Vẽ toàn bộ
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameOver) {
    ctx.fillStyle = "red";
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    return; // dừng hẳn không vẽ tiếp
  }

  // Vẽ bóng cố định
  balls.forEach(b => b.draw(ctx));

  // Vẽ bóng hiện tại
  currentBall.draw(ctx);

  // Nếu chưa bắn thì hiện hướng bắn
  if (!isFlying) {
    drawAimLine();
  }

  // Nếu đang bay
  if (isFlying) {
    currentBall.move();

    // Đụng tường
    if (currentBall.x < currentBall.r || currentBall.x > canvas.width - currentBall.r) {
      currentBall.dx *= -1;
    }

    // Check va chạm
    let collided = false;
    for (let b of balls) {
      if (distance(currentBall.x, currentBall.y, b.x, b.y) < currentBall.r * 2) {
        collided = true;
        break;
      }
    }

    if (collided || currentBall.y < currentBall.r) {
      balls.push(currentBall);
      checkExplosion(currentBall); // check nổ nếu ≥3 cùng màu
      resetBall();
    }
  }

  // 🔥 Check thua: bóng chạm vạch thua
  if (balls.some(b => b.y + b.r >= loseLineY)) {
    gameOver = true;
  }

  // Vẽ vạch thua
  ctx.beginPath();
  ctx.moveTo(0, loseLineY);
  ctx.lineTo(canvas.width, loseLineY);
  ctx.strokeStyle = "red";
  ctx.lineWidth = 3;
  ctx.stroke();
   // 🔥 Vẽ particle explosion
for (let i = particles.length - 1; i >= 0; i--) {
  particles[i].update();
  particles[i].draw(ctx);
  if (particles[i].alpha <= 0) {
    particles.splice(i, 1); // xoá khi hết hiệu ứng
  }
}

  requestAnimationFrame(draw);
}

// Reset bóng mới
function resetBall() {
  currentBall = new Ball(canvas.width / 2, canvas.height - 30, randomType());
  isFlying = false;
}

// Bắn bóng
canvas.addEventListener("click", e => {
  if (isFlying) return;
  let rect = canvas.getBoundingClientRect();
  let mx = e.clientX - rect.left;
  let my = e.clientY - rect.top;

  let angle = Math.atan2(my - currentBall.y, mx - currentBall.x);
  currentBall.dx = Math.cos(angle) * 5;
  currentBall.dy = Math.sin(angle) * 5;
  isFlying = true;
});

// Di chuyển chuột -> update hướng bắn
canvas.addEventListener("mousemove", e => {
  let rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
});

// 🔥 Check nổ khi >=3 quả cùng loại gần nhau
function checkExplosion(ball) {
  let cluster = [ball];
  let toCheck = [ball];

  while (toCheck.length > 0) {
    let b = toCheck.pop();
    balls.forEach(other => {
      if (
        other !== b &&
        other.type === ball.type && // so sánh theo type, cùng loại mới gom nhóm
        !cluster.includes(other)
      ) {
        if (distance(b.x, b.y, other.x, other.y) < ball.r * 2.5) {
          cluster.push(other);
          toCheck.push(other);
        }
      }
    });
  }

  // Chỉ nổ khi ≥3 cùng loại
  if (cluster.length >= 3) {
    cluster.forEach(b => {
      let idx = balls.indexOf(b);
      if (idx > -1) balls.splice(idx, 1);

      // 💥 tạo particle 7 sắc cầu vồng cho từng quả nổ
      for (let i = 0; i < 20; i++) {
        particles.push(new Particle(b.x, b.y));
      }
    });

    // Cộng điểm
    score += cluster.length * 10;
    scoreEl.textContent = "Score: " + score;
  }
  dropFloatingBalls();

}
// Hàm vẽ đường aim line
function drawAimLine() {
  ctx.beginPath();
  ctx.setLineDash([5, 5]); // nét đứt
  ctx.moveTo(currentBall.x, currentBall.y);
  ctx.lineTo(mouseX, mouseY);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]); // reset lại
}

draw();
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = Math.random() * 5 + 3; // kích thước mảnh
    
    // 🎨 7 sắc cầu vồng
    const rainbow = ["red", "orange", "yellow", "green", "cyan", "blue", "violet"];
    this.color = rainbow[Math.floor(Math.random() * rainbow.length)];
    
    this.dx = (Math.random() - 0.5) * 6; // hướng bay ngẫu nhiên
    this.dy = (Math.random() - 0.5) * 6;
    this.alpha = 1; // độ trong suốt
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  update() {
    this.x += this.dx;
    this.y += this.dy;
    this.alpha -= 0.02; // mờ dần
  }
}
function dropFloatingBalls() {
  let visited = new Set();

  // BFS/DFS từ các quả chạm trần (dính trên cùng)
  let stack = balls.filter(b => b.y - b.r <= 0);

  while (stack.length > 0) {
    let current = stack.pop();
    if (visited.has(current)) continue;
    visited.add(current);

    balls.forEach(other => {
      if (!visited.has(other)) {
        if (distance(current.x, current.y, other.x, other.y) < current.r * 2.5) {
          stack.push(other);
        }
      }
    });
  }

  // Những quả không dính vào trần => rơi xuống
  for (let i = balls.length - 1; i >= 0; i--) {
    if (!visited.has(balls[i])) {
      let b = balls[i];
      balls.splice(i, 1);

      // hiệu ứng rơi
      for (let j = 0; j < 20; j++) {
        particles.push(new Particle(b.x, b.y));
      }
    }
  }
}
