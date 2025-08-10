const defaultMapper = 'index';
const indexModel = require('../models/indexModel');


const jsonOk = (res, data = {}) => res.json({ ok: true, ...data });
const jsonErr = (res, status, error, message) =>
    res.status(status).json({ ok: false, error, ...(message ? { message } : {}) });

const isValidRow = (r) =>
    typeof r.index === 'number' &&
    typeof r.name === 'string' && r.name.trim().length > 0 &&
    Number.isFinite(r.lat) &&
    Number.isFinite(r.lng);

/** rows: Excel 업로드 후 일괄 저장 */
exports.insert = async (req, res) => {
    try {
        const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
        const valid = rows.filter(isValidRow);

        if (valid.length === 0) {
            return jsonErr(res, 400, 'no_valid_rows');
        }

        // delete -> insert
        psql.delete();
        let inserted = 0;
        for (const row of valid) {
            const count = await psql.insert('poi', 'insertPoi', row, (cnt) => cnt);
            inserted += Number(count) || 0;
        }

        //응답
        return jsonOk(res, { inserted, mapper: defaultMapper });
    } catch (e) {
        console.error(e);
        return jsonErr(res, 500, 'insert_failed', e.message);
    }
};

/** 이름 검색 → 첫 건 반환 */
exports.search = (req, res) => {
    try {
        const q = String(req.query.q ?? '').trim();
        if (!q) return jsonErr(res, 400, 'q_required');

        // 캐시 방지(선택)
        res.set('Cache-Control', 'no-store');

        // 콜백 방식으로 rows 받기
        psql.select(
            'poi',
            'searchPoiByName',
            { q },
            (rows) => {
                const hit = Array.isArray(rows) && rows.length ? rows[0] : null;
                if (!hit) return jsonErr(res, 404, 'not_found');

                // 프런트가 바로 쓰기 편한 형태로 normalize
                return res.json({
                    ok: true,
                    idx: hit.idx,              // (또는 mapper에서 idx AS id로 바꿔도 됨)
                    name: hit.name,
                    lat: Number(hit.lat),
                    lng: Number(hit.lng),
                });
            },
            (err) => {
                console.error(err);
                return jsonErr(res, 500, 'search_failed');
            }
        );
    } catch (e) {
        console.error(e);
        return jsonErr(res, 500, 'search_failed');
    }
};

/** 전체 목록 */
exports.list = (_req, res) => {
    // 캐시 방지(선택)
    res.set('Cache-Control', 'no-store');

    psql.select(
        'poi',
        'listPoi',
        {},
        (rows) => jsonOk(res, { rows: Array.isArray(rows) ? rows : [] }),
        (err) => {
            console.error(err);
            return jsonErr(res, 500, 'list_failed');
        }
    );
};
