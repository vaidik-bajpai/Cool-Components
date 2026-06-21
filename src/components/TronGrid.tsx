import { useEffect, useRef } from "react";

interface Cell {
    isOccupied: boolean;
}

interface Point {
    x: number;
    y: number;
}

interface Track {
    points: Point[];
    isKilled: boolean;
    killedAt: number;
}

interface Particle {
    x: number;
    y: number;
    xVelocity: number;
    yVelocity: number;
    radius: number;
    life: number;
    decay: number;
}

type Direction = "up" | "down" | "left" | "right";

const DIRECTIONS: Record<Direction, { dx: number; dy: number }> = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 },
};

const TRAIL_COLORS = [
    { r: 74, g: 127, b: 247 },   // original blue
    { r: 226, g: 83, b: 39 },    // original orange/red
    { r: 46, g: 184, b: 114 },   // original green
    { r: 152, g: 78, b: 220 },   // original purple
];

class Trail {
    x: number;
    y: number;
    rows: number;
    cols: number;
    isDying: boolean;
    dir: "up" | "down" | "left" | "right";
    trail: Track;
    turnInterval: number;
    turnTimer: number;
    lastTime: number;
    color: number;
    explosion: Explosion;

    moveInterval: number;
    moveTimer: number;
    brightness: number;


    constructor(rows: number, cols: number) {
        this.#restore(rows, cols)
    }

    #restore(rows: number, cols: number) {
        const side = Math.floor(Math.random() * 4);

        if (side === 0) {
            // top
            this.x = Math.floor(Math.random() * cols);
            this.y = 0;
            this.dir = "down";
        } else if (side === 1) {
            // right
            this.x = cols - 1;
            this.y = Math.floor(Math.random() * rows);
            this.dir = "left";
        } else if (side === 2) {
            // bottom
            this.x = Math.floor(Math.random() * cols);
            this.y = rows - 1;
            this.dir = "up";
        } else {
            // left
            this.x = 0;
            this.y = Math.floor(Math.random() * rows);
            this.dir = "right";
        }
        this.trail = {
            points: [] as Point[],
            isKilled: false,
            killedAt: null
        };
        this.turnInterval = 40 + Math.floor(Math.random() * 20);
        this.turnTimer = 0;
        this.lastTime = 0;
        this.isDying = false;
        this.rows = rows;
        this.cols = cols;
        this.explosion = null;

        const fps = 10 + Math.random() * 5

