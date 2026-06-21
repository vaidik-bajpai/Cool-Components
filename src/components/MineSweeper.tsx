import { useEffect, useRef } from "react";

const CELL_SIDE_LENGTH = 70;
const TOTAL_MINES = 100;
const FONT_STYLE = "32px monospace";
const FPS = 5;
const NEXT_FRAME = 1000 / FPS;
const RANDOM_CHARS = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

interface Point {
    x: number;
    y: number;
}

interface Cell {
    char: string;
    charX: number;
    charY: number;
    cellX: number;
    cellY: number;
}

class Grid {
    rows: number;
    cols: number;
    canvasWidth: number;
    canvasHeight: number;
    ctx: CanvasRenderingContext2D;
    cells: Cell[][];

    mouseX: number | null;
    mouseY: number | null;

    constructor(canvasWidth: number, canvasHeight: number, ctx: CanvasRenderingContext2D) {
        this.rows = Math.floor(canvasHeight / CELL_SIDE_LENGTH + 1);
        this.cols = Math.floor(canvasWidth / CELL_SIDE_LENGTH + 1);
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.ctx = ctx;

        this.cells = [];
        this.#populateGrid();
    }

    #populateGrid() {
        const totalCells = this.rows * this.cols;
        let totalMines = TOTAL_MINES;
        this.cells = [];

        for (let i = 0; i < this.rows; i++) {
            const r: Cell[] = [];
            const cellY = i * CELL_SIDE_LENGTH;
            for (let j = 0; j < this.cols; j++) {
                const probality = totalMines / totalCells;
                let char = '';

                const cellX = j * CELL_SIDE_LENGTH;
                if (Math.random() <= probality) {
                    char = RANDOM_CHARS[Math.floor(Math.random() * RANDOM_CHARS.length)];
                    totalMines--;
                }

                const charX = cellX + CELL_SIDE_LENGTH / 2;
                const charY = cellY + CELL_SIDE_LENGTH / 2;

                r.push({ char, charX, charY, cellX, cellY })
            }

            this.cells.push(r);
        }
    }

    #getCenterYForText(char: string, y: number) {
        this.ctx.font = FONT_STYLE;
        const metrics = this.ctx.measureText(char);
        const actualHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;

        return y + actualHeight / 2 - metrics.actualBoundingBoxDescent;
    }

    #drawLine(from: Point, to: Point, color: string = "black") {
        this.ctx.beginPath();
        this.ctx.moveTo(from.x, from.y);
        this.ctx.lineTo(to.x, to.y);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    #drawRect(x: number, y: number, w: number, h: number, fillStyle = "black") {
        this.ctx.fillStyle = fillStyle;
        this.ctx.strokeRect(x, y, w, h);
    }

    #drawCell(x: number, y: number, fillStyle = "black") {
        this.#drawRect(x, y, CELL_SIDE_LENGTH, CELL_SIDE_LENGTH);
    }

    #drawText(char: string, x: number, y: number) {
        this.ctx.font = FONT_STYLE;
        this.ctx.fillStyle = "black";
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        const correctedY = this.#getCenterYForText("*", y);

        this.ctx.fillText(char, x, correctedY);
    }

    draw() {
        //this.#drawRect(0, 0, this.canvasWidth, this.canvasHeight, "rgba(255, 255, 255, 0.5)");
        // this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        this.#populateGrid();
        this.cells.forEach((row) => {
            row.forEach((cell) => {
                //this.#drawCell(cell.cellX, cell.cellY);
                this.#drawText(cell.char, cell.charX, cell.charY);
            })
        })
    }
}

const MineSweeper = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ctxRef = useRef<CanvasRenderingContext2D>(null);
    const gridRef = useRef<Grid>(null);
    const animationRef = useRef(null);

    const lastTimeRef = useRef<number>(0);
    const timerRef = useRef<number>(0);

    const init = () => {
        if (!canvasRef || !canvasRef.current) return;
        const canvas = canvasRef.current;
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        ctxRef.current = canvas.getContext('2d');

        gridRef.current = new Grid(canvas.width, canvas.height, ctxRef.current);
    }

    const animate = (timestamp: number) => {
        const delta = timestamp - lastTimeRef.current;
        lastTimeRef.current = timestamp;

        console.log(timestamp);

        ctxRef.current.fillStyle = "rgba(255, 255, 255, 0.05)"
        ctxRef.current.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        if (timerRef.current >= NEXT_FRAME) {
            gridRef.current.draw();
            timerRef.current = 0;
        } else {
            timerRef.current += delta;
        }

        animationRef.current = requestAnimationFrame(animate);
    }

    useEffect(() => {
        init();
        animationRef.current = requestAnimationFrame(animate);
        return () => {
            if (animationRef.current !== null) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [])

    return (
        <canvas ref={canvasRef} />
    )
}

export default MineSweeper;