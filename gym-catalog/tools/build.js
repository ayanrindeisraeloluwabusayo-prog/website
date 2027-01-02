// Puts the settings and the shared style code from the catalog into the design room page
const fs=require('fs'),S=__dirname+'/../';global.window={};const t=fs.readFileSync(S+'site/settings.js','utf8');eval(t);
const j=x=>JSON.stringify(x).replace(/</g,'\\u003c'),sh=fs.readFileSync(S+'site/app.js','utf8').split('//<shared>')[1].split('//</shared>')[0];
fs.writeFileSync(process.argv[2],fs.readFileSync(S+'design-room/index.html','utf8').replace('/*SHARED*/',()=>sh).replace('/*DEFAULTS*/',()=>j(window.SETTINGS)).replace('/*FILE*/',()=>j(t)));