        this.moveInterval = 1000 / fps;
        this.moveTimer = 0;
        this.color = Math.floor(Math.random() * TRAIL_COLORS.length);
        this.brightness = 0.5 + Math.random() * 0.35;
    }

    drawHead(ctx: CanvasRenderingContext2D, deathAlpha = 1) {
        const color = TRAIL_COLORS[this.color];
        const cellSize = 3;
        const x = this.x * cellSize + cellSize / 2;
        const y = this.y * cellSize + cellSize / 2;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.15 * deathAlpha})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.35 * deathAlpha})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.95 * deathAlpha})`;
        ctx.fill();
    }

    shouldMove(delta: number) {
        this.moveTimer += delta;

        if (this.moveTimer >= this.moveInterval) {
            this.moveTimer -= this.moveInterval;
            return true;
        }

        return false;
    }

    // #performTurn() {
    //     if (this.dir === "left" || this.dir === "right") {
    //         if (Math.random() > 0.5) this.dir = "up";
    //         else this.dir = "down";
    //     } else {
    //         if (Math.random() > 0.5) this.dir = "left";
    //         else this.dir = "right";
    //     }
    // }

    // draw(ctx: CanvasRenderingContext2D) {
    //     this.trail.points.push({ x: this.x, y: this.y });

    //     const color = TRAIL_COLORS[this.color];
    //     const cellSize = 3;
    //     const dotSize = 1.2;

    //     this.trail.points.forEach((point, index) => {
    //         const progress = index / Math.max(1, this.trail.points.length - 1);

    //         // very faint at the tail, brighter near the moving head
    //         const alpha = color.alpha * progress * progress;

    //         ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;

    //         ctx.fillRect(
    //             point.x * cellSize + (cellSize - dotSize) / 2,
    //             point.y * cellSize + (cellSize - dotSize) / 2,
    //             dotSize,
    //             dotSize
    //         );
    //     });
    // }

    draw(ctx: CanvasRenderingContext2D) {
        this.trail.points.push({ x: this.x, y: this.y });
        this.drawTrailPath(ctx);
    }

    drawTrailPath(ctx: CanvasRenderingContext2D, deathAlpha = 1) {
        const points = this.trail.points;
        if (points.length < 2) return;

        const color = TRAIL_COLORS[this.color];
        const cellSize = 3;
        const brightness = this.brightness * deathAlpha;

        if (brightness <= 0.01) return;

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const headTailLength = 8;
        const steadyEnd = this.trail.isKilled
            ? points.length
            : Math.max(1, points.length - headTailLength);

        // 1. Main body: consistent faint trail
        if (steadyEnd > 1) {
            ctx.beginPath();

            for (let i = 1; i < steadyEnd; i++) {
                const prev = points[i - 1];
                const curr = points[i];

                ctx.moveTo(
                    prev.x * cellSize + cellSize / 2,
                    prev.y * cellSize + cellSize / 2
                );

                ctx.lineTo(
                    curr.x * cellSize + cellSize / 2,
                    curr.y * cellSize + cellSize / 2
                );
            }

            ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${brightness * 0.12})`;
            ctx.lineWidth = 4.2;
            ctx.stroke();

            ctx.beginPath();

            for (let i = 1; i < steadyEnd; i++) {
                const prev = points[i - 1];
                const curr = points[i];

                ctx.moveTo(
                    prev.x * cellSize + cellSize / 2,
                    prev.y * cellSize + cellSize / 2
                );

                ctx.lineTo(
                    curr.x * cellSize + cellSize / 2,
                    curr.y * cellSize + cellSize / 2
                );
            }

            ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${brightness * 0.7})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        // 2. Last few segments: brighter moving tail near the head
        for (let i = steadyEnd; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];

            const localProgress =
                (i - steadyEnd + 1) / Math.max(1, points.length - steadyEnd);

            const pulse = brightness + (1 - brightness) * localProgress * localProgress;
            const lineWidth = 1.2 + 0.6 * localProgress;

            const x1 = prev.x * cellSize + cellSize / 2;
            const y1 = prev.y * cellSize + cellSize / 2;
            const x2 = curr.x * cellSize + cellSize / 2;
            const y2 = curr.y * cellSize + cellSize / 2;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${pulse * 0.12})`;
            ctx.lineWidth = lineWidth + 3;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${pulse * 0.7})`;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }

        if (!this.trail.isKilled) {
            this.drawHead(ctx, deathAlpha);
        }
    }

    // kill(currentTime: number, ctx: CanvasRenderingContext2D, cleanup: (trail: Track) => void) {
    //     this.trail.isKilled = true;
    //     if (this.trail.killedAt === null) {
    //         this.trail.killedAt = currentTime;
    //         this.explosion = new Explosion(
    //             20,
    //             this.x * 3 + 1.5,
    //             this.y * 3 + 1.5,
    //             TRAIL_COLORS[this.color]
    //         );
    //     }

    //     const timeElapsed = currentTime - this.trail.killedAt;
    //     const fadeDuration = 3000;
    //     const alpha = Math.max(0, 1 - timeElapsed / fadeDuration);

    //     this.trail.points.forEach((point, index) => {
    //         const color = TRAIL_COLORS[this.color];

    //         const progress = index / Math.max(1, this.trail.points.length - 1);
    //         const positionAlpha = progress * progress;

    //         const finalAlpha = color.alpha * positionAlpha * alpha;

    //         ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${finalAlpha})`;

    //         ctx.fillRect(
    //             point.x * 3 + 0.9,
    //             point.y * 3 + 0.9,
    //             1.2,
    //             1.2
    //         );
    //     });

    //     if (this.explosion) {
    //         this.explosion.draw(ctx);
    //     }

    //     if (timeElapsed >= 3000) {
    //         cleanup(this.trail);
    //         this.#restore(this.rows, this.cols);
    //     }
    // }

    kill(currentTime: number, ctx: CanvasRenderingContext2D, cleanup: (trail: Track) => void) {
        this.trail.isKilled = true;

        // This must happen only once, on the first death frame
        if (this.trail.killedAt === null) {
            this.trail.killedAt = currentTime;

            this.explosion = new Explosion(
                20,
                this.x * 3 + 1.5,
                this.y * 3 + 1.5,
                TRAIL_COLORS[this.color],
            );
        }

        const timeElapsed = currentTime - this.trail.killedAt;
        const fadeDuration = 3000;
        const alpha = Math.max(0, 1 - timeElapsed / fadeDuration);

        this.drawTrailPath(ctx, alpha);

        if (this.explosion) {
            this.explosion.draw(ctx);
        }

        if (timeElapsed >= fadeDuration) {
            cleanup(this.trail);
            this.#restore(this.rows, this.cols);
        }
    }

    maybeTurn(grid: Grid) {
        const FORWARD_SCAN_DISTANCE = 12;
        const TURN_SCAN_DISTANCE = 17;
        const RANDOM_TURN_CHANCE = 0.3;

        if (grid.scanAhead(this.x, this.y, this.dir, FORWARD_SCAN_DISTANCE)) {
            const safeDirection = grid.findSafeTurn(this, TURN_SCAN_DISTANCE);

            if (safeDirection) {
                this.dir = safeDirection;
                this.turnTimer = 0;
                this.turnInterval = 40 + Math.floor(Math.random() * 20);
            }

            return;
        }

        this.turnTimer++;

        if (this.turnTimer >= this.turnInterval) {
            this.turnTimer = 0;
            this.turnInterval = 40 + Math.floor(Math.random() * 20);

            if (Math.random() < RANDOM_TURN_CHANCE) {
                const safeDirection = grid.findSafeTurn(this, TURN_SCAN_DISTANCE);

                if (safeDirection) {
                    this.dir = safeDirection;
                }
            }
        }
    }

    getNextPosition() {
        const { dx, dy } = DIRECTIONS[this.dir];

        return {
            x: this.x + dx,
            y: this.y + dy,
        };
    }

    moveTo(x: number, y: number) {
        this.x = x;
        this.y = y;
    }
}

