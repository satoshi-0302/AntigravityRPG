const { Entity } = require('./dist/Entity.js');
let e = new Entity(5, 5, 'Slime', 10, {x:0,y:0});
e.update(16);
console.log(e.visualX, e.visualY);
