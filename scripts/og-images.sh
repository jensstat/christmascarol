#!/bin/sh
# Lager delingsbildene i public/og/ (1200×630) av Leechs illustrasjoner. Krever ImageMagick.
# Kjøres for hånd når bildene skal endres; resultatet ligger i repoet.
set -e
FONT=node_modules/@fontsource/lora/files/lora-latin-400-normal.woff
mkdir -p public/og

# card <fil> <illustrasjon> <linje over> <tittel> <linje nederst>
card() {
  magick -size 1200x630 xc:'#fbfaf7' \
    \( "public/illustrations/$2.jpg" -resize 520x630 -gravity center -background '#fbfaf7' -extent 540x630 \) \
    -gravity east -composite -font "$FONT" -background none -gravity west \
    \( +size -fill '#635d54' -pointsize 30 label:"$3" \) -gravity northwest -geometry +64+150 -composite \
    \( -size 570x -fill '#1f4d3a' -pointsize 72 -gravity west caption:"$4" \) -gravity northwest -geometry +64+205 -composite \
    \( +size -fill '#635d54' -pointsize 26 label:"$5" \) -gravity southwest -geometry +64+64 -composite \
    -quality 85 -strip "public/og/$1.jpg"
}

BY='Charles Dickens, 1843'
S='A Christmas Carol · Stave'
card home mr-fezziwigs-ball "$BY" 'A Christmas Carol' 'The whole book, illustrated and read aloud'
card stave-1 marleys-ghost "$S I" 'Marley’s Ghost' "$BY"
card stave-2 scrooge-extinguishes-the-first-spirit "$S II" 'The First of the Three Spirits' "$BY"
card stave-3 scrooges-third-visitor "$S III" 'The Second of the Three Spirits' "$BY"
card stave-4 the-last-of-the-spirits "$S IV" 'The Last of the Spirits' "$BY"
card stave-5 scrooge-and-bob-cratchit "$S V" 'The End of It' "$BY"
