// Three.js CDN would be loaded via HTML script tag
// For now, create a canvas-based voxel renderer

class VoxelGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    // Game state
    this.player = {
      x: 0,
      y: 0,
      z: 5,
      vx: 0,
      vy: 0,
      vz: 0,
      rotX: 0,
      rotY: 0
    };

    // Input handling
    this.keys = {};
    this.setupControls();

    // Game world
    this.chunks = new Map();
    this.generateTerrain();

    // Timing
    this.lastTime = Date.now();
    this.frameCount = 0;
    this.fps = 0;

    // Start game loop
    this.gameLoop();
  }

  setupControls() {
    window.addEventListener('keydown', (e) => this.keys[e.key] = true);
    window.addEventListener('keyup', (e) => this.keys[e.key] = false);
    
    this.canvas.addEventListener('click', () => this.placeBlock());
    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.destroyBlock();
    });
  }

  generateTerrain() {
    // Simple terrain generation with blocks
    for (let x = -10; x < 10; x++) {
      for (let z = -10; z < 10; z++) {
        for (let y = 0; y < 3; y++) {
          const key = `${x},${y},${z}`;
          this.chunks.set(key, { x, y, z, type: 'stone' });
        }
      }
    }
  }

  updatePlayer(deltaTime) {
    const moveSpeed = 0.1;
    const rotSpeed = 0.05;

    // Movement
    if (this.keys['w'] || this.keys['W']) {
      this.player.vx += Math.cos(this.player.rotY) * moveSpeed;
      this.player.vz += Math.sin(this.player.rotY) * moveSpeed;
    }
    if (this.keys['s'] || this.keys['S']) {
      this.player.vx -= Math.cos(this.player.rotY) * moveSpeed;
      this.player.vz -= Math.sin(this.player.rotY) * moveSpeed;
    }
    if (this.keys['a'] || this.keys['A']) {
      this.player.vx += Math.cos(this.player.rotY - Math.PI / 2) * moveSpeed;
      this.player.vz += Math.sin(this.player.rotY - Math.PI / 2) * moveSpeed;
    }
    if (this.keys['d'] || this.keys['D']) {
      this.player.vx += Math.cos(this.player.rotY + Math.PI / 2) * moveSpeed;
      this.player.vz += Math.sin(this.player.rotY + Math.PI / 2) * moveSpeed;
    }

    // Apply friction
    this.player.vx *= 0.9;
    this.player.vz *= 0.9;

    // Update position
    this.player.x += this.player.vx;
    this.player.z += this.player.vz;

    // Update UI
    document.getElementById('pos').textContent = 
      `${this.player.x.toFixed(1)}, ${this.player.y.toFixed(1)}, ${this.player.z.toFixed(1)}`;
  }

  placeBlock() {
    const blockX = Math.round(this.player.x + Math.cos(this.player.rotY) * 2);
    const blockZ = Math.round(this.player.z + Math.sin(this.player.rotY) * 2);
    const key = `${blockX},1,${blockZ}`;
    this.chunks.set(key, { x: blockX, y: 1, z: blockZ, type: 'wood' });
  }

  destroyBlock() {
    const blockX = Math.round(this.player.x + Math.cos(this.player.rotY) * 2);
    const blockZ = Math.round(this.player.z + Math.sin(this.player.rotY) * 2);
    const key = `${blockX},1,${blockZ}`;
    this.chunks.delete(key);
  }

  render() {
    // Clear canvas with sky color
    const timeOfDay = (Date.now() % 20000) / 20000;
    const brightness = Math.sin(timeOfDay * Math.PI) * 0.5 + 0.5;
    const skyColor = `rgb(${135 * brightness}, ${206 * brightness}, ${235 * brightness})`;
    this.ctx.fillStyle = skyColor;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Simple 2D isometric view
    this.ctx.fillStyle = '#8B4513';
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 1;

    for (const [key, block] of this.chunks) {
      const screenX = (block.x - block.z) * 10 + this.width / 2;
      const screenY = (block.y - (block.x + block.z) * 0.5) * 10 + this.height / 2;

      if (screenX > -50 && screenX < this.width + 50 && screenY > -50 && screenY < this.height + 50) {
        // Draw isometric block
        this.ctx.fillStyle = block.type === 'wood' ? '#D2691E' : '#808080';
        this.ctx.fillRect(screenX - 5, screenY - 5, 10, 10);
        this.ctx.strokeRect(screenX - 5, screenY - 5, 10, 10);
      }
    }

    // Draw crosshair
    this.ctx.strokeStyle = '#FFF';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(this.width / 2 - 10, this.height / 2);
    this.ctx.lineTo(this.width / 2 + 10, this.height / 2);
    this.ctx.moveTo(this.width / 2, this.height / 2 - 10);
    this.ctx.lineTo(this.width / 2, this.height / 2 + 10);
    this.ctx.stroke();
  }

  gameLoop = () => {
    const now = Date.now();
    const deltaTime = (now - this.lastTime) / 1000;
    this.lastTime = now;

    this.updatePlayer(deltaTime);
    this.render();

    // FPS counter
    this.frameCount++;
    if (now % 1000 < 16) {
      this.fps = this.frameCount;
      document.getElementById('fps').textContent = this.fps;
      this.frameCount = 0;
    }

    requestAnimationFrame(this.gameLoop);
  }
}

// Start game when page loads
window.addEventListener('load', () => {
  new VoxelGame();
});