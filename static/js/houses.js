// The address theme's houses: a picture of a house drawn from a listing's
// figures - its storeys, its walls, the year it was built - with markers
// at the storeys of the flats on sale in it. An element with
// data-house='{"storeys":9,"walls":"panel","year":1979,"key":"Park Road, 9",
// "flats":[{"floor":5,"me":true},{"floor":8}]}' and data-shape (small - a
// list row's picture; tower - a house with its flats' storeys labelled;
// wide - a listing without photos; sign - a house with one label) gets
// the picture; the street on the front page is drawn by address.js with
// AddressHouses.draw. Walls are "brick", "panel", "monolith" or "wood"
// (any other - brick); a brick house built before 1945 is an old one with
// a tall roof, a wooden one - a cottage with a gable. The look of a house
// (its colour, how many windows across) comes from its key, so it is the
// same on every page.
(function () {
    'use strict';

    var INK = '#0c2c35';
    var PANE = '#0b2a33';
    var LIT = '#ffc83d';
    var GLASS = ['#2b5b68', '#356874', '#2b5b68', '#447a84'];
    var COLOURS = {
        old: ['#b88a4e', '#6f9787', '#c9a46a', '#b5674c', '#8c4636', '#c08f56'],
        sov: ['#a5604a', '#c08f56', '#b07a52', '#9c6b4f'],
        panel: ['#93a9ab', '#a9a79a', '#a08f86', '#7fa0a6', '#b3ab98'],
        mono: ['#d7d9d2', '#c6d4d4', '#dcd3c3'],
        wood: ['#8a5a38', '#a87245', '#9a6a3c', '#94603e']
    };
    var ACCENTS = ['#b4513a', '#e0a13a', '#3f7c86'];

    // random - numbers from 0 to 1, the same for the same seed.
    function random(seed) {
        var h = 2166136261;
        for (var i = 0; i < seed.length; i++) {
            h ^= seed.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return function () {
            h = (h + 0x6D2B79F5) | 0;
            var t = Math.imul(h ^ (h >>> 15), 1 | h);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function pick(r, list) {
        return list[Math.floor(r() * list.length)];
    }

    // shade - colour c darker (k below 1) or lighter (k above 1).
    function shade(c, k) {
        var out = '#';
        for (var i = 1; i < 7; i += 2) {
            var x = parseInt(c.substr(i, 2), 16);
            x = k <= 1 ? Math.round(x * k) : Math.round(x + (255 - x) * (k - 1));
            out += ('0' + Math.max(0, Math.min(255, x)).toString(16)).slice(-2);
        }
        return out;
    }

    function f1(v) {
        return (Math.round(v * 10) / 10).toString();
    }

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c];
        });
    }

    // kind - a house's figures as the drawing needs them: its style, its
    // storeys, its colour and how many windows it has across.
    function kind(h) {
        var r = random(String(h.key || '') + '|' + (h.walls || '') + '|' + (h.year || ''));
        var walls = String(h.walls || '').toLowerCase();
        var style = walls === 'wood' ? 'wood' : walls === 'panel' ? 'panel' : walls === 'monolith' ? 'mono'
            : (h.year && h.year < 1945 ? 'old' : 'sov');
        var n = Math.max(1, Math.min(60, parseInt(h.storeys, 10) || (style === 'wood' ? 2 : 5)));
        if (style === 'wood' || (n <= 2 && style !== 'mono')) style = style === 'wood' || walls === 'brick' || !walls ? 'wood' : style;
        var cols = {old: 5 + Math.floor(r() * 3), sov: 6 + Math.floor(r() * 2), panel: 6 + Math.floor(r() * 3), mono: 5, wood: 4 + Math.floor(r() * 2)}[style];
        var colour = pick(r, COLOURS[style]);
        if (style === 'wood' && walls !== 'wood') colour = pick(r, COLOURS.old);
        return {style: style, n: n, cols: cols, colour: colour, accent: pick(r, ACCENTS), r: r};
    }

    // house - the SVG of a house standing on base from x, a storey u
    // units high; at - where each of flats (their storeys) is on it.
    function house(h, x, base, u, flats) {
        var k = kind(h);
        var r = random(String(h.key || '') + '#windows');
        var s = k.style, c = k.colour, n = k.n, o = [];
        flats = flats || [];
        var sh = u * {old: 1.32, sov: 1.06, panel: 1, mono: 1, wood: 1.16}[s];
        var cw = u * {old: 1.02, sov: 1.02, panel: 0.98, mono: 1.0, wood: 1.3}[s];
        var win = {old: [0.48, 0.80], sov: [0.60, 0.62], panel: [0.66, 0.56], mono: [0.74, 0.70], wood: [0.62, 0.66]}[s];
        var ww = win[0] * u, wh = win[1] * u, pad = u * 0.34;
        var W = k.cols * cw + 2 * pad, H = n * sh + u * 0.35, top = base - H, tall, at;
        function R(a, b, w, hh, f) {
            o.push('<rect x="' + f1(a) + '" y="' + f1(b) + '" width="' + f1(w) + '" height="' + f1(hh) + '" fill="' + f + '"/>');
        }
        function P(p, f) {
            o.push('<path d="' + p + '" fill="' + f + '"/>');
        }
        if (s === 'wood') {
            var g = u * 2.0;
            H = sh + u * 0.5;
            top = base - H;
            R(x + W * 0.70, top - g * 0.92, u * 0.55, g * 0.7, '#8c4636');
            P('M' + f1(x) + ' ' + f1(base) + 'V' + f1(top) + 'L' + f1(x + W / 2) + ' ' + f1(top - g) + 'L' + f1(x + W) + ' ' + f1(top) + 'V' + f1(base) + 'z', c);
            for (var i = 1; i < Math.floor((H + g) / (u * 0.24)); i++) {
                var yy = base - i * u * 0.24, q = Math.max(0, (top - yy) / g);
                R(x + W / 2 * q, yy, W * (1 - q), u * 0.04, shade(c, 0.74));
            }
            P('M' + f1(x - u * 0.4) + ' ' + f1(top + u * 0.3) + 'L' + f1(x + W / 2) + ' ' + f1(top - g - u * 0.2) + 'L' + f1(x + W + u * 0.4) + ' ' + f1(top + u * 0.3) +
                'V' + f1(top - u * 0.02) + 'L' + f1(x + W / 2) + ' ' + f1(top - g - u * 0.62) + 'L' + f1(x - u * 0.4) + ' ' + f1(top - u * 0.02) + 'z', '#24414a');
            var mid = Math.floor(k.cols / 2), cells = [];
            for (var ci = 0; ci < k.cols; ci++) {
                if (ci !== mid) cells.push([x + pad + ci * cw + (cw - ww) / 2, base - sh * 0.5 - wh / 2 - u * 0.1]);
            }
            cells.push([x + W / 2 - ww / 2, top - g * 0.40]);
            R(x + pad + mid * cw + cw * 0.2, base - u * 1.08, cw * 0.6, u * 1.08, '#4a2c1b');
            cells.forEach(function (cell) {
                R(cell[0] - u * 0.08, cell[1] - u * 0.08, ww + u * 0.16, wh + u * 0.16, '#f1e7d2');
                R(cell[0], cell[1], ww, wh, pick(r, GLASS));
            });
            at = flats.map(function () { return [x + W / 2, top - g - u * 0.5]; });
            tall = H + g + u * 0.6;
            return {svg: o.join(''), width: W, tall: tall, at: at};
        }
        tall = H + u * 0.9;
        if (s === 'old') {
            P('M' + f1(x - u * 0.1) + ' ' + f1(top) + 'L' + f1(x + u * 0.7) + ' ' + f1(top - u * 0.95) + 'H' + f1(x + W - u * 0.7) + 'L' + f1(x + W + u * 0.1) + ' ' + f1(top) + 'z', '#2a4a52');
            tall += u * 0.5;
            R(x + W * 0.22, top - u * 1.35, u * 0.4, u * 0.8, '#7c4032');
            R(x + W * 0.7, top - u * 1.35, u * 0.4, u * 0.8, '#7c4032');
        }
        if (s === 'sov') P('M' + f1(x - u * 0.1) + ' ' + f1(top) + 'L' + f1(x + u * 0.9) + ' ' + f1(top - u * 0.55) + 'H' + f1(x + W - u * 0.9) + 'L' + f1(x + W + u * 0.1) + ' ' + f1(top) + 'z', '#3a5257');
        if (s === 'mono') {
            R(x + W * 0.3, top - u * 0.75, W * 0.4, u * 0.75, shade(c, 0.72));
            R(x + W * 0.62, top - u * 1.5, u * 0.07, u * 1.5, '#2a4a52');
        }
        if (s === 'panel') {
            R(x + W * 0.16, top - u * 0.45, W * 0.16, u * 0.45, shade(c, 0.7));
            R(x + W * 0.62, top - u * 0.45, W * 0.16, u * 0.45, shade(c, 0.7));
        }
        R(x, top, W, H, c);
        if (s === 'old' || s === 'sov') R(x - u * 0.1, top, W + u * 0.2, u * 0.16, shade(c, 1.35));
        if (s === 'old') {
            R(x, base - sh - u * 0.2, W, sh + u * 0.2, shade(c, 0.86));
            R(x, base - sh - u * 0.26, W, u * 0.12, shade(c, 1.35));
            for (var pi = 0; pi <= k.cols; pi++) R(x + pad + pi * cw - u * 0.05, top + u * 0.2, u * 0.1, H - sh - u * 0.5, shade(c, 1.14));
        }
        if (s === 'mono') R(x, top, pad + cw, H, k.accent);
        if (s === 'panel') {
            for (var li = 1; li < n; li++) R(x, base - u * 0.18 - li * sh, W, u * 0.05, shade(c, 0.74));
            for (var vi = 0; vi <= k.cols; vi += 2) R(x + pad + vi * cw - u * 0.02, top, u * 0.05, H, shade(c, 0.74));
        }
        at = flats.map(function (e, j) {
            var fl = Math.max(1, Math.min(n, parseInt(e.floor, 10) || 1));
            var col = (Math.floor(random(String(h.key || '') + '@' + j + '@' + fl)() * Math.max(1, k.cols - 1))) + 1;
            return [x + pad + cw * (col - 0.5), base - u * 0.22 - fl * sh + (sh - wh) * 0.45 + wh / 2];
        });
        for (var fl = 1; fl <= n; fl++) {
            for (var wi = 0; wi < k.cols; wi++) {
                var a = x + pad + wi * cw + (cw - ww) / 2, b = base - u * 0.22 - fl * sh + (sh - wh) * 0.45;
                if (fl === 1 && wi === Math.floor(k.cols / 2)) {
                    R(a + ww * 0.1, b + u * 0.06, ww * 0.8, base - b - u * 0.06, shade(c, 0.42));
                    continue;
                }
                if (s === 'old') R(a - u * 0.07, b - u * 0.1, ww + u * 0.14, u * 0.1, shade(c, 1.4));
                R(a, b, ww, wh, pick(r, GLASS));
                if (fl > 1 && ((s === 'panel' && (wi === 1 || wi === k.cols - 2)) || (s === 'sov' && wi === 2))) {
                    R(a - u * 0.12, b + wh * 0.62, ww + u * 0.24, u * 0.42, s === 'panel' ? shade(c, 1.28) : '#d8c8a8');
                }
            }
        }
        return {svg: o.join(''), width: W, tall: tall, at: at};
    }

    // pin - a map marker at x, y (its point), k times its size: yellow,
    // or white for the other flats; n - a number on it instead of the dot.
    function pin(x, y, k, fill, n) {
        var dot = n ? '<text x="0" y="-11.6" text-anchor="middle" fill="' + INK + '" font-weight="600" font-size="12.5">' + esc(n) + '</text>'
            : '<circle cx="0" cy="-16" r="3.6" fill="' + INK + '"/>';
        return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + k + ')"><path d="M0 0C-3 -6 -9.5 -10 -9.5 -16A9.5 9.5 0 1 1 9.5 -16C9.5 -10 3 -6 0 0z" fill="' + (fill || LIT) + '" stroke="' + INK + '" stroke-width="1.6"/>' + dot + '</g>';
    }

    function tree(x, base, h, r) {
        var w = h * 0.62, c = pick(r, ['#1c4a45', '#16403f', '#23544a']);
        return '<path d="M' + f1(x - 1.3) + ' ' + f1(base) + 'v-' + f1(h * 0.5) + 'h2.6v' + f1(h * 0.5) + 'z" fill="#122f33"/>' +
            '<ellipse cx="' + f1(x) + '" cy="' + f1(base - h * 0.64) + '" rx="' + f1(w / 2) + '" ry="' + f1(h * 0.38) + '" fill="' + c + '"/>' +
            '<ellipse cx="' + f1(x - w * 0.16) + '" cy="' + f1(base - h * 0.72) + '" rx="' + f1(w * 0.26) + '" ry="' + f1(h * 0.2) + '" fill="#2f6657"/>';
    }

    function pine(x, base, h) {
        var o = '<path d="M' + f1(x - 1.4) + ' ' + f1(base) + 'v-' + f1(h * 0.2) + 'h2.8v' + f1(h * 0.2) + 'z" fill="#122f33"/>';
        [[0.52, 0.21, '#16403f'], [0.76, 0.17, '#1b4a45'], [1, 0.12, '#22544a']].forEach(function (t) {
            o += '<path d="M' + f1(x) + ' ' + f1(base - h * t[0]) + 'l' + f1(h * t[1]) + ' ' + f1(h * 0.36) + 'h-' + f1(2 * h * t[1]) + 'z" fill="' + t[2] + '"/>';
        });
        return o;
    }

    var SKY = '<defs><linearGradient id="a-sky-@" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14505c"/><stop offset=".6" stop-color="#4b8a8d"/><stop offset="1" stop-color="#e9bd93"/></linearGradient></defs>';
    var skies = 0;

    function sky(W, H) {
        skies++;
        return SKY.replace('@', skies) + '<rect width="' + W + '" height="' + H + '" fill="url(#a-sky-' + skies + ')"/>';
    }

    // fitted - the storey's height that makes the house fit W by H.
    function fitted(h, W, H, most) {
        var k = kind(h);
        var u = Math.min(most, (H - 34) / ((k.n + 1.4) * (k.style === 'old' ? 1.32 : 1)));
        if (k.style === 'wood') u = Math.min(most, H / 7);
        var w = house(h, 0, H, u).width;
        return u * Math.min(1, (W - 18) / w);
    }

    // small - a list row's picture: the house, a marker at the flat's
    // storey and white ones at the other flats on sale in it.
    function small(h, W, H) {
        W = W || 132;
        H = H || 212;
        var u = fitted(h, W, H, 21), b = H - 14;
        var w = house(h, 0, b, u).width;
        var d = house(h, (W - w) / 2, b, u, h.flats || []);
        var pins = '';
        (h.flats || []).forEach(function (e, j) {
            if (!e.me) pins += pin(d.at[j][0], d.at[j][1], 0.72, '#ffffff');
        });
        (h.flats || []).forEach(function (e, j) {
            if (e.me) pins += pin(d.at[j][0], d.at[j][1], 1.15);
        });
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' + sky(W, H) + d.svg + pins +
            '<rect y="' + b + '" width="' + W + '" height="14" fill="' + PANE + '"/></svg>';
    }

    // wide - the picture of a listing with no photos: its house among
    // trees, a marker at the flat.
    function wide(h, W, H) {
        W = W || 960;
        H = H || 680;
        var r = random(String(h.key || '') + '#trees'), b = H - 60;
        var u = fitted(h, W * 0.5, H - 130, 62);
        var w = house(h, 0, b, u).width;
        var d = house(h, (W - w) / 2, b, u, h.flats || [{floor: 1, me: true}]);
        var trees = '';
        [70, 168, 262, W - 262, W - 150, W - 60].forEach(function (x) { trees += tree(x, b, 130 + r() * 90, r); });
        var back = '';
        [[0, 130, 190], [150, 96, 260], [W - 270, 120, 230], [W - 132, 140, 170]].forEach(function (q) {
            back += '<rect x="' + q[0] + '" y="' + (b - q[2]) + '" width="' + q[1] + '" height="' + q[2] + '" fill="#35676c" opacity=".55"/>';
        });
        var mark = '';
        (h.flats || []).forEach(function (e, j) { if (e.me) mark = pin(d.at[j][0], d.at[j][1], 3.4); });
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' + sky(W, H) + back + trees + d.svg + mark +
            '<rect y="' + b + '" width="' + W + '" height="60" fill="' + PANE + '"/></svg>';
    }

    // tower - the house with a label at each flat's storey: the flat's own
    // text (label) or its storey; the page's own flat (me) white.
    function tower(h, H) {
        H = H || 640;
        var W = 430, b = H - 40, x = 34, flats = h.flats || [];
        var k = kind(h);
        var u = Math.min(56, (H - 90) / ((k.n + 1.6) * (k.style === 'old' ? 1.32 : 1)));
        if (k.style === 'wood') u = 56;
        var d = house(h, x, b, u, flats), o = '';
        flats.forEach(function (e, j) {
            var a = d.at[j][0], c = d.at[j][1], me = e.me, f = me ? '#ffffff' : LIT;
            var label = e.label || '';
            var lw = Math.max(64, label.length * 9.6 + 26);
            var lx = x + d.width + 46;
            o += '<path d="M' + f1(a) + ' ' + f1(c) + 'H' + f1(lx) + '" stroke="' + f + '" stroke-width="2.5"/>' +
                '<circle cx="' + f1(a) + '" cy="' + f1(c) + '" r="9" fill="' + f + '" stroke="' + INK + '" stroke-width="2.5"/>' +
                '<rect x="' + f1(lx) + '" y="' + f1(c - 18) + '" width="' + f1(lw) + '" height="36" rx="3" fill="' + f + '"/>' +
                '<text x="' + f1(lx + lw / 2) + '" y="' + f1(c + 6.5) + '" text-anchor="middle" fill="' + INK + '" font-size="18" font-weight="600">' + esc(label) + '</text>';
        });
        var r = random('trees' + (h.key || '')), trees = '';
        [12, x + d.width + 34, x + d.width + 78, x + d.width + 150, x + d.width + 206].forEach(function (q) { trees += tree(q, b, 56 + r() * 36, r); });
        var right = Math.max(W, x + d.width + 46 + 220);
        var top = Math.min(0, b - d.tall - 20);
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ' + f1(top) + ' ' + f1(right) + ' ' + f1(b - top) + '" aria-hidden="true" focusable="false">' + trees + d.svg + o + '</svg>';
    }

    // sign - a house with one label over the flat's storey (the form's
    // picture: "6th floor, 2 rooms").
    function sign(h, W, H) {
        W = W || 520;
        H = H || 520;
        var b = H - 24;
        var u = fitted(h, W * 0.6, H - 80, 34);
        var w = house(h, 0, b, u).width;
        var d = house(h, (W - w) / 2, b, u, h.flats || []);
        var o = '';
        (h.flats || []).forEach(function (e, j) {
            if (!e.label) return;
            var lw = e.label.length * 7.6 + 22, a = d.at[j][0], c = d.at[j][1];
            o += '<rect x="' + f1(a - lw / 2) + '" y="' + f1(c - 13) + '" width="' + f1(lw) + '" height="24" rx="2" fill="' + LIT + '"/>' +
                '<path d="M' + f1(a - 6) + ' ' + f1(c + 11) + 'l6 6 6-6z" fill="' + LIT + '"/>' +
                '<text x="' + f1(a) + '" y="' + f1(c + 4) + '" text-anchor="middle" fill="' + INK + '" font-size="13" font-weight="600">' + esc(e.label) + '</text>';
        });
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' + sky(W, H) + d.svg + o +
            '<rect y="' + b + '" width="' + W + '" height="24" fill="' + PANE + '"/></svg>';
    }

    // street - the houses side by side with trees between them, hills and
    // the city behind, the road in front; spots - where each house stands
    // (x, its width, its height) and where its flats are.
    function street(houses) {
        var r = random('street'), u = 22, base = 560, x = 56, o = [], back = [], spots = [];
        houses.forEach(function (h, i) {
            var k = kind(h);
            var d = house(h, x, base, u, h.flats || []);
            if (k.style === 'wood') {
                back.push(pine(x - 12, base, 96), pine(x + d.width + 10, base, 120), pine(x + d.width * 0.4, base, 130));
            }
            o.push(d.svg);
            spots.push({x: x, width: d.width, tall: d.tall, at: d.at});
            var gap = k.style === 'wood' ? 34 : k.style === 'mono' ? 24 : 15;
            if (i < houses.length - 1 && k.style !== 'wood') (r() < 0.4 ? back : o).push(tree(x + d.width + gap / 2, base, 34 + r() * 24, r));
            x += d.width + gap;
        });
        // Room at the ends for the first and the last price tags.
        var T = x + 64, far = random('city'), sil = '';
        for (var q = 0; q < T;) {
            var w = 34 + far() * 58, hh = 60 + far() * 70 + 110 * Math.max(0, q / T - 0.55) * 2.2;
            sil += '<rect x="' + Math.round(q) + '" y="' + Math.round(base - hh) + '" width="' + Math.round(w) + '" height="' + Math.round(hh) + '"/>';
            q += w - 6 + far() * 32;
        }
        var hills = 'M0 ' + base + 'V430Q' + Math.round(T * 0.12) + ' 384 ' + Math.round(T * 0.25) + ' 424T' + Math.round(T * 0.5) + ' 420T' + Math.round(T * 0.75) + ' 408T' + Math.round(T) + ' 418V' + base + 'z';
        var svg = '<path d="' + hills + '" fill="#4f7f7c" opacity=".55"/><g fill="#35676c" opacity=".62">' + sil + '</g>' + back.join('') + o.join('') +
            '<rect x="0" y="' + base + '" width="' + Math.round(T) + '" height="10" fill="#8fa6a2"/><rect x="0" y="' + (base + 10) + '" width="' + Math.round(T) + '" height="50" fill="' + PANE + '"/>' +
            '<path d="M0 ' + (base + 36) + 'h' + Math.round(T) + '" stroke="#5d7f82" stroke-width="3" stroke-dasharray="34 30"/>';
        return {svg: svg, width: T, height: 620, base: base, spots: spots};
    }

    // read - an element's house. Its flats: "flats", else its own storey
    // ("floor") marked; a tower's - its list items with data-floor (their
    // text the label) and the page's own flat ([data-this-flat], white,
    // labelled by the tower's data-this-label).
    function read(el) {
        var h;
        try {
            h = JSON.parse(el.getAttribute('data-house')) || {};
        } catch (e) {
            h = {};
        }
        if (!h.flats && el.getAttribute('data-shape') === 'tower') {
            h.flats = [];
            el.querySelectorAll('[data-floor]').forEach(function (li) {
                h.flats.push({floor: Number(li.getAttribute('data-floor')), label: li.textContent.trim()});
            });
            var own = document.querySelector('[data-this-flat]');
            if (own && el.getAttribute('data-this-label')) {
                h.flats.push({floor: Number(own.getAttribute('data-this-flat')), me: true, label: el.getAttribute('data-this-label')});
            }
        }
        if (!h.flats && h.floor) h.flats = [{floor: h.floor, me: true}];
        return h;
    }

    function drawAll(root) {
        (root || document).querySelectorAll('[data-house]:not([data-drawn])').forEach(function (el) {
            var h = read(el), shape = el.getAttribute('data-shape') || 'small';
            var svg = shape === 'tower' ? tower(h) : shape === 'wide' ? wide(h) : shape === 'sign' ? sign(h) : small(h);
            el.insertAdjacentHTML('afterbegin', svg);
            el.setAttribute('data-drawn', '');
        });
    }

    window.AddressHouses = {draw: drawAll, street: street, pin: pin, kind: kind, read: read};

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { drawAll(); });
    } else {
        drawAll();
    }
})();
