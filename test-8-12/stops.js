// The words of the test for ages 8 to 12: one stop, one true story in three parts. Every part is recorded (audio/<id>.mp3, made with /home/claude/tts/make.py): change the words and it must be recorded again.
// say: [what the voice says, the photo shown meanwhile, its caption, which part of the photo to show]
const T='../big-sights/photos/';
const PARTS={
n1:{title:'Who is he?',say:[
 ["Look right up to the top of that column. See the man in the big hat? That's Horatio Nelson.",T+'traf-2.jpg','Nelson’s Column','50% 20%'],
 ["Two hundred years ago, a French ruler called Napoleon was beating country after country. He wanted Britain too. But Britain is an island, so he had to cross the sea.",'img/napoleon.jpg','Napoleon','50% 10%'],
 ["And there, in his way, was Nelson, with Britain's warships. He'd gone to sea when he was only twelve.",'img/nelson.jpg','Nelson','50% 10%'],
 ["All that fighting had cost him something. Look at his statue. What's missing?",T+'traf-close.jpg','Nelson’s statue','50% 30%']]},
n2:{title:'The battle',say:[
 ["His right arm! He lost it in a battle. And half an hour later, he was giving orders again.",T+'traf-close.jpg','Nelson’s statue','50% 30%'],
 ["In 1805 came the biggest battle of all, near a place in Spain called Trafalgar. Nelson had twenty-seven ships. The enemy had thirty-three. But he had a plan. He sailed straight at them, and cut their line to pieces. It was very dangerous. And it worked!",'img/battle.jpg','The Battle of Trafalgar, 1805','55% 50%'],
 ["But high up on a mast, an enemy with a gun had seen him. One shot.",'img/mast.jpg','Nelson’s ship, the Victory','50% 30%'],
 ["Three hours later, Nelson knew that he had won. And then he died.",'img/nelson.jpg','Nelson','50% 10%'],
 ["That day is here, in the square, in a big bronze picture, at the bottom of the column. I dare you to find it.",T+'traf-2.jpg','Nelson’s Column','50% 100%']]},
n3:{title:'The square',say:[
 ["There he is, in the middle, in his men's arms. Now look left. See the Black sailor with a gun? Men from Africa, the Caribbean and America sailed with Nelson.",'img/death.jpg','The bronze picture','20% 60%'],
 ["They brought him home in a barrel of brandy, so that he wouldn't rot. Yes, really! And London built this square, and named it after his battle.",'img/square-1844.jpg','The square in 1844, half finished','40% 50%'],
 ["The lions came last. The man who made them was really a painter. So he wanted a real lion to copy, and the zoo sent him a dead one. But he was so slow that it began to rot. Imagine the smell!",'img/landseer.jpg','Edwin Landseer and his lions','60% 50%']]},
lie:{say:[["Three things, and one of them is a lie."],["One. Nelson came home in a barrel."],["Two. Nelson wore a black eye patch."],["Three. A dead lion helped to make these lions."],["Which one is the lie?"]]},
truth:{title:'Number 2 is the lie!',say:[["Number two is the lie! He couldn't see with one eye, but he never wore a patch. Look: this was painted while he was alive. People made up the patch later.",'img/nelson.jpg','Nelson, painted about 1800','50% 10%']]},
then:{say:[["Last thing. This is the square in 1844. Nelson is up there, but there are no lions yet. Your challenge: find the place where the photographer stood, and take the same photo today. Stay on the square, never in the road."]]}
};
const SPOT={q:'What’s missing?',pick:['His sword','An arm','A leg'],right:1,no:'No, it’s there. Look again!'};
const DARE={q:'find the day Nelson died, in bronze.',clue:'There are four bronze pictures, one on each side. Try the side facing Whitehall, the wide road.'};
const LIES=['Nelson came home in a barrel.','Nelson wore a black eye patch.','A dead lion helped to make these lions.'];
const NOLIE=['True! It was full of brandy.','','True! And it was very smelly.'];
const SNAP={clue:'The church is on the left, the column on the right. Try the south-west corner.'};
