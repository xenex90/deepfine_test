let createError = require('http-errors');
let express = require('express');
let cookieParser = require('cookie-parser');
let logger = require('morgan');

//dotenv 도입
require('dotenv').config();


let indexRouter = require('./app/routes/index');
const http = require("http");

let app = express();

global.CONFIG = require('./config.json');
global.path = require('path');
global.ROOT = __dirname;
global.psql = require('./app/modules/db.psql');
global.funcCmmn = require('./app/modules/func-common');

// view engine setup
app.set('views', path.join(__dirname, 'app', 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/src', express.static(path.join(__dirname, 'src')));

app.use('/', indexRouter);
// 컨트롤러 import, 메소드 import
const indexController = require('./app/controllers/indexController');
app.post('/api/insert', indexController.insert);
app.get('/api/search', indexController.search);
app.get('/api/list', indexController.list);

const TMAP_KEY = process.env.TMAP_APP_KEY;
// 경로탐색
app.post("/api/tmap/route", async (req, res) => {
  try {
    const r = await fetch("https://apis.openapi.sk.com/tmap/routes?version=1", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "appKey": TMAP_KEY
      },
      body: JSON.stringify(req.body) // { startX, startY, endX, endY, ... }
    });
    const data = await r.json();
    res.status(r.ok ? 200 : r.status).json({ ok: r.ok, data });
  } catch (e) {
    console.error(e);
    res.status(502).json({ ok:false, message:"TMAP route relay failed" });
  }
});

// POI 검색 (키워드)
app.get("/api/tmap/poi", async (req, res) => {
  try {
    const keyword = (req.query.keyword || '').trim();
    if (!keyword) return res.status(400).json({ ok:false, message:'keyword required' });

    const url = new URL("https://apis.openapi.sk.com/tmap/pois");
    url.searchParams.set("version", "1");
    url.searchParams.set("searchKeyword", keyword);
    // 필요 옵션 더 추가: radius, centerLon/Lat, page, count 등

    const r = await fetch(url.toString(), {
      headers: { "appKey": TMAP_KEY }
    });
    const data = await r.json();
    res.status(r.ok ? 200 : r.status).json({ ok:r.ok, data });
  } catch (e) {
    console.error(e);
    res.status(502).json({ ok:false, message:"TMAP poi relay failed" });
  }
});

app.set("view engine", "ejs");
app.get("/", (_req, res) => res.render("index"));

// 정적 파일 서빙(프론트)
app.use(express.static(path.join(__dirname, 'public')));

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

http.createServer(app).listen('3535', () => {
  console.log(`✅  Server is running at port 3535.`);
});

module.exports = app;
