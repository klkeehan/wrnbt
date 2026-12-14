require('dotenv').config();

const tmi = require('tmi.js');

const client = new tmi.Client({
  options: { debug: true },
	channels: [ 'suzyqpid', 'pocamom', 'aimizu_', 'wrnbt' ],
  identity: {
    username: process.env.TWITCH_BOT_USERNAME,
    password: process.env.TWITCH_OAUTH_TOKEN
  }
});

client.connect();

//global variables
var interval;
var argW = '';
var flowerInv = [];
const cooldowns = {};
var apiKey = process.env.DICTIONARY_API_KEY;

client.on('message', async (channel, tags, message, self) => {
  //functions
  function flowerCommand(channel, user) {
    const flowers = ['tulip', 'hibiscus', 'sunflower', 'hyacinth', 'rose'];
    const emojis = ['🌷', '🌺', '🌻', '🪻', '🌹'];

    var num = generateNum();
    var randomFlower = flowers[num];
    var emoji = emojis[num];

    if (!flowerInv[user]) {flowerInv[user] = [];}
    
    flowerInv[user].push(emoji);
    client.say(channel, `${tags.username}, you picked a ${randomFlower}! FBCatch ${emoji}`);
  }

  function flowerDisplay(channel, user) {
    const userFlowers = flowerInv[user] || [];

    if (userFlowers.length > 0) {
      const flowerList = userFlowers.join(' ');
      client.say(channel, `${tags.username}'s flowers: ${flowerList}`);
    }
    else {client.say(channel, `${tags.username} has no flowers :(`);}
  }

  function generateNum() {
    const randInd = Math.floor(Math.random() * 5);
    return randInd;
  }

  if (!self) {
    var msg = message.split(' ');
    var command = msg[0];
    var argA = msg[1];

    //badge detect for owner/mod only commands
    var badge = tags['badges-raw'];
    var bcRegex = /^broadcaster/;
    var mdRegex = /^moderator/;

    //flower collecting
    if (command === '!flower') {
      user = `${tags.username}`;

      if (argA === 'inv') {
        flowerDisplay(channel, user);
      }

      else {
        if (!cooldowns[tags.username] || Date.now() - cooldowns[tags.username] >= 1000000) {
          flowerCommand(channel, user);
          cooldowns[tags.username] = Date.now();
        }
        else {client.say(channel, `${tags.username}, this command is on cooldown`);}
      }
    }

    if ((message === ':p') || (message === ':P')) {client.say(channel, 'TehePelo');}

    if (command === '=commands') {client.say(channel, 'https://wrrens.gitbook.io/wrnbt/');}

    if ((command === '=echo') || (command === '=e')) {client.say(channel, argA);}

    if (command === '=ping') {client.say(channel, 'FeelsDankMan 🏓 pong');}

    //WOS specific commands
    if ((command === 'c') || (command === '!c') || (command === 'C')) {client.say(channel, '!continue');}

    if ((command === 'r') || (command === '!r') || (command ==='R')) {client.say(channel, '!restart');}

    //broadcaster/mod only command
    if ((command === '=spam') && ((badge.match(bcRegex)) || (badge.match(mdRegex)))) {
      var x = argA;
      var y = message.replace("=spam", "");
      y = y.replace(argA, "");

      if (x < 11) {
        for (var i=0; i<x; i++) {client.say(channel, y);}
      }

      else {client.say(channel, '/me cannot send more than 10 lines');}
    }
        
    //broadcaster/mod only command
    if ((command === '=pyramid') && ((badge.match(bcRegex)) || (badge.match(mdRegex)))) {
      var x = argA;
      var y = message.replace("=pyramid", "");
      y = y.replace(argA, "");
      var i;

      if (x < 11) {
        for (var i=0; i<=x; i++) {client.say(channel, y.repeat(i));}
        for (var i=x-1; i>=1; i--) {client.say(channel, y.repeat(i));}
      }

      else {client.say(channel, '/me cannot send pyramid with width greater than 10 alr');}
    }

    //bug collecting
    if (command === '=bug') {
      var x = Math.floor(Math.random() * 15);

      if ((x >= 0) && (x < 4)) { client.say(channel, `${tags.username}, you did not catch a bug notAlright`); }
      else if ((x >= 4) && (x < 8)) { client.say(channel, `${tags.username}, you caught a caterpillar! FBCatch 🐛`); }
      else if ((x >= 8) && (x < 11)) { client.say(channel, `${tags.username}, you caught a beetle! FBCatch 🪲`); }  
      else if ((x == 11) || (x == 12)) { client.say(channel, `${tags.username}, you caught a ladybug! FBCatch 🐞`); }
      else if ((x == 13) || (x == 14)) { client.say(channel, `${tags.username}, you caught a spider! FBCatch 🕷️`); }
      else if (x == 15) { client.say(channel, `${tags.username}, you caught a butterfly! FBCatch 🦋`)}       
    }

    if (command === '=bugodds') {
      client.say(channel, 'no bug - 4/15 | 🐛 - 4/15 | 🪲 - 3/15 | 🐞 - 2/15 | 🕷️ - 2/15 | 🦋 - 1/15')
    }

    //define command
    if ((command === '=define') || (command === '=def') || (command === '!define') || (command === '!def')) {
      var word = argA.toLowerCase();
      var url = `https://dictionaryapi.com/api/v3/references/collegiate/json/${word}?key=${apiKey}`;

      fetch(url)
        .then(response => response.json())
        .then(data => {
          if ((data[0] === undefined)) {return}
          else if ((data[0] instanceof String || typeof data[0] === 'string')) {client.say(channel, `/me couldn't find a definition for ${argA}`); return}
          const pos = data[0].fl;
          const def = data[0].shortdef[0];
          if ((pos === undefined) && (def === undefined)) {client.say(channel, `/me couldn't find a definition for ${argA}`); return}
          else {client.say(channel, `/me ${argA}: [${pos}] ${def}`);};
        })
    }

    //BW command
    if ((command === '!bw') || (command === '=bw')) {
      clearInterval(interval);
      argW = argA.toUpperCase();
      argW = argW.split('').join(' ');

      client.say(channel, `/me ${argW}`);

      interval = setInterval(() => {client.say(channel, `/me ${argW}`);}, 20000);
    }
        
    if ((message === 'stop') || (message === ',')) {clearInterval(interval);}        
  }
});
