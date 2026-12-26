
/* ==========================================
   RICKS ANIMATION TOOLKIT
   2D + 3D Animation Engine
   ========================================== */

class RicksAnimationToolkit {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.mode = "2D";
    this.playing = false;
    this.time = 0;
    this.speed = 1;
    this.zoom = 1;
    this.rotation = 0;
    this.characters = [];
    this.animationFrame = null;
    this.lastTime = 0;

    this.scene = {
      background: "#17243b",
      cameraX: 0,
      cameraY: 0,
      cameraZoom: 1
    };
  }

  // Initialize the animation canvas
  init(canvasId) {
    this.canvas = document.getElementById(canvasId);

    if (!this.canvas) {
      console.error("Ricks Toolkit: Canvas not found!");
      return false;
    }

    this.ctx = this.canvas.getContext("2d");
    this.resize();

    window.addEventListener("resize", () => this.resize());

    this.draw();
    console.log("Ricks Animation Toolkit initialized!");
    return true;
  }

  resize() {
    if (!this.canvas) return;

    const rect = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    this.canvas.width = rect.width * ratio;
    this.canvas.height = rect.height * ratio;

    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  }

  // Create a character
  addCharacter(options = {}) {
    const character = {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now() + Math.random()),

      x: options.x ?? 300,
      y: options.y ?? 250,
      size: options.size ?? 1,
      color: options.color ?? "#f2c18d",
      bodyColor: options.bodyColor ?? "#4f8cff",
      rotation: 0,
      expression: "normal",
      visible: true,
      blink: 0,
      movement: "idle"
    };

    this.characters.push(character);
    this.draw();

    return character;
  }

  // Remove a character
  removeCharacter(id) {
    this.characters = this.characters.filter(
      character => character.id !== id
    );
    this.draw();
  }

  // Change character position
  moveCharacter(id, x, y) {
    const character = this.getCharacter(id);
    if (!character) return;

    character.x = x;
    character.y = y;
    this.draw();
  }

  getCharacter(id) {
    return this.characters.find(character => character.id === id);
  }

  // Change facial expression
  setExpression(id, expression) {
    const character = this.getCharacter(id);
    if (!character) return;

    character.expression = expression;
    this.draw();
  }

  // Set movement preset
  setMovement(id, movement) {
    const character = this.getCharacter(id);
    if (!character) return;

    character.movement = movement;
    this.draw();
  }

  // Set animation speed
  setSpeed(speed) {
    this.speed = Math.max(0.1, Math.min(5, speed));
  }

  // Set camera zoom
  setZoom(zoom) {
    this.zoom = Math.max(0.2, Math.min(4, zoom));
    this.draw();
  }

  // Set camera rotation
  setRotation(degrees) {
    this.rotation = degrees;
    this.draw();
  }

  // Switch between 2D and 3D modes
  setMode(mode) {
    if (!["2D", "3D"].includes(mode)) {
      throw new Error("Mode must be 2D or 3D");
    }

    this.mode = mode;
    this.draw();
  }

  // Start animation
  play() {
    if (this.playing) return;

    this.playing = true;
    this.lastTime = 0;
    this.animate();
  }

  // Pause animation
  pause() {
    this.playing = false;

    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  // Reset animation
  reset() {
    this.pause();
    this.time = 0;
    this.characters.forEach(character => {
      character.rotation = 0;
      character.blink = 0;
    });
    this.draw();
  }

  // Animation loop
  animate(timestamp = 0) {
    if (!this.playing) return;

    const delta = this.lastTime
      ? Math.min((timestamp - this.lastTime) / 1000, 0.05)
      : 0;

    this.lastTime = timestamp;
    this.time += delta * this.speed;

    this.update(delta);
    this.draw();

    this.animationFrame = requestAnimationFrame(
      time => this.animate(time)
    );
  }

  // Update character animations
  update(delta) {
    this.characters.forEach(character => {
      const t = this.time;

      if (character.movement === "idle") {
        character.rotation = Math.sin(t * 2) * 2;
      }

      if (character.movement === "walk") {
        character.rotation = Math.sin(t * 7) * 8;
      }

      if (character.movement === "wave") {
        character.rotation = Math.sin(t * 5) * 12;
      }

      character.blink = Math.max(
        0,
        Math.sin(t * 2.5) > 0.98 ? 1 : 0
      );
    });
  }

  // Draw the complete scene
  draw() {
    if (!this.ctx || !this.canvas) return;

    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = this.scene.background;
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    ctx.translate(width / 2, height / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.translate(-width / 2, -height / 2);

    // Draw subtle grid
    this.drawGrid();

    // Draw characters
    this.characters.forEach(character => {
      if (!character.visible) return;

      if (this.mode === "2D") {
        this.draw2DCharacter(character);
      } else {
        this.draw3DCharacter(character);
      }
    });

    ctx.restore();

    // Mode indicator
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";
    ctx.fillText(
      `${this.mode} MODE  |  ${this.playing ? "PLAYING" : "PAUSED"}`,
      15,
      25
    );
  }

  drawGrid() {
    const ctx = this.ctx;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;

    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  // 2D character renderer
  draw2DCharacter(character) {
    const ctx = this.ctx;
    const { x, y, size, color, bodyColor } = character;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(character.rotation * Math.PI / 180);
    ctx.scale(size, size);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 83, 32, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = "#242a36";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-10, 40);
    ctx.lineTo(-15, 75);
    ctx.moveTo(10, 40);
    ctx.lineTo(15, 75);
    ctx.stroke();

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-21, -3, 42, 52, 12);
    ctx.fill();

    // Arms
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.moveTo(-20, 7);
    ctx.lineTo(-35, 35);
    ctx.moveTo(20, 7);
    ctx.lineTo(35, 35);
    ctx.stroke();

    // Head
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, -24, 23, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#202020";

    if (!character.blink) {
      ctx.beginPath();
      ctx.arc(-8, -27, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -27, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-10, -27, 5, 2);
      ctx.fillRect(6, -27, 5, 2);
    }

    // Expressions
    ctx.strokeStyle = "#51372d";
    ctx.lineWidth = 2;
    ctx.beginPath();

    if (character.expression === "happy") {
      ctx.arc(0, -18, 8, 0.1, Math.PI - 0.1);
    } else if (character.expression === "sad") {
      ctx.arc(0, -8, 8, Math.PI + 0.1, 2 * Math.PI - 0.1);
    } else {
      ctx.moveTo(-5, -13);
      ctx.lineTo(5, -13);
    }

    ctx.stroke();
    ctx.restore();
  }

  // 3D-style renderer using canvas
  // This is a visual 3D-style preview, not a full 3D model engine.
  draw3DCharacter(character) {
    const ctx = this.ctx;
    const { x, y, size, color, bodyColor } = character;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(character.rotation * Math.PI / 180);
    ctx.scale(size, size);

    // Ground shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 85, 40, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs with depth
    ctx.fillStyle = "#252d40";

    ctx.beginPath();
    ctx.moveTo(-15, 35);
    ctx.lineTo(-5, 35);
    ctx.lineTo(-10, 82);
    ctx.lineTo(-22, 82);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(5, 35);
    ctx.lineTo(15, 35);
    ctx.lineTo(22, 82);
    ctx.lineTo(10, 82);
    ctx.closePath();
    ctx.fill();

    // 3D body shading
    const bodyGradient = ctx.createLinearGradient(-25, 0, 25, 0);
    bodyGradient.addColorStop(0, "#243c69");
    bodyGradient.addColorStop(0.5, bodyColor);
    bodyGradient.addColorStop(1, "#172b50");

    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.roundRect(-23, -5, 46, 53, 10);
    ctx.fill();

    // Arms
    ctx.strokeStyle = color;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-20, 5);
    ctx.lineTo(-36, 37);
    ctx.moveTo(20, 5);
    ctx.lineTo(36, 37);
    ctx.stroke();

    // Head shading
    const headGradient = ctx.createRadialGradient(
      -8, -34, 3, 0, -24, 25
    );

    headGradient.addColorStop(0, "#fff0d8");
    headGradient.addColorStop(1, color);

    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.arc(0, -25, 24, 0, Math.PI * 2);
    ctx.fill();

    // Face
    ctx.fillStyle = "#222";

    if (!character.blink) {
      ctx.beginPath();
      ctx.arc(-8, -28, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -28, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#593d32";
    ctx.lineWidth = 2;
    ctx.beginPath();

    if (character.expression === "happy") {
      ctx.arc(0, -18, 8, 0.1, Math.PI - 0.1);
    } else if (character.expression === "sad") {
      ctx.arc(0, -8, 8, Math.PI + 0.1, 2 * Math.PI - 0.1);
    } else {
      ctx.moveTo(-5, -13);
      ctx.lineTo(5, -13);
    }

    ctx.stroke();
    ctx.restore();
  }

  // Export scene as an image
  exportImage() {
    if (!this.canvas) return;

    const link = document.createElement("a");
    link.download = "ricks-animation-scene.png";
    link.href = this.canvas.toDataURL("image/png");
    link.click();
  }

  // Export scene data
  exportScene() {
    return JSON.stringify({
      mode: this.mode,
      speed: this.speed,
      zoom: this.zoom,
      rotation: this.rotation,
      scene: this.scene,
      characters: this.characters
    }, null, 2);
  }

  // Import scene data
  importScene(json) {
    try {
      const data = typeof json === "string"
        ? JSON.parse(json)
        : json;

      this.mode = data.mode === "3D" ? "3D" : "2D";
      this.speed = data.speed ?? 1;
      this.zoom = data.zoom ?? 1;
      this.rotation = data.rotation ?? 0;
      this.scene = { ...this.scene, ...data.scene };
      this.characters = Array.isArray(data.characters)
        ? data.characters
        : [];

      this.draw();
      return true;
    } catch (error) {
      console.error("Could not import scene:", error);
      return false;
    }
  }
}

// Create a global toolkit instance
window.RicksAnimationToolkit = RicksAnimationToolkit;
window.ricksAnimation = new RicksAnimationToolkit();
