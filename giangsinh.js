
const screenCanvas = document.getElementById('christmas');
const display = screenCanvas.getContext('2d');

const W = 720, H = 800;
const CW = 6, CH = 8;
const COLS = 120, ROWS = 100;

const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;

const ctx = canvas.getContext('2d');

const scene = document.createElement('canvas');
scene.width = W;
scene.height = H;

const g = scene.getContext('2d');

const sample = document.createElement('canvas');
sample.width = COLS;
sample.height = ROWS;

const sctx = sample.getContext('2d', {
    willReadFrequently: true
});

const glyphs = ' .:-=+*#%@'.slice(1);

const colors = [
    '#ff395d',
    '#56ffae',
    '#65caff',
    '#ffe477',
    '#e78dff'
];

let lights = [];

// =========================================
// THỜI GIAN ANIMATION V7
// =========================================

const TRACE = 3;
const FILL = 5.2;
const ORBIT = 11.5;
const FLIGHT = 13.1;
const WAVE = 17;

const EYES = WAVE + .2;
const HEARTS = WAVE + 1.4;
const TITLE = WAVE + 1.9;

const clamp = n => Math.max(0, Math.min(1, n));

const smooth = n => {
    n = clamp(n);
    return n * n * (3 - 2 * n);
};

const random = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

// =========================================
// HÀM VẼ CƠ BẢN
// =========================================

function ellipse(x, y, rx, ry, color) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
}

function line(x1, y1, x2, y2, color, width = 2) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.stroke();
}

function path(d, fill, stroke, width = 2) {
    const p = new Path2D(d);

    if (fill) {
        g.fillStyle = fill;
        g.fill(p);
    }

    if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.lineJoin = 'round';
        g.stroke(p);
    }
}

function heart(x, y, size, color) {
    g.save();
    g.translate(x, y);
    g.scale(size / 30, size / 30);

    path(
        'M 0 8 C -28 -10 -13 -28 0 -15 ' +
        'C 13 -28 28 -10 0 8 Z',
        color
    );

    g.restore();
}

function bulb(x, y, color, power = 1) {
    g.save();

    const opacity = g.globalAlpha;

    g.globalAlpha *= power;

    ellipse(x, y, 5, 8, color);
    ellipse(x - 1, y - 2, 2, 3, '#ffffff');

    g.restore();

    lights.push({
        x, y, color,
        power: power * opacity
    });
}

// =========================================
// TUYẾT RƠI
// =========================================

const snow = Array.from({ length: 110 }, (_, i) => ({
    x: random(i + 1) * W,
    y: random(i + 200) * H,
    speed: 12 + random(i + 400) * 35,
    size: 1 + random(i + 600) * 2
}));

function drawSnow(t, front = false) {

    snow.forEach((p, i) => {

        if ((i % 3 === 0) !== front) return;

        ellipse(
            p.x + Math.sin(t + i) * 10,
            (p.y + t * p.speed) % H,
            p.size,
            p.size,
            front ? '#b8c9dd' : '#596479'
        );
    });
}

// =========================================
// NHỮNG NGÔI NHÀ NGOÀI CỬA SỔ
// =========================================

function drawWindowBuildings(t) {

    g.save();

    g.beginPath();
    g.rect(34, 45, 335, 490);
    g.clip();

    // Các tòa nhà phía xa

    for (let i = 0; i < 9; i++) {

        const x = 35 + i * 37;
        const h = 75 + random(i + 700) * 150;
        const y = 535 - h;
        const w = 34;

        g.fillStyle = i % 2
            ? '#272b3d'
            : '#313040';

        g.fillRect(x, y, w, h);

        g.strokeStyle = '#646070';
        g.lineWidth = 2;
        g.strokeRect(x, y, w, h);

        // Mái nhà

        if (i % 3 === 0) {

            path(
                `M ${x - 3} ${y}
                 L ${x + 17} ${y - 17}
                 L ${x + w + 3} ${y} Z`,

                '#343040',
                '#82716c',
                2.5
            );

        } else {

            line(
                x - 2, y,
                x + w + 2, y,
                '#857467', 3
            );
        }

        // Cửa sổ các tầng

        for (let j = 0; j < 6; j++) {

            for (let k = 0; k < 2; k++) {

                const wx = x + 5 + k * 15;
                const wy = y + 12 + j * 21;

                if (wy + 10 > 532) continue;

                g.fillStyle = '#494653';

                g.fillRect(
                    wx - 1,
                    wy - 1,
                    10, 13
                );

                g.fillStyle =
                    random(i * 100 + j * 10 + k) > .35
                    ? '#d2ae65'
                    : '#192133';

                g.fillRect(wx, wy, 8, 10);

                line(
                    wx + 4, wy,
                    wx + 4, wy + 10,
                    '#625344', 1.3
                );

                line(
                    wx, wy + 5,
                    wx + 8, wy + 5,
                    '#625344', 1.3
                );
            }
        }
    }

    // Các tòa nhà phía gần

    for (let i = 0; i < 4; i++) {

        const x = 58 + i * 72;
        const h = 130 + random(i + 2000) * 95;
        const y = 535 - h;
        const w = 44;

        g.fillStyle = '#242b3b';
        g.fillRect(x, y, w, h);

        g.strokeStyle = '#756c76';
        g.lineWidth = 2.8;
        g.strokeRect(x, y, w, h);

        line(
            x - 3, y,
            x + w + 3, y,
            '#a08b75', 3
        );

        line(
            x + 3, y + 4,
            x + 3, 535,
            '#4c5261', 2
        );

        // Mái nhà và ống khói

        if (i % 2 === 0) {

            path(
                `M ${x - 3} ${y}
                 L ${x + w / 2} ${y - 21}
                 L ${x + w + 3} ${y} Z`,

                '#34333c',
                '#88776a',
                3
            );

            g.fillStyle = '#67535a';

            g.fillRect(
                x + w - 9,
                y - 21,
                5, 15
            );
        }

        // Cửa kính và ánh đèn

        for (let j = 0; j < 7; j++) {

            for (let k = 0; k < 2; k++) {

                const wx = x + 7 + k * 17;
                const wy = y + 13 + j * 24;

                if (wy + 13 > 530) continue;

                g.fillStyle = '#635a60';

                g.fillRect(
                    wx - 2,
                    wy - 2,
                    14, 16
                );

                g.fillStyle =
                    random(i * 90 + j * 11 + k * 3) > .28
                    ? '#edca79'
                    : '#172335';

                g.fillRect(wx, wy, 10, 12);

                line(
                    wx + 5, wy,
                    wx + 5, wy + 12,
                    '#796445', 1.7
                );

                line(
                    wx, wy + 6,
                    wx + 10, wy + 6,
                    '#796445', 1.7
                );

                line(
                    wx - 2, wy + 13,
                    wx + 12, wy + 13,
                    '#a18b73', 2
                );
            }
        }

        // Ban công

        for (
            let yy = y + 32;
            yy < 535;
            yy += 48
        ) {

            line(
                x, yy,
                x + w, yy,
                '#5c5865', 2
            );

            line(
                x + 4, yy + 4,
                x + w - 4, yy + 4,
                '#424957', 1.5
            );
        }
    }

    // Những đốm sáng thành phố

    for (let i = 0; i < 24; i++) {

        const x = 48 + random(i + 5000) * 300;
        const y = 130 + random(i + 5100) * 360;

        const a = .15 + .25 *
            ((Math.sin(t * 2.2 + i) + 1) / 2);

        ellipse(
            x, y, 1, 1,
            `rgba(255,215,140,${a})`
        );
    }

    g.restore();
}

