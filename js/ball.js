class Ball {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.r = 35; // bán kính (size cơ bản)
    this.dx = 0;
    this.dy = 0;
    this.type = type;
    this.img = new Image();
    this.img.src = `assets/balls/${type}.png`;
  }

  draw(ctx) {
    // Kích thước ảnh
    let width = this.r * 2;   // chiều ngang (to hơn, hơi bầu dục)
    let height = this.r * 2;  // chiều dọc (trứng cao hơn tròn)

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.clip(); // bo tròn hình ảnh theo ellipse

    ctx.drawImage(this.img, this.x - width / 2, this.y - height / 2, width, height);

    ctx.restore();
  }

  move() {
    this.x += this.dx;
    this.y += this.dy;
  }
}
