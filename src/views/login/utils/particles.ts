// 粒子网络引擎 — 智慧城市数字孪生平台登录页背景
// 零依赖，纯 Canvas 2D 实现

/** 单个粒子 */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

/** 光晕脉冲点 */
interface PulsePoint {
  x: number;
  y: number;
  baseRadius: number;
  phase: number; // 正弦波相位偏移
}

/** 数据流星 */
interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
}

/** 粒子网络配置 */
interface ParticleConfig {
  /** 粒子数量 */
  particleCount: number;
  /** 粒子颜色 */
  particleColor: string;
  /** 连线颜色 */
  lineColor: string;
  /** 连线最大距离 */
  maxDistance: number;
  /** GIS 网格颜色 */
  gridColor: string;
  /** 背景色 */
  bgColor: string;
  /** 光晕脉冲颜色 */
  pulseColor: string;
  /** 光晕脉冲点数量 */
  pulseCount: number;
}

/** 暗色主题配置 */
const DARK_CONFIG: ParticleConfig = {
  particleCount: 180,
  particleColor: "rgba(0, 180, 255, 0.6)",
  lineColor: "rgba(0, 150, 255, 0.1)",
  maxDistance: 150,
  gridColor: "rgba(0, 150, 255, 0.05)",
  bgColor: "#0a0f1e",
  pulseColor: "rgba(0, 200, 255, 0.4)",
  pulseCount: 6
};

/** 亮色主题配置 */
const LIGHT_CONFIG: ParticleConfig = {
  particleCount: 180,
  particleColor: "rgba(0, 120, 200, 0.5)",
  lineColor: "rgba(0, 100, 200, 0.08)",
  maxDistance: 150,
  gridColor: "rgba(0, 100, 200, 0.04)",
  bgColor: "#f0f4f8",
  pulseColor: "rgba(0, 150, 220, 0.25)",
  pulseCount: 6
};

export class ParticleNetwork {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private pulsePoints: PulsePoint[] = [];
  private shootingStars: ShootingStar[] = [];
  private config: ParticleConfig;
  private animationId: number | null = null;
  private container: HTMLElement;
  private resizeObserver: ResizeObserver;
  private darkMode: boolean;
  private lastStarSpawn = 0;

  constructor(container: HTMLElement, darkMode = true) {
    this.container = container;
    this.darkMode = darkMode;
    this.config = { ...(darkMode ? DARK_CONFIG : LIGHT_CONFIG) };

    // 创建 Canvas 并插入到容器
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText =
      "position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;";
    container.appendChild(this.canvas);

    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D 上下文获取失败");
    this.ctx = ctx;

    // 初始化尺寸
    this.resize();
    // 监听容器尺寸变化
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    // 初始化粒子和光点
    this.initParticles();
    this.initPulsePoints();
  }