class Grid {
    cols: number;
    rows: number;
    cells: Cell[][];
    canvasWidth: number;
    canvasHeight: number;

    constructor(canvasWidth: number, canvasHeight: number) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        this.cols = Math.floor(canvasWidth / 3);
        this.rows = Math.floor(canvasHeight / 3);

        this.cells = [];
        for (let i = 0; i < this.rows; i++) {
            let c: Cell[] = [];
            for (let j = 0; j < this.cols; j++) {
                c.push({
                    isOccupied: false,
                })
            }

            this.cells.push(c);
        }

        console.log(`row: ${this.rows}, cols: ${this.cols}`)
    }

    isInside(x: number, y: number) {
        return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
    }

    isOccupied(x: number, y: number) {
        if (!this.isInside(x, y)) return true;
        return this.cells[y][x].isOccupied;
    }

    scanAhead(x: number, y: number, direction: Direction, distance: number) {
        const { dx, dy } = DIRECTIONS[direction];

        for (let step = 1; step <= distance; step++) {
            const nextX = x + dx * step;
            const nextY = y + dy * step;

            if (!this.isInside(nextX, nextY)) {
                return true;
            }

            if (this.cells[nextY][nextX].isOccupied) {
                return true;
            }
        }

        return false;
    }

    findSafeTurn(trail: Trail, scanDistance: number): Direction | null {
        const turnOptions: Direction[] =
            trail.dir === "up" || trail.dir === "down"
                ? ["left", "right"]
                : ["up", "down"];

        if (Math.random() > 0.5) {
            turnOptions.reverse();
        }

        for (const direction of turnOptions) {
            const blocked = this.scanAhead(
                trail.x,
                trail.y,
                direction,
                scanDistance
            );

            if (!blocked) {
                return direction;
            }
        }

        return null;
    }
}

class Explosion {
    particles: Particle[];
    color: { r: number; g: number; b: number };