// =========================================
// TUYẾT TRẮNG XEN XANH BIỂN NHẠT
// =========================================

const windowSnow = Array.from(
    { length: 68 },
    (_, i) => ({

        x: random(16000 + i) * 335,

        y: random(16100 + i) * 490,

        speed: 13 + random(16200 + i) * 23,

        size: 1.6 + random(16300 + i) * 1.7,

        phase: random(16400 + i) * Math.PI * 2,

        color: [
            '#f4faff',
            '#ffffff',
            '#a9dfff',
            '#d1eaff',
            '#c6d9fa'
        ][i % 5]
    })
);

function drawWindowSnow(t) {

    g.save();

    g.beginPath();
    g.rect(34, 45, 335, 490);
    g.clip();

    windowSnow.forEach((p, i) => {

        const x = 34 + (
            (
                p.x +
                Math.sin(t * .65 + p.phase) * 9 +
                335
            ) % 335
        );

        const y = 45 + (
            (p.y + t * p.speed) % 490
        );

        g.globalAlpha =
            .60 + .32 *
            (1 + Math.sin(t * 1.1 + p.phase)) / 2;

        ellipse(
            x, y,
            p.size,
            p.size,
            p.color
        );

        if (i % 9 === 0) {

            line(
                x - 4, y,
                x + 4, y,
                p.color, 1.3
            );

            line(
                x, y - 4,
                x, y + 4,
                p.color, 1.3
            );
        }
    });

    g.restore();
}

// =========================================
// CĂN PHÒNG
// =========================================

function drawRoom(t) {

    const bg = g.createLinearGradient(0, 0, W, H);

    bg.addColorStop(0, '#14121c');
    bg.addColorStop(1, '#08070a');

    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Cửa sổ

    g.fillStyle = '#432b20';
    g.fillRect(24, 35, 355, 510);

    g.fillStyle = '#07101e';
    g.fillRect(34, 45, 335, 490);

    // Mặt trăng

    ellipse(270, 96, 22, 22, '#e4d8a6');
    ellipse(280, 87, 18, 19, '#07101e');

    // Những ngôi sao

    for (let i = 0; i < 115; i++) {

        let x = 40 + random(i + 900) * 320;
        let y = 50 + random(i + 1200) * 460;
        let a = .25 + Math.sin(t * 2 + i) * .18;

        ellipse(
            x, y, 1.4, 1.4,
            `rgba(190,210,255,${a})`
        );
    }

    drawWindowBuildings(t);
    drawSnow(t);
    drawWindowSnow(t);

    // Phản chiếu ánh sáng trên kính

    g.save();

    g.globalAlpha *= .08;

    path(
        'M 55 55 L 85 55 L 170 300 L 140 300 Z',
        '#c7d5f9'
    );

    path(
        'M 180 55 L 205 55 L 290 330 L 265 330 Z',
        '#c7d5f9'
    );

    g.restore();

    // Khung cửa sổ

    line(205, 40, 205, 540, '#5d3b27', 9);
    line(30, 290, 374, 290, '#5d3b27', 9);
    line(20, 547, 390, 547, '#93633e', 7);

    // Sàn gỗ

    g.fillStyle = '#251715';
    g.fillRect(0, 680, W, 120);

    for (let i = 0; i < 10; i++) {

        line(
            i * 90, 680,
            i * 110 - 80, 800,
            '#4b3022', 2
        );
    }
}

// =========================================
// CÂY THÔNG NOEL
// =========================================

function drawTree(t) {

    g.fillStyle = '#5e3920';
    g.fillRect(548, 600, 28, 130);

    // Các tầng lá thông

    for (let i = 0; i < 7; i++) {

        let top = 140 + i * 67;
        let width = 42 + i * 16;

        path(
            `M 562 ${top}
             L ${562 - width} ${top + 150}
             Q 562 ${top + 115}
               ${562 + width} ${top + 150} Z`,

            i % 2 ? '#163f27' : '#1d4d2c'
        );
    }

    // Chi tiết nhánh lá

    for (let i = 0; i < 650; i++) {

        let y = 170 + random(i + 2000) * 480;
        let width = (y - 110) * .25;

        let x = 562 +
            (random(i + 2700) - .5) * width * 2;

        line(
            x, y,
            x + 7, y + 4,
            i % 2 ? '#38683a' : '#243f24',
            2
        );
    }

    // Dây trang trí

    for (let i = 0; i < 5; i++) {

        let y = 270 + i * 76;
        let width = 38 + i * 17;

        g.beginPath();
        g.moveTo(562 - width, y);

        g.quadraticCurveTo(
            562, y + 45,
            562 + width, y
        );

        g.strokeStyle = '#9f783d';
        g.lineWidth = 2;
        g.stroke();
    }

    // Quả châu

    for (let i = 0; i < 22; i++) {

        let y = 235 + random(i + 4000) * 405;
        let width = (y - 140) * .22;

        let x = 562 +
            (random(i + 4300) - .5) * width * 2;

        let r = 7 + random(i + 4800) * 8;

        ellipse(
            x, y, r, r,
            i % 3 === 0 ? '#e9b341' : '#bc2738'
        );

        line(
            x - r * .7, y,
            x + r * .7, y,
            '#ffb570', 2
        );
    }

    // Đèn nhấp nháy

    for (let i = 0; i < 95; i++) {

        let y = 185 + random(i + 5000) * 480;
        let width = (y - 130) * .24;

        let x = 562 +
            (random(i + 5300) - .5) * width * 2;

        let power = .35 + .65 *
            Math.pow(
                (Math.sin(t * 3 + i) + 1) / 2,
                2
            );

        bulb(
            x, y,

            i % 5 === 0
                ? colors[i % colors.length]
                : '#ffe4a0',

            power
        );
    }

    // Ngôi sao trên đỉnh cây

    g.beginPath();

    for (let i = 0; i < 10; i++) {

        let a = -Math.PI / 2 + i * Math.PI / 5;

        let r = i % 2 === 0 ? 29 : 12;

        let x = 562 + Math.cos(a) * r;
        let y = 135 + Math.sin(a) * r;

        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
    }

    g.closePath();

    g.fillStyle = '#fff0a2';
    g.fill();

    lights.push({
        x: 562,
        y: 135,
        color: '#ffdc77',
        power: g.globalAlpha
    });
}

