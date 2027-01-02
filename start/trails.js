// The list of places on the "Where are you going today?" page. To add one, copy a block. Nothing says how many there are.
// Shown as "City: Place", also when a city has only one place.
const TRAILS=[
 {name:'British Museum',city:'London',url:'../british-museum/',photo:'img/london.webp',char:'../british-museum/chars/wave.webp'},
 {name:'Natural History Museum',city:'London',url:'../natural-history/',photo:'img/natural-history.webp',char:'../natural-history/chars/point.webp'},
 {name:'Big Sights Walk',city:'London',url:'../big-sights/',photo:'img/big-sights.webp',char:'../big-sights/chars/camera.webp'},
 {name:'Tower of London',city:'London',url:'../tower-of-london/',photo:'img/tower-of-london.webp',char:'../tower-of-london/chars/tiptoe.webp'},
 {name:'Old Town Walk',city:'Edinburgh',url:'../edinburgh/',photo:'img/edinburgh.webp',char:'../edinburgh/chars/wave.webp'},
 {name:'Big Sights Walk',city:'Paris',url:'../paris/',photo:'img/paris.webp',char:'../paris/chars/wave.webp'},
 {name:'The Louvre',city:'Paris',url:'../louvre/',photo:'img/louvre.webp',char:'../louvre/chars/sniff.webp'},
 {name:'City Walk',city:'Barcelona',url:'../barcelona/',photo:'img/barcelona.webp',char:'../barcelona/chars/wave.webp'},
 {name:'City Adventure',city:'Delhi',url:'../delhi/',photo:'img/delhi.webp',char:'../delhi/chars/wave.webp'},
 {name:'City Adventure',city:'Agra',url:'../agra/',photo:'img/agra.webp',char:'../agra/chars/whisper.webp'},
 {name:'City Adventure',city:'Jaipur',url:'../jaipur/',photo:'img/jaipur.webp',char:'../jaipur/chars/peek.webp'},
 {name:'Old Town',city:'Marrakesh',url:'../marrakesh/',photo:'img/marrakesh.webp',char:'../marrakesh/chars/wave.webp'},
 {name:'Alcázar',city:'Seville',url:'../alcazar/',photo:'img/alcazar.webp',char:'../alcazar/chars/wave.webp'},
 {name:'City Centre',city:'Seville',url:'../seville/',photo:'img/seville.webp',char:'../seville/chars/wave.webp'},
 {name:'Alhambra',city:'Granada',url:'../alhambra/',photo:'img/alhambra.webp',char:'../alhambra/chars/wave.webp'}
];
// why parents would use it, understood in ten seconds
const WHY=[
 ['../alcazar/chars/talk.webp','They learn real history','The guide tells it, so you don’t have to.','#ffd05c'],
 ['../british-museum/chars/tiptoe.webp','They want to see more','Secrets to find, challenges to win.','#ff9b7a'],
 ['../marrakesh/chars/celebrate.webp','You do it together','You play too, and the phone goes away between stops.','#93d4f2'],
 ['../seville/chars/cert.webp','You all remember it','A certificate and photo collage to keep.','#98dcb8']
];
// what makes it easy for the grown-up, with small pieces of the real grown-up screens
const EASY=[
 ['img/easy-map.webp','Nothing to prepare','The stops are chosen. Pick a place and go.'],
 ['img/easy-find.webp','Help finding each stop','Directions outside, photos to match inside.'],
 ['img/easy-answers.webp','You’ll have the answers','See what they’ll be asked, and read the full history if you like.'],
 ['img/easy-pace.webp','Go at your own pace','Skip a stop, break for lunch, carry on another day.']
];
// the cities named under the headline: add a new city here too
const CITIES=['London','Edinburgh','Paris','Barcelona','Seville','Granada','Marrakesh','Delhi','Agra','Jaipur'];
