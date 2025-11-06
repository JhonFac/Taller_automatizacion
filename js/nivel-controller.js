// ============================================
// NIVEL-CONTROLLER.JS - Smooth Level Animation Controller
// ============================================

export class NivelController {
  constructor() {
    this.currentLevel = 50;
    this.targetLevel = 50;
    this.onUpdateCallback = null;
    this.animationFrame = null;
    this.isAnimating = false;
  }
  
  setTarget(target) {
    this.targetLevel = Math.max(0, Math.min(100, target));
    if (!this.isAnimating) {
      this.animate();
    }
  }
  
  setOnUpdate(callback) {
    this.onUpdateCallback = callback;
  }
  
  animate() {
    this.isAnimating = true;
    
    const update = () => {
      const diff = this.targetLevel - this.currentLevel;
      const threshold = 0.1;
      
      if (Math.abs(diff) > threshold) {
        // Smooth interpolation
        const speed = 0.1;
        this.currentLevel += diff * speed;
        
        if (this.onUpdateCallback) {
          this.onUpdateCallback(this.currentLevel);
        }
        
        this.animationFrame = requestAnimationFrame(update);
      } else {
        this.currentLevel = this.targetLevel;
        if (this.onUpdateCallback) {
          this.onUpdateCallback(this.currentLevel);
        }
        this.isAnimating = false;
      }
    };
    
    update();
  }
  
  stop() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.isAnimating = false;
    }
  }
}

