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
   tools   product names (Suno, Midjourney, Vidu), not model versions
   desc    up to three lines: what the video can't show. First the origin, then the turn or the test.
           A source is named "Built on the <country> <kind> <title>" (the French film Amélie);
           a work made for someone starts "Made for", the anniversary trilogy "Our wedding anniversary, n of 3"
   startAt second the first chorus starts, rounded down: the Spotify preview clip time (published-works/Spotify/README.md).
           The hover sound and the loop both start here
   accent  optional; overrides the colour build_media.py took from the poster (js/media.js)
*/
window.SITE = {
  name: 'Hashiryu Returns',
  nameJp: '帰ってきた橋龍',
  kicker: 'Original songs · AI music videos',
  about: 'Lyrics and concept by Hashiryu Returns. Each song gets a world of its own, and each video is a study in something new.',
  links: [
    { label: 'YouTube', url: 'https://www.youtube.com/@hashiryureturns' },
    { label: 'Spotify', url: 'https://open.spotify.com/artist/4Zxyyhc2t76m9XZUipG9PC' },
    { label: 'X', url: 'https://x.com/hashiryureturns' },
    { label: 'note', url: 'https://note.com/hashiryureturns/m/m9ad0550988be' },
    { label: 'Medium', url: 'https://hashiryureturns.medium.com/' },
  ],
};

window.WORKS = [
  {
    id: '0012', label: 'MV 0012', title: 'Wanted by Heaven', lang: 'EN', kind: 'mv',
    yt: '5yIJ-KRcwD0', length: '3:48', startAt: 105, tools: ['Suno', 'Midjourney', 'Seedance'],
    desc: "Built on the Chinese novel Water Margin: the stars thrown out of heaven wake as women in four ages of China and fight their way home. A third try at a battle video, and the first where the fights came out as I pictured them.",
  },
  {
    id: '0011', label: 'MV 0011', title: 'I Hide', lang: 'EN', kind: 'mv',
    yt: 'uH-f39jFVoA', length: '3:31', startAt: 62, tools: ['Suno', 'ChatGPT', 'MiniMax'],
    desc: "Built on the Swiss novel Heidi, with the girl from the Alps grown into a banker who hides money up the mountain. Every line about the air, the snow and the goats is also a finance term; on screen is what each one means to a banker.",
  },
  {
    id: '0010', label: 'MV 0010', title: 'Uncalled', lang: 'EN', kind: 'mv',
    yt: 'acv8M000AE8', length: '3:21', startAt: 47, tools: ['Suno', 'ChatGPT', 'Seedance'],
    desc: "The sequel to Rapier Rouge: the sky took the Three Musketeers and nobody called d'Artagnan, so she learned to call them back, to fight them. A second try at the battle video Steel in Bloom couldn't be: seven fights, half the running time.",
  },
  {
    id: '0009', label: 'MV 0009', title: 'Little Marionette', lang: 'EN', kind: 'mv',
    yt: 'Gyb7VqaP9f4', length: '3:28', startAt: 69, tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'Built on the French film Amélie, with her kindness turned into control. Every good deed from the film stays; only the reason changes: she likes to watch people move.',
  },
  {
    id: '0008', label: 'MV 0008', title: 'Rapier Rouge', lang: 'EN', kind: 'mv',
    yt: 'TbV_F9KWWFE', length: '3:02', startAt: 66, tools: ['Suno', 'ChatGPT', 'Vidu'],
    desc: 'Built on the French novel The Three Musketeers, with loyalty and friendship turned into pride and pleasure. Sung in English and French, switching inside a line.',
  },
  {
    id: '0007', label: 'MV 0007', title: 'Butterfly Dream', lang: 'EN', kind: 'mv',
    yt: '7o0hsSCX9jA', length: '3:30', startAt: 44, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "Built on the Chinese fable of Zhuangzi's butterfly dream: a man dreams he is a butterfly and wakes unsure which one he is. Made to see if a slow ballad can hold the eye.",
  },
  {
    id: '0006', label: 'MV 0006', title: 'Steel in Bloom', lang: 'EN', kind: 'mv',
    yt: 'CfOGKtH2vKI', length: '3:38', startAt: 68, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'My first edit in Final Cut Pro. I packed in 42 editing techniques the pros use, to see if that alone makes a video look professional. It got halfway.',
  },
  {
    id: '0005', label: 'MV 0005', title: 'Out of My Way!', lang: 'EN', kind: 'mv',
    yt: 'tDfSh5x6Gh8', length: '2:26', startAt: 35, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'Made for our daughter, as a sequel to the French video of our anniversary trilogy. She kept rewatching the scene where the hedgehog comes in, so now the hedgehog is the hero.',
  },
  {
    id: '0004', label: 'MV 0004', title: 'Not Alone', lang: 'EN', kind: 'mv',
    yt: '_w9ba2ul8fI', length: '3:22', startAt: 49, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: 'Built on the Japanese game Dragon Quest, the first one. The rule was that no character appears twice, to see how fast an AI MV can be made: three days.',
  },
  {
    id: '0003', label: 'MV 0003', title: 'Hamburger Hamburger', lang: 'EN', kind: 'mv',
    yt: 'S67cE91-6NI', length: '2:36', startAt: 39, tools: ['Gemini', 'Seedance'],
    desc: "Our wedding anniversary, 3 of 3: the kids' year, sung by the two of us in turns. The only one made hands-off: OiiOii's full-auto mode built it from the song alone.",
  },
  {
    id: '0002', label: 'MV 0002', title: 'Je m\'arrête pas', sub: 'I Don\'t Stop', lang: 'FR', kind: 'mv',
    yt: '472scJ16qbg', length: '2:07', startAt: 34, tools: ['Suno', 'Midjourney', 'Vidu'],
    desc: "Our wedding anniversary, 2 of 3: my wife's year, as her adventure with a katana in a medieval France. Under the action are her everyday fights and a loss.",
  },
  {
    id: '0001', label: 'MV 0001', title: '同時接続10人', sub: 'About Ten Online', lang: 'JP', kind: 'mv',
    yt: '-LidPJsmBTc', length: '2:48', startAt: 37, tools: ['Suno', 'Midjourney', 'Seedance'],
    desc: "Our wedding anniversary, 1 of 3, and the first AI MVs I made, as a gift to my wife. My year: I stream mahjong for ten people, and on that night I don't go live.",
  },
];
