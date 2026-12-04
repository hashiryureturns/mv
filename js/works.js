/* The works, in the order they hang in the hall. Add a work by adding one entry here,
   then run tools/build_media.py to make its poster, its loop and its accent colour.

   id      names the media: assets/posters/<id>.jpg and assets/loops/<id>.mp4
   label   small line over the title ("MV 0009")
   title   as sung
   sub     English title when the song is not in English (optional)
   lang    EN / JP / FR
   kind    'mv'
   yt      YouTube video ID
   length  m:ss
   tools   product names, as in the YouTube title
   desc    up to three lines: what the video can't show (the source story, why it was made, how)
   startAt second the first chorus starts, rounded down. The hover sound and the loop both start here
   accent  optional; overrides the colour build_media.py took from the poster (js/media.js)
*/
window.SITE = {
  name: 'Hashiryu Returns',
  nameJp: '帰ってきた橋龍',
  kicker: 'Original songs · AI music videos',
  about: 'Lyrics and concept by Hashiryu Returns. Each song gets a world of its own, and each video is a study in something new.',
  links: [
    { label: 'YouTube', url: 'https://www.youtube.com/@hashiryureturns' },
    { label: 'X', url: 'https://x.com/hashiryureturns' },
    { label: 'note', url: 'https://note.com/hashiryureturns' },
    { label: 'Medium', url: 'https://medium.com/@hashiryureturns' },
  ],
};

window.WORKS = [
  {
    id: '0009', label: 'MV 0009', title: 'Little Marionette', lang: 'EN', kind: 'mv',
    yt: 'Gyb7VqaP9f4', length: '3:28', startAt: 69, tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'Built on Amélie. Every kind thing she does in the film stays; only the reason changes. She helps people to watch them move, and you are her last puppet.',
  },
  {
    id: '0008', label: 'MV 0008', title: 'Rapier Rouge', lang: 'EN', kind: 'mv',
    yt: 'TbV_F9KWWFE', length: '3:02', startAt: 65, tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'The Three Musketeers as three women, their loyalty turned into pride. Summoned as heroes to another world, they save no one and take it for themselves.',
  },
  {
    id: '0007', label: 'MV 0007', title: 'Butterfly Dream', lang: 'EN', kind: 'mv',
    yt: '7o0hsSCX9jA', length: '3:30', startAt: 43, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "Built on Zhuangzi's butterfly dream, the man who woke unsure if he was a butterfly dreaming of a man. An original story with the same riddle: was she ever there?",
  },
  {
    id: '0006', label: 'MV 0006', title: 'Steel in Bloom', lang: 'EN', kind: 'mv',
    yt: 'CfOGKtH2vKI', length: '3:38', startAt: 68, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "My first edit in Final Cut Pro, after iMovie hit its limits. A study in making a fight look fast, held together by a fighting game's rounds and K.O.",
  },
  {
    id: '0005', label: 'MV 0005', title: 'Out of My Way!', lang: 'EN', kind: 'mv',
    yt: 'tDfSh5x6Gh8', length: '2:26', startAt: 35, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "Made for our daughter, a sequel to 0002. She kept replaying the hedgehog's entrance there, so here she is the hedgehog and the hero, at the 172 BPM she likes.",
  },
  {
    id: '0004', label: 'MV 0004', title: 'Not Alone', lang: 'EN', kind: 'mv',
    yt: '_w9ba2ul8fI', length: '3:22', startAt: 48, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'An original song on the first Dragon Quest, with no names from the game. One of three songs I wrote on that story, each with its own sound; this is the quiet one.',
  },
  {
    id: '0003', label: 'MV 0003', title: 'Hamburger Hamburger', lang: 'EN', kind: 'mv',
    yt: 'S67cE91-6NI', length: '2:36', startAt: 39, tools: ['Gemini', 'Seedance'],
    desc: "Wedding anniversary, 3 of 3: the parents' side of the year, the only one with no grief in it. OiiOii's full-auto mode made it from the song alone, in a few hours.",
  },
  {
    id: '0002', label: 'MV 0002', title: 'Je m\'arrête pas', sub: 'I Don\'t Stop', lang: 'FR', kind: 'mv',
    yt: '472scJ16qbg', length: '2:07', startAt: 33, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "Wedding anniversary, 2 of 3: my wife's year as a French isekai adventure. Under the action are her everyday fights and the loss of our dog, Daru. Over 100 hours.",
  },
  {
    id: '0001', label: 'MV 0001', title: '同時接続10人', sub: 'About Ten Online', lang: 'JP', kind: 'mv',
    yt: '-LidPJsmBTc', length: '2:48', startAt: 37, tools: ['Suno', 'Midjourney', 'Seedance'],
    desc: "Wedding anniversary, 1 of 3: my side of the year, for our 21st. I write for hundreds and stream mahjong for ten, and on our anniversary night I don't go live.",
  },
];