// =========================================
// HỘP QUÀ GIÁNG SINH
// =========================================

function gift(x, y, w, h, color, ribbon) {

    g.fillStyle = color;
    g.fillRect(x, y, w, h);

    g.fillStyle = ribbon;

    g.fillRect(
        x + w / 2 - 5,
        y, 10, h
    );

    g.fillRect(
        x,
        y + h / 2 - 4,
        w, 8
    );

    g.fillStyle = color;
    g.fillRect(x - 4, y - 8, w + 8, 12);

    path(
        `M ${x + w / 2} ${y - 4}
         Q ${x + w / 2 - 45} ${y - 45}
           ${x + w / 2 - 30} ${y - 7} Z`,
        ribbon
    );

    path(
        `M ${x + w / 2} ${y - 4}
         Q ${x + w / 2 + 45} ${y - 45}
           ${x + w / 2 + 30} ${y - 7} Z`,
        ribbon
    );
}

function drawGifts() {

    gift(
        18, 675, 102, 105,
        '#70212c', '#b08d51'
    );

    gift(
        85, 716, 85, 65,
        '#254b35', '#dbb96c'
    );

    gift(
        558, 704, 145, 76,
        '#79232e', '#c39f55'
    );

    gift(
        629, 652, 68, 60,
        '#35452a', '#dbb66c'
    );
}

// =========================================
// ĐÔI MẮT MÈO
// =========================================

function drawEye(x, y, blink) {

    g.save();

    g.translate(x, y);
    g.scale(1, blink);

    ellipse(0, 0, 40, 48, '#111519');

    ellipse(0, 13, 28, 28, '#318e55');

    ellipse(0, 17, 22, 20, '#76d77b');

    ellipse(0, 0, 19, 37, '#080b0c');

    ellipse(-11, -16, 13, 12, '#ffffff');

    ellipse(15, 14, 6, 6, '#d5fff5');

    g.restore();

    if (blink < .15) {

        g.beginPath();

        g.moveTo(x - 34, y);

        g.quadraticCurveTo(
            x, y - 14,
            x + 34, y
        );

        g.strokeStyle = '#25242b';
        g.lineWidth = 7;
        g.stroke();
    }
}

// =========================================
// CHÚ MÈO - GIỮ NGUYÊN THIẾT KẾ
// =========================================

function drawCat(t) {

    g.save();

    // Chuyển động thở nhẹ

    g.translate(
        0,
        Math.sin(t * 1.8) * 2 * smooth(t - FILL)
    );

    const fur = g.createLinearGradient(
        140, 200, 470, 700
    );

    fur.addColorStop(0, '#b8b7c4');
    fur.addColorStop(.4, '#efedf1');
    fur.addColorStop(.7, '#d2cfd8');
    fur.addColorStop(1, '#898996');

    // Bóng dưới chân

    ellipse(322, 770, 220, 22, '#131017');

    // Đuôi mèo

    const tail =
        Math.sin(t * 2) * 17 * smooth(t - FILL);

    g.beginPath();

    g.moveTo(420, 725);

    g.bezierCurveTo(
        500, 780,
        622 + tail, 765,
        600 + tail, 690
    );

    g.bezierCurveTo(
        580 + tail, 650,
        530, 690,
        568 + tail, 710
    );

    g.lineCap = 'round';

    g.lineWidth = 51;
    g.strokeStyle = '#33343e';
    g.stroke();

    g.lineWidth = 43;
    g.strokeStyle = fur;
    g.stroke();

    // Thân mèo

    path(
        `M 230 440
         C 205 490 180 565 159 665
         C 122 755 195 779 305 779
         C 425 779 482 754 451 665
         C 432 563 405 490 379 440 Z`,

        fur,
        '#696975',
        4
    );

    // Bụng trắng

    ellipse(305, 644, 100, 122, '#f0edf0');

    // Chân sau

    ellipse(210, 742, 65, 32, '#c0bec7');

    ellipse(400, 742, 65, 32, '#b7b5bf');

    // Chân trước

    path(
        `M 244 552
         Q 220 623 228 731
         Q 245 768 281 744
         L 289 602 Z`,

        '#dfdce4',
        '#aaa8b3',
        3
    );

    path(
        `M 321 602
         L 328 744
         Q 369 768 385 731
         Q 394 628 369 552 Z`,

        '#e7e4eb',
        '#aaa8b3',
        3
    );

    // Tai trái

    path(
        `M 155 340
         L 172 202
         Q 177 175 193 196
         L 270 287 Z`,

        fur,
        '#6b6a77',
        4
    );

    path(
        'M 177 293 L 185 220 L 234 283 Z',
        '#d48a9f'
    );

    // Tai phải

    path(
        `M 342 287
         L 425 195
         Q 440 177 445 207
         L 459 345 Z`,

        fur,
        '#6b6a77',
        4
    );

    path(
        'M 377 283 L 432 219 L 440 304 Z',
        '#d48a9f'
    );

    // Đầu mèo

    path(
        `M 175 288
         Q 305 234 437 288
         C 465 328 472 370 473 412
         C 477 477 406 507 305 507
         C 204 507 131 477 138 412
         C 138 365 151 325 175 288 Z`,

        fur,
        '#757580',
        4
    );

    // Sọc trên trán

    path(
        'M 265 269 L 278 325 L 294 340 L 285 266 Z',
        '#74747f'
    );

    path(
        'M 298 264 L 305 340 L 319 325 L 317 264 Z',
        '#777783'
    );

    path(
        'M 333 267 L 328 332 L 350 310 L 353 273 Z',
        '#74747f'
    );

    // Sọc hai bên má

    path(
        'M 145 345 L 201 367 L 149 360 Z',
        '#92919d'
    );

    path(
        'M 146 380 L 192 398 L 143 397 Z',
        '#92919d'
    );

    path(
        'M 464 345 L 409 367 L 469 360 Z',
        '#92919d'
    );

    path(
        'M 469 380 L 420 398 L 470 397 Z',
        '#92919d'
    );

    // Mèo mở mắt từ từ

    let blink = t < EYES

        ? .06

        : t < EYES + 1

        ? .06 + .94 * smooth(t - EYES)

        : Math.max(
            .06,
            1 - Math.exp(
                -Math.pow(
                    (
                        (t - EYES - 1) % 4.5 - 4.1
                    ) / .13,
                    2
                )
            )
        );

    drawEye(235, 385, blink);
    drawEye(375, 385, blink);

    // Má hồng

    ellipse(186, 439, 27, 10, '#e8a5b7');

    ellipse(424, 439, 27, 10, '#e8a5b7');

    // Mõm

    ellipse(285, 439, 34, 26, '#f0edf2');

    ellipse(325, 439, 34, 26, '#f0edf2');

    // Mũi

    path(
        `M 293 427
         Q 305 421 317 427
         Q 305 443 293 427 Z`,

        '#df7d99'
    );

    // Miệng mèo

    g.beginPath();

    g.moveTo(305, 436);

    g.quadraticCurveTo(
        295, 458,
        281, 444
    );

    g.moveTo(305, 436);

    g.quadraticCurveTo(
        315, 458,
        329, 444
    );

    g.strokeStyle = '#55505a';
    g.lineWidth = 3;
    g.stroke();

    // Râu mèo

    for (let i = 0; i < 3; i++) {

        line(
            190, 441 + i * 9,
            117, 426 + i * 22,
            '#c5c2cf', 2
        );

        line(
            420, 441 + i * 9,
            493, 426 + i * 22,
            '#c5c2cf', 2
        );
    }

    // Chiếc nơ đỏ

    path(
        `M 305 526
         L 241 503
         Q 220 535 241 556
         L 305 537 Z`,

        '#cf2338',
        '#8a1929',
        3
    );

    path(
        `M 305 526
         L 369 503
         Q 390 535 369 556
         L 305 537 Z`,

        '#e92c40',
        '#8a1929',
        3
    );

    path(
        'M 299 535 L 272 591 L 293 582 L 311 544 Z',
        '#c41d32'
    );

    path(
        'M 312 535 L 339 581 L 318 576 L 302 544 Z',
        '#dc2439'
    );

    ellipse(305, 531, 17, 17, '#ff4955');

    // Ngón chân

    for (let i = 0; i < 3; i++) {

        line(
            244 + i * 10, 741,
            244 + i * 10, 751,
            '#92909d', 2
        );

        line(
            344 + i * 10, 741,
            344 + i * 10, 751,
            '#92909d', 2
        );
    }

    drawCatLights(t);

    g.restore();
}

