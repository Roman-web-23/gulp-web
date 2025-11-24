const gulp = require("gulp");
const fileInclude = require("gulp-file-include");
const sass = require("gulp-sass")(require("sass"));
const sassGlob = require("gulp-sass-glob");
const sourceMaps = require("gulp-sourcemaps");
const plumber = require("gulp-plumber");
const notify = require("gulp-notify");
const changed = require("gulp-changed");
const clean = require("gulp-clean");
const fs = require("fs");
const webpack = require("webpack-stream");
const browserSync = require("browser-sync").create();

// ------------------------
//   ERROR HANDLER
// ------------------------
const plumberNotify = (title) => ({
	errorHandler: notify.onError({
		title,
		message: "Error: <%= error.message %>",
		sound: false,
	}),
});

// ------------------------
//   CLEAN
// ------------------------
gulp.task("clean:dev", function (done) {
	if (fs.existsSync("./build/")) {
		return gulp.src("./build/", { read: false }).pipe(clean({ force: true }));
	}
	done();
});

// ------------------------
//   HTML
// ------------------------
gulp.task("html:dev", function () {
	return gulp
		.src(["./src/html/**/*.html", "!./src/html/blocks/*.html"])
		.pipe(changed("./build/"))
		.pipe(plumber(plumberNotify("HTML")))
		.pipe(fileInclude({ prefix: "@@", basepath: "@file" }))
		.pipe(gulp.dest("./build/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   SCSS
// ------------------------
gulp.task("sass:dev", function () {
	return gulp
		.src("./src/scss/main.scss")
		.pipe(plumber(plumberNotify("SCSS")))
		.pipe(sourceMaps.init())
		.pipe(sassGlob())               // ← Автоподключение файлов
		.pipe(sass())
		.pipe(sourceMaps.write())
		.pipe(gulp.dest("./build/css/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   IMAGES
// ------------------------
gulp.task("images:dev", function () {
	return gulp
		.src("./src/img/**/*")
		.pipe(changed("./build/img/"))
		.pipe(gulp.dest("./build/img/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   FONTS
// ------------------------
gulp.task("fonts:dev", function () {
	return gulp
		.src("./src/fonts/**/*")
		.pipe(changed("./build/fonts/"))
		.pipe(gulp.dest("./build/fonts/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   FILES
// ------------------------
gulp.task("files:dev", function () {
	return gulp
		.src("./src/files/**/*")
		.pipe(changed("./build/files/"))
		.pipe(gulp.dest("./build/files/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   JS (через Webpack)
// ------------------------
gulp.task("js:dev", function () {
	return gulp
		.src("./src/js/*.js")
		.pipe(plumber(plumberNotify("JS")))
		.pipe(webpack(require("./../webpack.config.js")))
		.pipe(gulp.dest("./build/js/"))
		.pipe(browserSync.stream());
});

// ------------------------
//   SERVER
// ------------------------
gulp.task("server:dev", function () {
	browserSync.init({
		server: {
			baseDir: "./build/",
		},
		notify: false,
		online: true,
	});
});

// ------------------------
//   WATCH
// ------------------------
gulp.task("watch:dev", function () {
	gulp.watch("./src/html/**/*.html", gulp.parallel("html:dev"));
	gulp.watch("./src/scss/**/*.scss", gulp.parallel("sass:dev"));
	gulp.watch("./src/img/**/*", gulp.parallel("images:dev"));
	gulp.watch("./src/fonts/**/*", gulp.parallel("fonts:dev"));
	gulp.watch("./src/files/**/*", gulp.parallel("files:dev"));
	gulp.watch("./src/js/**/*.js", gulp.parallel("js:dev"));
});
