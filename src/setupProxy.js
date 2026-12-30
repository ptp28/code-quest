// Read by `npm start` only. The front page is at / and the game at /play/, as on the published site
module.exports = app => app.use((request, response, next) => {
  request.url = request.url.replace(/^\/(?=\?|$)/, '/landing.html');
  next();
});