    constructor(
        particleCount: number,
        _x: number,
        _y: number,
        color: { r: number; g: number; b: number }
    ) {
        this.color = color;
        this.particles = [];

        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 2;

            this.particles.push({
                x: _x,
                y: _y,
                xVelocity: Math.cos(angle) * speed,
                yVelocity: Math.sin(angle) * speed,
                radius: 0.5 + Math.random() * 1.2,
                life: 1,
                decay: 0.025,
            });
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        this.particles.forEach((p) => {
            p.x += p.xVelocity;
            p.y += p.yVelocity;

            p.xVelocity *= 0.96;
            p.yVelocity *= 0.96;

            p.life -= p.decay;

            if (p.life <= 0) return;

            ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${p.life * 0.6})`;
            ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
        });

        this.particles = this.particles.filter((p) => p.life > 0);
    }
}

const TronGrid = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);
    const cellsRef = useRef<Grid>(null);
    const trailsRef = useRef<Trail[]>([]);
    const animationFrameRef = useRef(null);
    const lastTimeRef = useRef<number>(0);


    const drawCells = (ctx: CanvasRenderingContext2D) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const GRID_SIZE = 90;

        // original-like background
        ctx.fillStyle = "rgb(244, 244, 244)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "rgba(25, 24, 24, 0.08)";
        ctx.lineWidth = 0.5;

        const cols = Math.ceil(canvas.width / GRID_SIZE);
        const rows = Math.ceil(canvas.height / GRID_SIZE);

        for (let col = 0; col <= cols; col++) {
            const x = col * GRID_SIZE;

            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }

        for (let row = 0; row <= rows; row++) {
            const y = row * GRID_SIZE;

            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    };
    const init = () => {
        if (!canvasRef || !canvasRef.current) {
            return;
        }

        const canvas = canvasRef.current;
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;

        ctxRef.current = canvas.getContext('2d');

        cellsRef.current = new Grid(canvasRef.current.width, canvasRef.current.height);
        drawCells(ctxRef.current);
        trailsRef.current = [];


    }

    const create = () => {
        for (let i = 0; i < 10; i++) {
            trailsRef.current.push(new Trail(cellsRef.current.rows, cellsRef.current.cols));
        }
    }

    const animate = (timestamp: number) => {
        const grid = cellsRef.current;
        const ctx = ctxRef.current;
        const canvas = canvasRef.current;

        if (!grid || !ctx || !canvas) return;

        if (lastTimeRef.current === 0) {
            lastTimeRef.current = timestamp;
        }

        const delta = timestamp - lastTimeRef.current;
        lastTimeRef.current = timestamp;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawCells(ctxRef.current);
        trailsRef.current.forEach((trail) => {
            if (trail.trail.isKilled) {
                trail.kill(timestamp, ctx, cleanup);
                return;
            }

            if (!trail.shouldMove(delta)) {
                trail.drawTrailPath(ctx);
                return;
            }

            trail.maybeTurn(grid);

            const next = trail.getNextPosition();

            if (!grid.isInside(next.x, next.y) || grid.isOccupied(next.x, next.y)) {
                const safeDirection = grid.findSafeTurn(trail, 17);

                if (safeDirection) {
                    trail.dir = safeDirection;
                } else {
                    trail.kill(timestamp, ctx, cleanup);
                    return;
                }
            }

            const finalNext = trail.getNextPosition();

            if (!grid.isInside(finalNext.x, finalNext.y) || grid.isOccupied(finalNext.x, finalNext.y)) {
                trail.kill(timestamp, ctx, cleanup);
                return;
            }

            trail.moveTo(finalNext.x, finalNext.y);
            grid.cells[trail.y][trail.x].isOccupied = true;
            trail.draw(ctx);
        });

        animationFrameRef.current = requestAnimationFrame(animate);
    };

    const cleanup = (t: Track) => {
        const grid = cellsRef.current;
        t.points.forEach((point) => {
            grid.cells[point.y][point.x].isOccupied = false;
        })
    }

    useEffect(() => {
        init();
        create();
        animationFrameRef.current = requestAnimationFrame(animate);
        return () => {
            if (animationFrameRef.current !== null) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [])
    return (
        <div className="relative w-full h-full overflow-hidden shadow-[inset_0_0_100px_rgba(255,255,255,0.1)]">
            <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
    )
}

export default TronGrid;