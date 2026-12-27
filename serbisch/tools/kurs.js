// Lädt den ganzen Kurs (data.js und data2.js teilen sich im Browser einen Namensraum) für die Werkzeuge
const fs = require('fs'), rd = f => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
module.exports = new Function('module', `${rd('data.js')}\n${rd('data2.js')}\nreturn { UNITS, VERBS, STORIES, PAIRS, AZBUKA, forms, shortFut };`)();
