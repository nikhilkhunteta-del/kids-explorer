// The words of the test for ages 8 to 12: "Calls from the past", Trafalgar Square. Tom is invented, the events are true.
// Every clip is recorded (audio/<id>.mp3, made with /home/claude/tts/make3.py): change the words and it must be recorded again.
// a line: [what Tom says, speed, silence after it in seconds, photo, which part of the photo to show]
const T='../big-sights/photos/';
const CLIPS={
c1:[
 ["Hello? Hello! Is somebody there?",1,.6,'img/battle.jpg','55% 50%'],
 ["I'm Tom. I'm twelve. I'm on a ship called the Victory. Where are you?",.95,2.6,'img/battle.jpg','55% 50%'],
 ["Trafalgar Square? In London? But I'm at Trafalgar! It's in Spain, by the sea! What year is it there?",1,2.8,'img/battle.jpg','55% 50%'],
 ["What? It's 1805 here! The twenty-first of October. You're in the future!",1.02,.6,'img/battle.jpg','55% 50%'],
 ["Listen. There are thirty-three enemy ships coming, and we've only got twenty-seven. If they win, Napoleon can bring his army to Britain. He rules France, and he's beaten half of Europe.",.96,.6,'img/napoleon.jpg','50% 8%'],
 ["But we've got Nelson. He's in charge. He's lost an arm, and he can only see with one eye, and he isn't scared of anything.",.94,.5,'img/nelson.jpg','50% 8%'],
 ["I am.",.82,.9,'img/nelson.jpg','50% 8%'],
 ["But you can see what happens to us! Look around you. Can you find Nelson? Go and look, then call me back. Quick!",1.03,.3,'img/battle.jpg','55% 50%']],
c2a:[["It's you! Did you find him? Where is he?",1.02,.2,'img/battle.jpg','55% 50%']],
cx:[["That can't be him. Nelson's only got one arm, remember? Look again!",1,.2,'img/battle.jpg','55% 50%']],
c2b:[
 ["On top of a column? They wouldn't do that for somebody who loses! So we're going to win!",1.03,.6,'img/nelson.jpg','50% 8%'],
 ["I have to run to the guns with gunpowder. That's what the boys do here. It's dark down there, and it stinks.",.95,.7,'img/mast.jpg','50% 90%'],
 ["Wait. That's the drums. It's starting! We're sailing straight at them! They can shoot at us, and we can't shoot back yet.",1.05,.5,'img/battle.jpg','55% 50%'],
 ["Quick! Look round the bottom of your column. Is there a picture of today? Find out what happens to Nelson, and call me",1.05,0,'img/battle.jpg','55% 50%']],
c3a:[["It's me! We're through! We've broken their line! Did you find the picture? What happens to Nelson?",1.06,.2,'img/mast.jpg','50% 40%']],
cy:[["Are you sure? Please, look at the picture again.",.95,.2,'img/mast.jpg','50% 40%']],
c3b:[
 ["No. No, he can't. He's up there now, walking up and down on the deck, with all his medals on. Anybody could see him! I've got to warn him!",1.02,.5,'img/nelson.jpg','50% 60%'],
 ["Sir! Sir! Get down!",1.1,2.9,'img/mast.jpg','50% 30%'],
 ["He's down. Somebody shot him.",.84,.8,'img/mast.jpg','50% 30%'],
 ["They're carrying him. His men are all around him.",.84,1,'img/death.jpg','35% 70%'],
 ["It's just like your picture.",.8,1.2,'img/death.jpg','35% 70%']],
c4:[
 ["It's me. It's getting dark. The guns have stopped.",.86,.8,'img/battle.jpg','10% 50%'],
 ["He's dead. It took three hours. But they told him that we'd won. So he knew.",.86,.9,'img/nelson.jpg','50% 8%'],
 ["They're putting him in a barrel of brandy, so that he doesn't rot on the way home. I'm not joking!",.94,.8,'img/nelson.jpg','50% 8%'],
 ["So that's why you've got a square called Trafalgar. And that's why he's up there.",.9,.9,T+'traf-2.jpg','50% 20%'],
 ["Can you do two things for me? Take a picture of you and Nelson. I'd like to see the future.",.95,.6,T+'traf-close.jpg','50% 25%'],
 ["And ask the oldest person with you: is there still a king? Ours is called George.",.96,.6,T+'traf-close.jpg','50% 25%'],
 ["I've got to go. Don't forget us.",.86,1.2,'img/battle.jpg','10% 50%']]
};
const ASK={
 c2a:{pick:['On a horse','On top of a column','In a fountain'],right:1,wrong:'cx',next:'c2b'},
 c3a:{pick:['He goes home','He dies'],right:1,wrong:'cy',next:'c3b'}};
const HUNT={
 hunt1:{t:'Find Nelson.',n:'He’s somewhere in this square. Look at the real thing, not at the phone.',back:T+'traf.jpg',pos:'30% 30%',clue:'He only has one arm. Look up. Higher!',pic:T+'traf-close.jpg',btn:'Call Tom back'},
 hunt2:{t:'Find out what happens to Nelson.',n:'Look for a big bronze picture, low down on the column. Stay on the square.',back:T+'traf-2.jpg',pos:'50% 100%',clue:'There are four pictures, one on each side. Try the side facing Whitehall, the wide road. He’s in the middle.',pic:'img/death.jpg',btn:'Call Tom back'}};
const SAILOR={t:'No answer.',n:'Keep looking at the picture. Can you find the Black sailor with a gun? Men from Africa, the Caribbean and America were in this battle, too.'};
const QUIZ=[['What was Tom’s job on the ship?','He carried gunpowder to the guns.'],['How did Nelson get home?','In a barrel of brandy.'],['Did Nelson wear an eye patch?','No! People made that up later.']];
