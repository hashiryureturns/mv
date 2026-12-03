/* The works, in the order they hang in the hall. Add a work by adding one entry here,
   then run tools/build_media.py to make its poster, its loop and its accent colour.

   id      names the media: assets/posters/<id>.jpg and assets/loops/<id>.mp4
   label   small line over the title ("MV 0009", "Audio release")
   title   as sung
   sub     English title when the song is not in English (optional)
   lang    EN / JP / FR
   kind    'mv' or 'audio' (an audio release: a visualizer, not a full MV)
   yt      YouTube video ID
   length  m:ss
   tools   product names, as in the YouTube title
   desc    one or two lines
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
    yt: 'Gyb7VqaP9f4', length: '3:28', tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'A type-first MV. The lyric is the picture: words hung on threads, pulled, cut and swapped a letter at a time.',
  },
  {
    id: '0008', label: 'MV 0008', title: 'Rapier Rouge', lang: 'EN', kind: 'mv',
    yt: 'TbV_F9KWWFE', length: '3:02', tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'Three musketeers, as women, summoned into another world under two moons.',
  },
  {
    id: '0007', label: 'MV 0007', title: 'Butterfly Dream', lang: 'EN', kind: 'mv',
    yt: '7o0hsSCX9jA', length: '3:30', tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'A magician performs her illusions, and every door she opens is another world: red, jade, gold, white.',
  },
  {
    id: '0006', label: 'MV 0006', title: 'Steel in Bloom', lang: 'EN', kind: 'mv',
    yt: 'CfOGKtH2vKI', length: '3:38', tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'A spy story in a near-future city, played as a fighting game: a select screen, rounds, a boss, K.O.',
  },
  {
    id: '0005', label: 'MV 0005', title: 'Out of My Way!', lang: 'EN', kind: 'mv',
    yt: 'tDfSh5x6Gh8', length: '2:26', tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'A space opera at 172 BPM. The hero is a hedgehog: small, bossy, sweet, in a red cape.',
  },
  {
    id: '0004', label: 'MV 0004', title: 'Not Alone', lang: 'EN', kind: 'mv',
    yt: '_w9ba2ul8fI', length: '3:22', tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'The quiet side of a hero\'s journey. Grand and a little sad, then forward.',
  },
  {
    id: '0003', label: 'MV 0003', title: 'Hamburger Hamburger', lang: 'EN', kind: 'mv',
    yt: 'S67cE91-6NI', length: '2:36', tools: ['Gemini', 'Seedance'],
    desc: 'Two small kids who want hamburgers, dinosaurs and anything in reach, and two parents who keep losing.',
  },
  {
    id: '0002', label: 'MV 0002', title: 'Je m\'arrête pas', sub: 'I Don\'t Stop', lang: 'FR', kind: 'mv',
    yt: '472scJ16qbg', length: '2:07', tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'An isekai adventure in a medieval France of swords and magic that doesn\'t keep to its own rules.',
  },
  {
    id: '0001', label: 'MV 0001', title: '同時接続10人', sub: 'About Ten Online', lang: 'JP', kind: 'mv',
    yt: '-LidPJsmBTc', length: '2:48', tools: ['Suno', 'Midjourney', 'Seedance'],
    desc: 'One room, a home office: he writes for hundreds and streams mahjong for ten.',
  },
  {
    id: 'wanted-by-heaven', label: 'Audio release', title: 'Wanted by Heaven', lang: 'EN', kind: 'audio',
    yt: 'DC7V0MOs6sQ', length: '3:48', tools: ['Suno', 'ChatGPT', 'Kling'],
    desc: 'Chinese folk metal. Outlaw women who fell from the sky as stars, a price on every head.',
  },
];