// =========================================
// DÂY ĐÈN QUẤN QUANH MÈO
// =========================================

function drawCatLights(t) {

    const reveal = smooth((t - WAVE) / 1.5);

    if (reveal <= 0) return;

    g.save();

    g.globalAlpha *= reveal;

    for (let row = 0; row < 3; row++) {

        let y = 603 + row * 65;

        let rx = 116 + row * 21;

        g.beginPath();

        for (let i = 0; i <= 100; i++) {

            let u = i / 100;

            let x = 305 - rx + u * rx * 2;

            let yy = y + Math.sin(u * Math.PI) * 24;

            if (i === 0) g.moveTo(x, yy);
            else g.lineTo(x, yy);
        }

        g.strokeStyle = '#276946';
        g.lineWidth = 3;
        g.stroke();

        for (let i = 0; i < 9; i++) {

            let u = i / 8;

            let x = 305 - rx + u * rx * 2;

            let yy = y + Math.sin(u * Math.PI) * 24;

            let index = row * 9 + i;

            let power = .25 + .75 *
                Math.pow(
                    (
                        Math.sin(t * 4 - index * .8)
                        + 1
                    ) / 2,
                    2
                );

            bulb(
                x,
                yy + 4,
                colors[index % colors.length],
                power
            );
        }
    }

    g.restore();
}

// =========================================
// V7 - MERRY CHRISTMAS
// CHỮ IN HOA, RÕ NÉT, VÀNG KEM
// =========================================

function drawTitle(t) {

    if (t < TITLE) return;

    g.save();

    g.textAlign = 'center';
    g.textBaseline = 'middle';

    const parts = [

        [
            'MERRY',
            58,
            'bold 68px Arial Black, Arial, sans-serif',
            clamp((t - TITLE) / .9)
        ],

        [
            'CHRISTMAS',
            130,
            'bold 58px Arial Black, Arial, sans-serif',
            clamp((t - TITLE - .9) / 1.2)
        ]
    ];

    for (
        const [word, y, font, progress]
        of parts
    ) {

        if (progress <= 0) continue;

        g.save();

        g.font = font;

        const w = g.measureText(word).width;

        // Hiện chữ từ trái sang phải

        g.beginPath();

        g.rect(
            335 - w / 2 - 16,
            y - 36,
            (w + 32) * smooth(progress),
            72
        );

        g.clip();

        // Ánh sáng vàng phía sau chữ

        g.shadowColor = 'rgba(255,220,140,.45)';
        g.shadowBlur = 12;

        // Viền chữ

        g.lineWidth = 5;
        g.strokeStyle = '#8f6a2f';

        g.strokeText(word, 335, y);

        g.shadowBlur = 0;

        // Màu chữ chuyển sắc vàng kem

        const grad = g.createLinearGradient(
            0, y - 30,
            0, y + 30
        );

        grad.addColorStop(0, '#fff9d6');

        grad.addColorStop(.5, '#ffe7a1');

        grad.addColorStop(1, '#f4bf63');

        g.fillStyle = grad;

        g.fillText(word, 335, y);

        g.restore();
    }

    g.restore();
}

// =========================================
// TRÁI TIM BAY LÊN
// =========================================

function drawHearts(t) {

    if (t < HEARTS) return;

    for (let i = 0; i < 6; i++) {

        let life =
            ((t - HEARTS) * .38 + i / 6) % 1;

        let x =
            305 + Math.sin(life * 5 + i * 2) * 95;

        let y = 290 - life * 200;

        g.save();

        g.globalAlpha =
            Math.sin(life * Math.PI) *
            smooth((t - HEARTS) / .7);

        heart(
            x, y,
            18 + random(i + 89) * 18,
            i % 2 ? '#fda1cb' : '#ff679f'
        );

        g.restore();
    }
}

// =========================================
// CHUYỂN HÌNH ẢNH THÀNH ASCII
// =========================================

