// Lädt den ganzen Kurs (data.js, data2.js und themen.js teilen sich im Browser einen Namensraum) für die Werkzeuge
const fs = require('fs'), rd = f => fs.readFileSync(`${__dirname}/../${f}`, 'utf8');
module.exports = new Function('module', `${rd('data.js')}\n${rd('data2.js')}\n${rd('themen.js')}\nreturn { AREAS, UNITS, VERBS, STORIES, PAIRS, AZBUKA, forms, shortFut };`)();