  /** 更新 Canvas 尺寸并重新分布粒子 */
  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 重新分布超出边界的粒子
    this.particles.forEach(p => {
      if (p.x > w) p.x = Math.random() * w;
      if (p.y > h) p.y = Math.random() * h;
    });
    this.pulsePoints.forEach(pt => {
      pt.x = Math.random() * w;
      pt.y = Math.random() * h;
    });
  }

  /** 初始化粒子数组 */
  private initParticles(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.particles = Array.from({ length: this.config.particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: 1.5 + Math.random() * 1.0
    }));
  }

  /** 初始化光晕脉冲点 */
  private initPulsePoints(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.pulsePoints = Array.from({ length: this.config.pulseCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      baseRadius: 2 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2
    }));
  }

  /** 绘制 GIS 风格透视网格 */
  private drawGrid(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;

    ctx.strokeStyle = this.config.gridColor;
    ctx.lineWidth = 0.5;

    // 水平线 — 模拟透视（近宽远窄）
    const lineCount = 30;
    for (let i = 0; i < lineCount; i++) {
      const t = i / lineCount;
      // 透视公式：线间距从底部向上逐渐变密
      const y = h - Math.pow(t, 2.2) * h * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 垂直线 — 从消失点发散
    const vanishX = w / 2;
    const vanishY = h * 0.45;
    const vLineCount = 20;
    for (let i = 0; i <= vLineCount; i++) {
      const t = i / vLineCount;
      const baseX = t * w;
      ctx.beginPath();
      ctx.moveTo(vanishX, vanishY);
      ctx.lineTo(baseX, h);
      ctx.stroke();
    }
  }

  /** 更新粒子位置（边界反弹） */
  private updateParticles(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x <= 0 || p.x >= w) p.vx *= -1;
      if (p.y <= 0 || p.y >= h) p.vy *= -1;
      // 边界钳制
      p.x = Math.max(0, Math.min(w, p.x));
      p.y = Math.max(0, Math.min(h, p.y));
    });
  }

  /** 绘制粒子之间的连线 */
  private drawLines(): void {
    const ctx = this.ctx;
    const maxDist = this.config.maxDistance;
    const particles = this.particles;

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.12;
          ctx.strokeStyle = `rgba(0, 150, 255, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  /** 绘制粒子点 */
  private drawParticles(): void {
    const ctx = this.ctx;
    ctx.fillStyle = this.config.particleColor;
    this.particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /** 绘制光晕脉冲点 */
  private drawPulsePoints(timestamp: number): void {
    const ctx = this.ctx;
    const t = timestamp * 0.001; // 毫秒转秒
    const freq = 0.8; // 呼吸频率

    this.pulsePoints.forEach(pt => {
      // 呼吸效果：正弦波
      const pulse = Math.sin(t * freq + pt.phase) * 0.5 + 0.5;
      const glowRadius = pt.baseRadius + pulse * 18;

      // 外圈光晕
      const gradient = ctx.createRadialGradient(
        pt.x,
        pt.y,
        pt.baseRadius,
        pt.x,
        pt.y,
        glowRadius
      );
      gradient.addColorStop(0, this.config.pulseColor);
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // 中心亮点
      ctx.fillStyle = "rgba(0, 220, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.baseRadius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /** 绘制城市天际线剪影 */
  private drawCitySilhouette(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;
    const baseY = h - 20;
    const alpha = this.darkMode ? 0.08 : 0.06;

    ctx.fillStyle = this.darkMode
      ? `rgba(0, 120, 220, ${alpha})`
      : `rgba(0, 80, 160, ${alpha})`;

    // 随机生成的建筑轮廓（使用正弦组合制造不规则感）
    ctx.beginPath();
    ctx.moveTo(0, h);
    const segments = 40;
    const segW = w / segments;
    for (let i = 0; i <= segments; i++) {
      const x = i * segW;
      // 用多种正弦波叠加产生不规则天际线
      const noise =
        Math.sin(i * 0.7 + 1.2) * 0.3 +
        Math.sin(i * 0.31 + 3.1) * 0.25 +
        Math.sin(i * 1.8 + 0.5) * 0.15;
      const buildingHeight = (noise * 0.5 + 0.5) * 60 + 20;
      const y = baseY - buildingHeight;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 高层建筑亮边（顶部细线）
    ctx.strokeStyle = this.darkMode
      ? "rgba(0, 180, 255, 0.12)"
      : "rgba(0, 100, 200, 0.08)";
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  /** 生成数据流星 */
  private spawnShootingStar(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5; // 45° ± 0.25 rad
    const speed = 4 + Math.random() * 6;
    const life = 60 + Math.random() * 40; // 60-100 帧

    this.shootingStars.push({
      x: Math.random() * w * 0.8,
      y: Math.random() * h * 0.4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 40 + Math.random() * 60,
      alpha: 0,
      maxAlpha: 0.3 + Math.random() * 0.4,
      life: 0,
      maxLife: life
    });
  }

  /** 更新数据流星 */
  private updateShootingStars(timestamp: number): void {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // 每 2-5 秒生成一颗新流星
    if (timestamp - this.lastStarSpawn > 2000 + Math.random() * 3000) {
      this.lastStarSpawn = timestamp;
      this.spawnShootingStar();
    }

    // 更新已有流星
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const star = this.shootingStars[i];
      star.x += star.vx;
      star.y += star.vy;
      star.life++;

      // 渐入渐出
      if (star.life < star.maxLife * 0.2) {
        star.alpha = star.maxAlpha * (star.life / (star.maxLife * 0.2));
      } else if (star.life > star.maxLife * 0.7) {
        star.alpha =
          star.maxAlpha *
          (1 - (star.life - star.maxLife * 0.7) / (star.maxLife * 0.3));
      } else {
        star.alpha = star.maxAlpha;
      }

      // 超出屏幕或生命周期结束则移除
      if (star.x > w + 100 || star.y > h + 100 || star.life >= star.maxLife) {
        this.shootingStars.splice(i, 1);
      }
    }

    // 最多同时存在 5 颗流星
    while (this.shootingStars.length > 5) {
      this.shootingStars.shift();
    }
  }

  /** 绘制数据流星 */
  private drawShootingStars(): void {
    const ctx = this.ctx;
    this.shootingStars.forEach(star => {
      const endX = star.x - star.vx * (star.length / 8);
      const endY = star.y - star.vy * (star.length / 8);

      // 拖尾渐变
      const gradient = ctx.createLinearGradient(star.x, star.y, endX, endY);
      gradient.addColorStop(0, `rgba(100, 200, 255, ${star.alpha})`);
      gradient.addColorStop(1, "rgba(100, 200, 255, 0)");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // 头部亮点
      ctx.fillStyle = `rgba(180, 230, 255, ${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /** 渲染一帧 */
  private render = (timestamp: number): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ctx = this.ctx;

    // 清屏
    ctx.fillStyle = this.config.bgColor;
    ctx.fillRect(0, 0, w, h);

    // 绘制层级：网格 → 城市剪影 → 粒子连线 → 粒子点 → 光晕脉冲 → 数据流星
    this.drawGrid();
    this.drawCitySilhouette();
    this.updateParticles();
    this.drawLines();
    this.drawParticles();
    this.drawPulsePoints(timestamp);
    this.updateShootingStars(timestamp);
    this.drawShootingStars();

    this.animationId = requestAnimationFrame(this.render);
  };

  /** 切换主题 */
  setTheme(darkMode: boolean): void {
    this.darkMode = darkMode;
    this.config = { ...(darkMode ? DARK_CONFIG : LIGHT_CONFIG) };
  }

  /** 启动动画循环 */
  start(): void {
    if (this.animationId !== null) return;
    this.animationId = requestAnimationFrame(this.render);
  }

  /** 停止动画循环 */
  stop(): void {
    if (this.animationId === null) return;
    cancelAnimationFrame(this.animationId);
    this.animationId = null;
  }

  /** 销毁实例，释放所有资源 */
  destroy(): void {
    this.stop();
    this.resizeObserver.disconnect();
    if (this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}