function renderASCII(t) {

    sctx.clearRect(0, 0, COLS, ROWS);

    sctx.drawImage(
        scene, 0, 0, COLS, ROWS
    );

    const data = sctx.getImageData(
        0, 0, COLS, ROWS
    ).data;

    ctx.fillStyle =
        t < FLIGHT ? '#000000' : '#030305';

    ctx.fillRect(0, 0, W, H);

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let y = 0; y < ROWS; y++) {

        for (let x = 0; x < COLS; x++) {

            let cell = y * COLS + x;

            let i = cell * 4;

            let r = data[i];
            let green = data[i + 1];
            let b = data[i + 2];

            let brightness = Math.max(
                r, green, b
            );

            if (brightness < 12) continue;

            let opacity = 1;

            // Tô từng cụm từ viền vào trong

            if (t < FILL) {

                const p = clamp(
                    (t - TRACE) / (FILL - TRACE)
                );

                opacity = smooth(
                    (p * 1.12 - chunkDelay[cell]) / .085
                );

                if (opacity <= 0) continue;
            }

            ctx.globalAlpha = opacity;

            let char = glyphs[
                Math.min(

                    glyphs.length - 1,

                    Math.floor(
                        brightness / 256 * glyphs.length
                    )
                )
            ];

            if (
                brightness > 120 &&
                random(cell) > .93
            ) {

                char = ['+', '*', '#', '%'][
                    (Math.floor(t * 4) + x + y) % 4
                ];
            }

            r = Math.min(255, r * 1.22);
            green = Math.min(255, green * 1.22);
            b = Math.min(255, b * 1.22);

            ctx.fillStyle =
                `rgb(${r},${green},${b})`;

            ctx.fillText(
                char,
                x * CW + CW / 2,
                y * CH + CH / 2
            );
        }
    }

    ctx.globalAlpha = 1;
}

// =========================================
// ÁNH SÁNG NEON CỦA ĐÈN
// =========================================

function drawGlow(t) {

    ctx.save();

    ctx.globalCompositeOperation = 'screen';

    for (const l of lights) {

        let radius = 10 + l.power * 13;

        let glow = ctx.createRadialGradient(
            l.x, l.y, 0,
            l.x, l.y, radius
        );

        glow.addColorStop(0, l.color + '99');

        glow.addColorStop(.2, l.color + '44');

        glow.addColorStop(1, l.color + '00');

        ctx.globalAlpha =
            l.power * .6 * Math.min(1, t / 2.5);

        ctx.fillStyle = glow;

        ctx.fillRect(
            l.x - radius,
            l.y - radius,
            radius * 2,
            radius * 2
        );
    }

    ctx.restore();
}

// =========================================
// ĐƯỜNG VIỀN MÈO
// =========================================

const outline = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'path'
);

outline.setAttribute('d', `

    M 210 772

    C 125 755 140 710 159 665

    C 180 565 205 520 225 495

    C 170 485 131 477 138 412

    C 138 365 151 325 159 310

    L 172 202

    Q 177 175 193 196

    L 249 264

    Q 305 250 365 264

    L 425 195

    Q 440 177 445 207

    L 459 345

    C 465 370 473 390 473 412

    C 477 477 430 490 385 500

    C 405 535 432 605 451 665

    C 464 700 472 727 459 744

    C 510 770 640 778 622 692

    C 610 645 548 642 538 685

    C 530 715 552 733 568 731

    C 575 752 515 746 465 723

    C 470 758 420 779 305 779

    Q 250 779 210 772
`);

const len = outline.getTotalLength();

const pts = [];

for (let i = 0; i <= len; i += 3) {

    pts.push(
        outline.getPointAtLength(i)
    );
}

// =========================================
// CHIA MÈO THÀNH TỪNG CỤM KÝ TỰ
// =========================================

const chunkDelay = new Float32Array(
    COLS * ROWS
);

function buildChunks() {

    g.clearRect(0, 0, W, H);

    drawCat(0);

    sctx.clearRect(0, 0, COLS, ROWS);

    sctx.drawImage(
        scene, 0, 0, COLS, ROWS
    );

    const data = sctx.getImageData(
        0, 0, COLS, ROWS
    ).data;

    const dist = new Float32Array(
        COLS * ROWS
    );

    for (let i = 0; i < dist.length; i++) {

        dist[i] =
            data[i * 4 + 3] > 100 ? 10000 : 0;
    }

    for (let y = 0; y < ROWS; y++) {

        for (let x = 0; x < COLS; x++) {

            const i = y * COLS + x;

            if (x) {

                dist[i] = Math.min(
                    dist[i],
                    dist[i - 1] + 1
                );
            }

            if (y) {

                dist[i] = Math.min(
                    dist[i],
                    dist[i - COLS] + 1
                );
            }
        }
    }

    for (let y = ROWS - 1; y >= 0; y--) {

        for (let x = COLS - 1; x >= 0; x--) {

            const i = y * COLS + x;

            if (x < COLS - 1) {

                dist[i] = Math.min(
                    dist[i],
                    dist[i + 1] + 1
                );
            }

            if (y < ROWS - 1) {

                dist[i] = Math.min(
                    dist[i],
                    dist[i + COLS] + 1
                );
            }
        }
    }

    let max = 1;

    for (const d of dist) {

        max = Math.max(max, d);
    }

    // Chia thành cụm 3 x 2 ký tự

    for (let y = 0; y < ROWS; y += 2) {

        for (let x = 0; x < COLS; x += 3) {

            let sum = 0;
            let n = 0;

            for (
                let yy = y;
                yy < Math.min(y + 2, ROWS);
                yy++
            ) {

                for (
                    let xx = x;
                    xx < Math.min(x + 3, COLS);
                    xx++
                ) {

                    const d = dist[yy * COLS + xx];

                    if (d) {

                        sum += d;

                        n++;
                    }
                }
            }

            const delay =
                Math.floor(
                    (n ? sum / n / max : 0) * 12
                ) / 12 * .88
                + random(y * COLS + x + 991) * .065;

            for (
                let yy = y;
                yy < Math.min(y + 2, ROWS);
                yy++
            ) {

                for (
                    let xx = x;
                    xx < Math.min(x + 3, COLS);
                    xx++
                ) {

                    chunkDelay[yy * COLS + xx] =
                        delay;
                }
            }
        }
    }

    g.clearRect(0, 0, W, H);

    lights = [];
}

buildChunks();

// =========================================
// VẼ ĐƯỜNG VIỀN MÈO
// =========================================

