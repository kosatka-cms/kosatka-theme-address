// The address theme's script: the enamel plates (a house's name split at
// its last comma: the street, the number), the front page's street (the
// houses drawn side by side with their price tags, a price slider, the
// chosen house under it), a list's filters moved into the dark head with
// its order beside the number found, a listing's gallery, the Menu
// button and a list's List / Map switch on a phone. Without it every
// part is still there, one after another.
(function () {
    'use strict';

    var root = document.documentElement;
    var phone = window.matchMedia('(max-width: 61.98rem)');

    function each(sel, fn, from) {
        Array.prototype.forEach.call((from || document).querySelectorAll(sel), fn);
    }

    // ---- The plates: "Park Road, 9" - "Park Road" and "9". ----
    function plates(from) {
        each('.a-plate-name', function (el) {
            var text = el.textContent.trim(), at = text.lastIndexOf(',');
            var no = at > 0 ? text.slice(at + 1).trim() : '';
            if (!no || no.length > 8) return;
            var street = document.createElement('span');
            street.className = 'a-plate-street';
            street.textContent = text.slice(0, at).trim();
            var num = document.createElement('span');
            num.className = 'a-plate-no';
            num.textContent = no;
            el.parentNode.replaceChild(num, el);
            num.parentNode.insertBefore(street, num);
        }, from);
    }
    plates();

    // ---- Money: as the price field shows it, the tags shorter. ----
    function money(el, v, short) {
        var lang = el.getAttribute('data-lang') || root.lang || 'en';
        var opts = short ? {notation: 'compact', maximumFractionDigits: 1} : {maximumFractionDigits: 0};
        var s;
        try {
            s = new Intl.NumberFormat(lang, opts).format(v);
        } catch (e) {
            s = String(Math.round(v));
        }
        return (el.getAttribute('data-prefix') || '') + s + (el.getAttribute('data-suffix') || '');
    }

    // ---- The street. ----
    each('.a-street', function (street) {
        var view = street.querySelector('.a-street-view');
        var range = street.querySelector('.a-street-range');
        var most = street.querySelector('.a-street-most');
        var count = street.querySelector('[data-count]');
        var sections = Array.prototype.slice.call(street.querySelectorAll('.a-street-house'));
        if (!window.AddressHouses || !view || !sections.length) return;

        var houses = sections.map(function (sec) {
            var h;
            try {
                h = JSON.parse(sec.getAttribute('data-street-house')) || {};
            } catch (e) {
                h = {};
            }
            h.flats = [];
            h.prices = [];
            each('.a-street-flat', function (a) {
                var floor = Number(a.getAttribute('data-floor')) || 0;
                if (floor) h.flats.push({floor: floor});
                h.prices.push(Number(a.getAttribute('data-price')) || 0);
            }, sec);
            return h;
        });
        var drawn = AddressHouses.street(houses);
        var scene = document.createElement('div');
        scene.className = 'a-street-scene';
        scene.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Math.round(drawn.width) + ' ' + drawn.height + '" aria-hidden="true" focusable="false">' + drawn.svg + '</svg>';
        var hits = sections.map(function (sec, i) {
            var spot = drawn.spots[i], b = document.createElement('button');
            b.type = 'button';
            b.className = 'a-street-hit';
            b.style.left = (spot.x / drawn.width * 100).toFixed(2) + '%';
            b.style.width = (spot.width / drawn.width * 100).toFixed(2) + '%';
            b.style.bottom = ((drawn.height - drawn.base) / drawn.height * 100).toFixed(2) + '%';
            b.style.height = (spot.tall / drawn.height * 100).toFixed(2) + '%';
            b.innerHTML = '<span class="a-tag"></span>';
            b.addEventListener('click', function () { choose(i, true); });
            scene.appendChild(b);
            return b;
        });
        view.appendChild(scene);
        view.removeAttribute('aria-hidden');

        var current = 0;
        function choose(i, scroll) {
            current = i;
            sections.forEach(function (sec, j) { sec.classList.toggle('is-current', j === i); });
            hits.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
            if (scroll && sections[i].getBoundingClientRect().top > window.innerHeight) {
                sections[i].scrollIntoView({block: 'nearest'});
            }
        }

        // A flat of the chosen house: its lead in place of the shown one;
        // the shown one's link leads to its page.
        sections.forEach(function (sec) {
            var store = sec.querySelector('.a-street-leads');
            var flats = sec.querySelector('.a-street-flats');
            function mark(id) {
                each('.a-street-flat', function (a) {
                    a.setAttribute('aria-current', a.getAttribute('data-flat') === id ? 'true' : 'false');
                }, sec);
            }
            var first = sec.querySelector(':scope > .a-street-lead');
            if (first) mark(first.getAttribute('data-flat'));
            each('.a-street-flat', function (a) {
                a.addEventListener('click', function (e) {
                    var id = a.getAttribute('data-flat');
                    var shown = sec.querySelector(':scope > .a-street-lead');
                    if (!store || !shown || shown.getAttribute('data-flat') === id) return;
                    var lead = store.querySelector('.a-street-lead[data-flat="' + id + '"]');
                    if (!lead) return;
                    e.preventDefault();
                    store.appendChild(shown);
                    sec.insertBefore(lead, flats);
                    mark(id);
                    paint();
                });
            }, sec);
        });

        var from = street.getAttribute('data-from') || '@price';
        function paint() {
            var max = range ? Number(range.value) : Infinity, n = 0;
            if (most && range) most.textContent = money(street, max, false);
            sections.forEach(function (sec, i) {
                var on = houses[i].prices.filter(function (p) { return p <= max; });
                n += on.length;
                var low = Math.min.apply(null, on.length ? on : houses[i].prices);
                var tag = hits[i].querySelector('.a-tag');
                var text = money(street, low, true);
                tag.textContent = on.length > 1 ? from.replace('@price', text) : text;
                if (on.length > 1) {
                    var badge = document.createElement('i');
                    badge.textContent = on.length;
                    tag.appendChild(badge);
                }
                hits[i].classList.toggle('is-dear', !on.length);
                var plate = sec.querySelector('.a-plate');
                hits[i].setAttribute('aria-label', (plate ? plate.textContent.replace(/\s+/g, ' ').trim() + ': ' : '') + tag.textContent);
                each('.a-street-flat', function (a) {
                    a.classList.toggle('is-dear', Number(a.getAttribute('data-price')) > max);
                }, sec);
                each('.a-street-lead', function (lead) {
                    var flat = sec.querySelector('.a-street-flat[data-flat="' + lead.getAttribute('data-flat') + '"]');
                    var price = lead.querySelector('.a-price');
                    if (flat && price) price.classList.toggle('is-dear', Number(flat.getAttribute('data-price')) > max);
                }, sec);
            });
            if (count) count.textContent = n;
            spread();
        }

        // Tags that would cover each other: from the left, one that would
        // is lifted over the one it meets, on a stem down to its roof.
        function area(tag) {
            var r = tag.getBoundingClientRect(), box = {left: r.left, right: r.right, top: r.top, bottom: r.bottom};
            var badge = tag.querySelector('i');
            if (badge) {
                var q = badge.getBoundingClientRect();
                box.right = Math.max(box.right, q.right);
                box.top = Math.min(box.top, q.top);
            }
            return box;
        }
        function spread() {
            var tags = hits.map(function (b) { return b.querySelector('.a-tag'); });
            tags.forEach(function (tag) { tag.style.removeProperty('--lift'); });
            var boxes = tags.map(area), placed = [];
            tags.forEach(function (tag, i) {
                if (hits[i].classList.contains('is-dear')) return;
                var box = boxes[i], lift = 0;
                for (var tries = 0; tries < 12; tries++) {
                    var over = placed.filter(function (p) {
                        return box.left < p.right + 4 && box.right > p.left - 4 && box.top - lift < p.bottom + 4 && box.bottom - lift > p.top - 4;
                    })[0];
                    if (!over) break;
                    lift = box.bottom - over.top + 6;
                }
                if (lift) tag.style.setProperty('--lift', Math.round(lift) + 'px');
                placed.push({left: box.left, right: box.right, top: box.top - lift, bottom: box.bottom - lift});
            });
        }

        if (range) range.addEventListener('input', paint);
        paint();
        choose(0, false);
        var wide = window.innerWidth;
        window.addEventListener('resize', function () {
            if (window.innerWidth !== wide) {
                wide = window.innerWidth;
                spread();
            }
        });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(spread);
    });

    // ---- Following a house or a district (the subscriptions module's
    // button over a term's list): in the head, beside the title. ----
    var follow = document.querySelector('.a-content .page-content > div > .subscriptions-follow');
    var pageTitle = document.querySelector('.a-head-plain .a-page-title');
    if (follow && pageTitle) {
        pageTitle.classList.add('a-page-title-follow');
        pageTitle.appendChild(follow);
    }

    // ---- A list's filters: under the head's title; the number found and
    // the order above the list. ----
    var head = document.querySelector('.a-head-filters');
    var filters = document.querySelector('.a-content .view-exposed-filters');
    var form = filters && filters.querySelector('form');
    if (form) {
        form.id = form.id || 'a-filters';
        // A choice of a few (to buy or to rent, "All" with them): a row of
        // buttons; a button shows the list at once. Not a filter offering
        // only the options with results ([data-found-only]): it would
        // turn into buttons and back as the results change.
        each('select:not([name="sort"]):not([multiple])', function (sel) {
            if (sel.options.length < 2 || sel.options.length > 4 || sel.closest('[data-found-only]')) return;
            var row = document.createElement('div');
            row.className = 'a-segments';
            row.setAttribute('role', 'group');
            var label = form.querySelector('label[for="' + sel.id + '"]');
            if (label) {
                label.id = label.id || sel.id + '-label';
                row.setAttribute('aria-labelledby', label.id);
            }
            Array.prototype.forEach.call(sel.options, function (o) {
                var b = document.createElement('button');
                b.type = 'button';
                b.textContent = o.textContent;
                b.setAttribute('aria-pressed', o.selected ? 'true' : 'false');
                b.addEventListener('click', function () {
                    sel.value = o.value;
                    form.requestSubmit ? form.requestSubmit() : form.submit();
                });
                row.appendChild(b);
            });
            sel.hidden = true;
            sel.parentNode.insertBefore(row, sel);
        }, form);
        var sort = form.querySelector('select[name="sort"]');
        var total = document.querySelector('.a-content .view-total');
        if (sort || total) {
            var bar = document.createElement('div');
            bar.className = 'a-list-bar';
            if (total) bar.appendChild(total);
            if (sort) {
                var box = sort.closest('div') || sort.parentNode;
                box.className = 'a-sort';
                sort.className = '';
                sort.setAttribute('form', form.id);
                sort.addEventListener('change', function () { form.requestSubmit ? form.requestSubmit() : form.submit(); });
                bar.appendChild(box);
            }
            var list = document.querySelector('.a-content [id^="view-list-container"]');
            if (list) list.parentNode.insertBefore(bar, list);
        }
        if (head) head.appendChild(filters);
    }

    // On a phone: the filters behind a button (open when one is set), the
    // list or the map.
    var page = document.querySelector('.a-page-side');
    var hasMap = page && page.querySelector('.a-side');
    if (head && (form || hasMap)) {
        var sw = document.createElement('div');
        sw.className = 'a-switch';
        var main = document.querySelector('.a-main');
        if (form) {
            var fb = document.createElement('button');
            fb.type = 'button';
            fb.className = 'a-filters-toggle';
            fb.textContent = (main && main.getAttribute('data-filters-label')) || form.querySelector('[type="submit"]').textContent;
            fb.setAttribute('aria-controls', form.id);
            var setFilters = function (open) {
                head.classList.toggle('is-open', open);
                fb.setAttribute('aria-expanded', open ? 'true' : 'false');
            };
            fb.addEventListener('click', function () { setFilters(!head.classList.contains('is-open')); });
            // Open when a filter is set; a row of buttons (to buy or to
            // rent) shows its choice itself.
            var chosen = Array.prototype.some.call(form.elements, function (el) {
                if (!el.name || el.name === 'sort' || el.hidden || el.type === 'hidden') return false;
                if (el.type === 'checkbox') return el.checked;
                if (el.tagName === 'SELECT') return el.selectedIndex > 0;
                return !!el.value;
            });
            setFilters(chosen);
            sw.appendChild(fb);
        }
        if (hasMap && main) {
            var group = document.createElement('div');
            group.setAttribute('role', 'group');
            var views = [['list', main.getAttribute('data-list-label') || 'List'], ['map', main.getAttribute('data-map-label') || 'Map']];
            var buttons = views.map(function (v) {
                var b = document.createElement('button');
                b.type = 'button';
                b.textContent = v[1];
                b.addEventListener('click', function () { show(v[0]); });
                group.appendChild(b);
                return b;
            });
            var show = function (which) {
                page.setAttribute('data-view', which);
                buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', views[i][0] === which ? 'true' : 'false'); });
                if (which === 'map') window.dispatchEvent(new Event('resize'));
            };
            show('list');
            sw.appendChild(group);
        }
        head.parentNode.insertBefore(sw, head);
        sw.hidden = !phone.matches;
        phone.addEventListener('change', function () { sw.hidden = !phone.matches; });
    }

    // ---- A listing's gallery: one picture at a time, arrows and the
    // pictures in a row under it. ----
    each('[data-gallery]', function (gallery) {
        var pictures = gallery.querySelectorAll('.a-gallery-picture');
        var thumbs = gallery.querySelectorAll('.a-gallery-thumb');
        var frame = gallery.querySelector('.a-gallery-frame');
        var i = 0;
        function go(k) {
            i = (k + pictures.length) % pictures.length;
            Array.prototype.forEach.call(pictures, function (p, j) { p.hidden = j !== i; });
            Array.prototype.forEach.call(thumbs, function (t, j) {
                if (j === i) t.setAttribute('aria-current', 'true');
                else t.removeAttribute('aria-current');
            });
        }
        Array.prototype.forEach.call(thumbs, function (t, j) {
            t.addEventListener('click', function () { go(j); });
        });
        var arrows = document.createElement('span');
        arrows.className = 'a-gallery-arrows';
        [['M11 2L3 10l8 8', -1, gallery.getAttribute('data-previous') || 'Previous'], ['M2 2l8 8-8 8', 1, gallery.getAttribute('data-next') || 'Next']].forEach(function (a) {
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', a[2]);
            b.innerHTML = '<svg aria-hidden="true" width="13" height="20" viewBox="0 0 13 20"><path d="' + a[0] + '" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
            b.addEventListener('click', function () { go(i + a[1]); });
            arrows.appendChild(b);
        });
        frame.appendChild(arrows);
    });

    // ---- A listing: the link to the other flats of its house, when the
    // page shows them. ----
    var others = document.querySelector('.a-listing-others');
    var house = document.querySelector('.view-attachment .a-house-view');
    if (others && house) {
        var block = house.closest('.view-attachment');
        var n = house.querySelectorAll('.a-item-flat').length;
        var link = others.querySelector('a');
        if (n && link) {
            block.id = block.id || 'a-house';
            link.href = '#' + block.id;
            link.textContent = (link.getAttribute('data-others-label') || '@count').replace('@count', n);
            others.hidden = false;
        }
    }

    // ---- The Menu button: the menu under the header's row. ----
    var header = document.querySelector('.a-header');
    var toggle = header && header.querySelector('.a-menu-toggle');
    if (toggle && header.querySelector('.site-header-region, .a-header-actions, .site-account')) {
        toggle.hidden = false;
        var setMenu = function (open) {
            header.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        toggle.addEventListener('click', function () {
            setMenu(!header.classList.contains('is-open'));
        });
        header.addEventListener('click', function (e) {
            if (e.target.closest('a[href*="#"]')) setMenu(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && header.classList.contains('is-open')) {
                setMenu(false);
                toggle.focus();
            }
        });
        phone.addEventListener('change', function () { setMenu(false); });
    }
})();