function drawOutlineIntro(t) {

    let end = Math.floor(
        clamp(t / TRACE) * (pts.length - 1)
    );

    let fade = 1 - smooth(
        (t - TRACE) / (FILL - TRACE)
    );

    const used = new Set();

    ctx.save();

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= end; i++) {

        let p = pts[i];

        let x = Math.floor(p.x / CW);
        let y = Math.floor(p.y / CH);

        let key = x + ',' + y;

        if (used.has(key)) continue;

        used.add(key);

        let age = end - i;

        ctx.globalAlpha =
            fade * (
                .45 + .55 * Math.exp(-age / 25)
            );

        ctx.fillStyle =
            age < 15 ? '#fff0c0' : '#ded9e5';

        ctx.fillText(
            ['.', '-', '/', '\\', '+', ':'][i % 6],
            x * CW + CW / 2,
            y * CH + CH / 2
        );
    }

    ctx.restore();
}

// =========================================
// ĐỐM SÁNG
// =========================================

function spark(x, y, t, opacity = 1, radius = 42) {

    ctx.save();

    ctx.globalCompositeOperation = 'screen';

    ctx.globalAlpha = opacity;

    let glow = ctx.createRadialGradient(
        x, y, 0,
        x, y, radius
    );

    for (const [k, c] of [

        [0, '#ffffff'],

        [.06, '#fff8d9'],

        [.18, '#ffe4a477'],

        [.4, '#e6b05b22'],

        [1, '#e6b05b00']

    ]) {

        glow.addColorStop(k, c);
    }

    ctx.fillStyle = glow;

    ctx.fillRect(
        x - radius,
        y - radius,
        radius * 2,
        radius * 2
    );

    ctx.fillStyle = '#fff';

    ctx.beginPath();

    ctx.arc(x, y, 2, 0, Math.PI * 2);

    ctx.fill();

    for (let i = 0; i < 18; i++) {

        let a =
            random(i + 50) * Math.PI * 2 + t * 1.5;

        let r =
            4 + random(i + 100) * radius * .7;

        ctx.globalAlpha =
            opacity * (.25 + .75 * random(i + 90));

        ctx.fillStyle = '#ffe4ad';

        ctx.fillRect(
            x + Math.cos(a) * r,
            y + Math.sin(a) * r,
            1.3, 1.3
        );
    }

    ctx.restore();
}

// =========================================
// FULL MÀN HÌNH
// KHÔNG LÀM BIẾN DẠNG MÈO
// =========================================

let vw = 0;
let vh = 0;

let dpr = 1;
let scale = 1;

let ox = 0;
let oy = 0;

function resize() {

    const rect =
        screenCanvas.getBoundingClientRect();

    vw = Math.max(1, rect.width);
    vh = Math.max(1, rect.height);

    dpr = Math.min(
        2,
        window.devicePixelRatio || 1
    );

    const bw = Math.round(vw * dpr);
    const bh = Math.round(vh * dpr);

    if (screenCanvas.width !== bw) {

        screenCanvas.width = bw;
    }

    if (screenCanvas.height !== bh) {

        screenCanvas.height = bh;
    }

    // Giữ nguyên tỷ lệ khung hình

    scale = Math.min(
        vw / W,
        vh / H
    );

    ox = (vw - W * scale) / 2;
    oy = (vh - H * scale) / 2;

    display.setTransform(
        dpr, 0, 0, dpr, 0, 0
    );
}

window.addEventListener('resize', resize);

if (window.visualViewport) {

    window.visualViewport.addEventListener(
        'resize',
        resize
    );
}

resize();

const toScreen = p => ({

    x: ox + p.x * scale,

    y: oy + p.y * scale
});

const mix = (a, b, p) => ({

    x: a.x + (b.x - a.x) * p,

    y: a.y + (b.y - a.y) * p
});

const corner = () => ({

    x: vw - Math.max(
        16,
        Math.min(38, vw * .045)
    ),

    y: Math.max(
        16,
        Math.min(38, vh * .045)
    )
});

// =========================================
// ĐỐM SÁNG XOAY ĐỦ 3 VÒNG QUANH MÈO
// =========================================

const endOutline = pts[pts.length - 1];

const orbitAngle = Math.atan2(

    (endOutline.y - 480) / 300,

    (endOutline.x - 305) / 190
);

function orbit(p) {

    // 0,3 giây đi vào quỹ đạo
    // Sau đó xoay đủ 3 vòng
    // Mỗi vòng kéo dài 2 giây

    const approach = .3 / (ORBIT - FILL);

    const a = orbitAngle +

        clamp(
            (p - approach) / (1 - approach)
        ) * Math.PI * 6;

    const target = {

        x: 305 + 190 * Math.cos(a),

        y: 480 + 300 * Math.sin(a)
    };

    return mix(
        endOutline,
        target,
        smooth(p / approach)
    );
}

// =========================================
// QUỸ ĐẠO CỦA ĐỐM SÁNG
// =========================================

function sparkPosition(t) {

    // Vẽ đường viền

    if (t < TRACE) {

        return toScreen(

            pts[
                Math.floor(
                    clamp(t / TRACE) *
                    (pts.length - 1)
                )
            ]
        );
    }

    // Chờ các cụm ASCII hoàn thành

    if (t < FILL) {

        return toScreen(endOutline);
    }

    // Xoay quanh mèo 3 vòng

    if (t < ORBIT) {

        return toScreen(

            orbit(
                clamp(
                    (t - FILL) / (ORBIT - FILL)
                )
            )
        );
    }

    // Bay lên góc trên cùng bên phải

    const p = clamp(

        (t - ORBIT) / (FLIGHT - ORBIT)
    );

    const q = 1 - p;

    const a = toScreen(orbit(1));

    const b = corner();

    const c = {

        x: Math.min(
            vw - 8,
            a.x + (b.x - a.x) * .7 + 35 * scale
        ),

        y: a.y - (a.y - b.y) * .85
    };

    return {

        x: q * q * a.x
            + 2 * q * p * c.x
            + p * p * b.x,

        y: q * q * a.y
            + 2 * q * p * c.y
            + p * p * b.y
    };
}

// =========================================
// HÀO QUANG VÀNG
// =========================================

function goldGlow(x, y, r, opacity) {

    display.save();

    display.globalCompositeOperation = 'screen';

    display.globalAlpha = clamp(opacity);

    const gr = display.createRadialGradient(
        x, y, 0,
        x, y, r
    );

    gr.addColorStop(0, '#fffde8');

    gr.addColorStop(.08, '#ffe7a5');

    gr.addColorStop(.3, '#eeb44c55');

    gr.addColorStop(1, '#eeb44c00');

    display.fillStyle = gr;

    display.fillRect(
        x - r,
        y - r,
        r * 2,
        r * 2
    );

    display.restore();
}

// =========================================
// ĐỐM SÁNG BAY VÀ VỆT BỤI VÀNG
// =========================================

function drawFlyingSpark(t) {

    const p = sparkPosition(t);

    const unit = Math.max(

        .65,

        Math.min(1.35, scale)
    );

    display.save();

    display.globalCompositeOperation = 'screen';

    // Vệt sáng bám theo quỹ đạo

    for (let i = 34; i >= 1; i--) {

        const age = i * .016;

        const prev = sparkPosition(
            Math.max(0, t - age)
        );

        const a = (1 - i / 35) * .8;

        display.globalAlpha = a;

        display.fillStyle =
            i % 3 ? '#f5cb79' : '#fff5cd';

        const j = 3 * unit * (1 + i / 12);

        display.fillRect(

            prev.x +
                (random(i + 79) - .5) * j,

            prev.y +
                (random(i + 230) - .5) * j,

            Math.max(
                1,
                2.2 * unit * (1 - i / 40)
            ),

            Math.max(
                1,
                2.2 * unit * (1 - i / 40)
            )
        );
    }

    display.restore();

    goldGlow(
        p.x,
        p.y,
        44 * unit,
        1
    );

    // Lõi sáng

    display.fillStyle = '#fff9df';

    display.beginPath();

    display.arc(
        p.x,
        p.y,
        2.2 * unit,
        0,
        Math.PI * 2
    );

    display.fill();
}

// =========================================
// SÓNG ÁNH SÁNG LAN TOÀN MÀN HÌNH
// =========================================

function waveInfo(t) {

    const p = clamp(

        (t - FLIGHT) / (WAVE - FLIGHT)
    );

    const o = corner();

    const maxR = Math.max(

        Math.hypot(o.x, o.y),

        Math.hypot(vw - o.x, o.y),

        Math.hypot(o.x, vh - o.y),

        Math.hypot(vw - o.x, vh - o.y)
    );

    const band = Math.max(
        32,
        maxR * .075
    );

    return {

        p,
        o,
        band,

        r: p * (maxR + band * 2)
    };
}

function drawFullWave(t) {

    const { p, o, band, r } = waveInfo(t);

    display.save();

    display.globalCompositeOperation = 'screen';

    const lo = Math.max(0, r - band);

    const hi = r + band;

    const grad = display.createRadialGradient(

        o.x, o.y, lo,

        o.x, o.y, hi
    );

    grad.addColorStop(0, '#e6b85b00');

    grad.addColorStop(.33, '#c18a3820');

    grad.addColorStop(.5, '#ffdb8860');

    grad.addColorStop(.63, '#e6b85b25');

    grad.addColorStop(1, '#e6b85b00');

    display.fillStyle = grad;

    display.fillRect(0, 0, vw, vh);

    // Ký tự vàng trên mặt sóng

    const step = Math.max(

        7,

        Math.min(
            14,
            Math.sqrt(vw * vh / 9500)
        )
    );

    display.font =
        `${Math.max(8, step * .85)}px monospace`;

    display.textAlign = 'center';

    display.textBaseline = 'middle';

    for (
        let y = step / 2, iy = 0;
        y < vh;
        y += step, iy++
    ) {

        for (
            let x = step / 2, ix = 0;
            x < vw;
            x += step, ix++
        ) {

            const d = Math.hypot(
                x - o.x,
                y - o.y
            );

            const j = iy * 1000 + ix;

            const diff = r - d;

            if (

                diff < -band ||

                diff > band * 2.1

            ) continue;

            const a = Math.exp(

                -Math.pow(
                    (diff - band * .16)
                    / (band * .67),
                    2
                )
            );

            if (random(j + 18) > .56) continue;

            display.globalAlpha =
                a * (.25 + .7 * random(j + 220));

            display.fillStyle =
                random(j + 77) > .75
                    ? '#fff1c6'
                    : '#edbb62';

            display.fillText(

                '.+*:'[
                    Math.floor(random(j + 6) * 4)
                ],

                x, y
            );
        }
    }

    display.restore();

    goldGlow(

        o.x,
        o.y,

        Math.max(
            42,
            Math.min(vw, vh) * .13
        ),

        1 - smooth(p / .45)
    );
}

// =========================================
// ÁNH SÁNG CHẠM ĐẾN ĐÂU
// CẢNH VẬT HIỆN LÊN ĐẾN ĐÓ
// =========================================

function applyRoomWave(t) {

    if (t >= WAVE) return;

    const { o, r, band } = waveInfo(t);

    const inner = Math.max(
        0,
        r - band * .35
    );

    const outer = Math.max(
        inner + .01,
        r + band * .18
    );

    const mask = g.createRadialGradient(

        (o.x - ox) / scale,

        (o.y - oy) / scale,

        inner / scale,

        (o.x - ox) / scale,

        (o.y - oy) / scale,

        outer / scale
    );

    mask.addColorStop(0, '#fff');

    mask.addColorStop(1, '#ffffff00');

    g.save();

    g.globalCompositeOperation = 'destination-in';

    g.fillStyle = mask;

    g.fillRect(0, 0, W, H);

    g.restore();

    // Đèn chỉ sáng khi sóng quét tới

    for (const l of lights) {

        const p = toScreen(l);

        const d = Math.hypot(
            p.x - o.x,
            p.y - o.y
        );

        l.power *= clamp(
            (outer - d) / (outer - inner)
        );
    }

    g.save();

    g.globalCompositeOperation =
        'destination-over';

    g.fillStyle = '#000';

    g.fillRect(0, 0, W, H);

    g.restore();
}

// =========================================
// VẼ TOÀN BỘ KHUNG CẢNH
// =========================================

function render(t) {

    lights = [];

    g.globalAlpha = 1;

    g.fillStyle = '#000';

    g.fillRect(0, 0, W, H);

    // Vẽ viền mèo lúc ban đầu

    if (t < TRACE) {

        ctx.fillStyle = '#000';

        ctx.fillRect(0, 0, W, H);

        drawOutlineIntro(t);

    } else {

        // Hiện khung cảnh theo sóng ánh sáng

        if (t >= FLIGHT) {

            drawRoom(t);

            drawTree(t);

            drawGifts();

            applyRoomWave(t);
        }

        drawCat(t);

        drawTitle(t);

        drawHearts(t);

        if (t >= WAVE) {

            g.save();

            g.globalAlpha =
                smooth((t - WAVE) / .3);

            drawSnow(t, true);

            g.restore();
        }

        renderASCII(t);

        drawGlow(t);

        if (t < FILL) {

            drawOutlineIntro(t);
        }
    }

    // =====================================
    // HIỂN THỊ TRÊN MÀN HÌNH THỰC TẾ
    // =====================================

    display.setTransform(

        dpr, 0, 0,

        dpr, 0, 0
    );

    display.globalAlpha = 1;

    display.globalCompositeOperation =
        'source-over';

    display.fillStyle = '#000';

    display.fillRect(
        0, 0,
        vw, vh
    );

    // Nền ngoài khung hình

    const ambient = smooth(
        (t - WAVE) / .85
    );

    if (ambient > 0) {

        const bg = display.createRadialGradient(

            vw * .5,
            vh * .5,
            0,

            vw * .5,
            vh * .5,

            Math.max(vw, vh) * .7
        );

        bg.addColorStop(0, '#13101a');

        bg.addColorStop(1, '#000');

        display.globalAlpha = ambient * .65;

        display.fillStyle = bg;

        display.fillRect(
            0, 0,
            vw, vh
        );

        display.globalAlpha = 1;

        display.fillStyle = '#766042';

        for (let i = 0; i < 110; i++) {

            const x =
                random(i + 1900) * vw;

            const y = (

                random(i + 2400) * vh

                + t * (
                    2 + random(i + 2200) * 4
                )

            ) % vh;

            if (

                x >= ox &&

                x <= ox + W * scale &&

                y >= oy &&

                y <= oy + H * scale

            ) continue;

            display.globalAlpha = ambient * (

                .08 + .14 *
                (1 + Math.sin(t + i)) / 2
            );

            display.fillRect(
                x, y,
                1.4, 1.4
            );
        }

        display.globalAlpha = 1;
    }

    // Không kéo giãn hình mèo

    display.imageSmoothingEnabled = true;

    display.drawImage(

        canvas,

        ox,

        oy,

        W * scale,

        H * scale
    );

    // Hiệu ứng mở đầu

    if (t < FLIGHT) {

        drawFlyingSpark(t);

    } else if (t < WAVE) {

        drawFullWave(t);
    }
}

window.render = render;

// =========================================
// VÒNG LẶP ANIMATION
// =========================================

let start = performance.now();

let last = 0;

const still = new URLSearchParams(
    location.search
).has('still');

if (!still) {

    function tick(now) {

        requestAnimationFrame(tick);

        // Giới hạn 30 FPS

        if (now - last < 1000 / 30) return;

        last = now;

        render(
            (now - start) / 1000
        );
    }

    requestAnimationFrame(tick);

} else {

    render(

        Number(

            new URLSearchParams(
                location.search
            ).get('t') || 22.2
        )
    );
}

// =========================================
// NHẠC NỀN JINGLE BELLS
// =========================================

let audio = null;

let musicPlaying = false;

const melody = [

    [64,1],[64,1],[64,2],

    [64,1],[64,1],[64,2],

    [64,1],[67,1],[60,1.5],
    [62,.5],[64,4],

    [65,1],[65,1],[65,1.5],
    [65,.5],[65,1],

    [64,1],[64,1],[64,.5],[64,.5],

    [64,1],[62,1],[62,1],
    [64,1],[62,2],[67,2],

    [64,1],[64,1],[64,2],

    [64,1],[64,1],[64,2],

    [64,1],[67,1],[60,1.5],
    [62,.5],[64,4],

    [65,1],[65,1],[65,1.5],
    [65,.5],[65,1],

    [64,1],[64,1],[64,.5],[64,.5],

    [67,1],[67,1],[65,1],
    [62,1],[60,4]
];

// =========================================
// ÂM THANH HỘP NHẠC
// =========================================

function playBell(midi, time, duration) {

    const frequency =
        440 * Math.pow(2, (midi - 69) / 12);

    for (const [ratio, volume] of [

        [1, .10],

        [2, .035],

        [3, .012]

    ]) {

        const osc = audio.createOscillator();

        const gain = audio.createGain();

        osc.type = 'sine';

        osc.frequency.value =
            frequency * ratio;

        gain.gain.setValueAtTime(

            .001,

            time
        );

        gain.gain.exponentialRampToValueAtTime(

            volume,

            time + .015
        );

        gain.gain.exponentialRampToValueAtTime(

            .001,

            time + duration + .35
        );

        osc.connect(gain);

        gain.connect(audio.destination);

        osc.start(time);

        osc.stop(
            time + duration + .4
        );
    }
}

// =========================================
// PHÁT NHẠC LẶP LẠI
// =========================================

function playMusic() {

    if (!musicPlaying) return;

    const beat = .29;

    let time = audio.currentTime + .08;

    for (const [note, length] of melody) {

        playBell(
            note,
            time,
            length * beat * .8
        );

        time += length * beat;
    }

    setTimeout(

        playMusic,

        Math.max(

            100,

            (time - audio.currentTime + 1.5) * 1000
        )
    );
}

// =========================================
// TỰ ĐỘNG PHÁT NHẠC KHI MỞ TRANG
// =========================================

async function autoMusic() {

    if (musicPlaying || still) return;

    try {

        const AC =

            window.AudioContext ||

            window.webkitAudioContext;

        if (!AC) return;

        if (!audio) {

            audio = new AC();
        }

        await audio.resume();

        if (

            audio.state === 'running' &&

            !musicPlaying

        ) {

            musicPlaying = true;

            playMusic();
        }

    } catch (e) {

        // Trình duyệt có thể chặn tự phát nhạc
    }
}

// =========================================
// THỬ KHÓA HƯỚNG MÀN HÌNH DỌC
// =========================================

let orientationTried = false;

async function tryPortrait() {

    if (

        orientationTried ||

        !matchMedia('(pointer: coarse)').matches ||

        !window.screen.orientation?.lock

    ) return;

    orientationTried = true;

    try {

        await window.screen.orientation.lock(
            'portrait'
        );

    } catch (e) {

        try {

            if (

                !document.fullscreenElement &&

                document.documentElement.requestFullscreen

            ) {

                await document.documentElement
                    .requestFullscreen();

                await window.screen.orientation.lock(
                    'portrait'
                );
            }

        } catch (e2) {

            // Nếu không hỗ trợ khóa xoay,
            // vẫn giữ nguyên tỷ lệ hình mèo.
        }
    }
}

// =========================================
// KHỞI ĐỘNG CHƯƠNG TRÌNH
// =========================================

window.addEventListener(
    'load',
    autoMusic
);

document.addEventListener(

    'pointerdown',

    () => {

        autoMusic();

        tryPortrait();
    }
);

document.addEventListener(
    'keydown',
    autoMusic
);
